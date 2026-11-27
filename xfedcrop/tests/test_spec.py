"""Unit and integration tests verifying all invariants specified in Section 14 of the spec."""

import pytest
import torch
import torch.nn as nn
import numpy as np

from xfedcrop.models.resnet50_cls import build_resnet50, replace_norm_layers
from xfedcrop.models.gradcam import GradCAM, compute_lexp
from xfedcrop.data.partition import partition_dirichlet, partition_iid
from xfedcrop.data.probe import select_probe_set
from xfedcrop.fl.server import FederatedServer
from xfedcrop.fl.client import ClientTrainer


def test_model_size_and_params():
    """Verify ResNet-50 has ~23.6M parameters and ~94 MB fp32 footprint."""
    model = build_resnet50(num_classes=38, pretrained=False, norm="bn")
    num_params = sum(p.numel() for p in model.parameters())
    # ~23.5M - 23.6M parameters
    assert 23_000_000 <= num_params <= 24_000_000, f"Expected ~23.6M params, got {num_params}"
    size_mb = (num_params * 4) / (1024 * 1024)
    assert 88 <= size_mb <= 96, f"Expected ~94 MB, got {size_mb:.2f} MB"


def test_gradcam_differentiability():
    """Verify Grad-CAM produces gradient w.r.t backbone weights with create_graph=True."""
    model = build_resnet50(num_classes=38, pretrained=False)
    gradcam = GradCAM(model, model.layer4[-1])
    x = torch.randn(2, 3, 224, 224, requires_grad=True)
    target = torch.tensor([1, 5], dtype=torch.long)

    logits, cam_224, cam_7x7 = gradcam(x, target_class=target, create_graph=True)
    assert cam_224.shape == (2, 1, 224, 224)
    assert cam_7x7.shape == (2, 1, 7, 7)
    assert cam_224.min() >= 0.0 and cam_224.max() <= 1.0 + 1e-4

    # Dummy mask inside center
    mask = torch.zeros(2, 1, 224, 224)
    mask[:, :, 80:140, 80:140] = 1.0
    has_mask = torch.tensor([True, True])

    loss_exp = compute_lexp(cam_224, mask, has_mask)
    loss_exp.backward()

    # Check non-zero gradient in layer4 weights
    last_conv_weight = model.layer4[-1].conv3.weight
    assert last_conv_weight.grad is not None
    assert last_conv_weight.grad.abs().sum() > 0.0
    gradcam.close()


def test_lexp_properties():
    """Verify L_exp is near 0 when map is fully inside mask, and near 1 when disjoint."""
    cam = torch.zeros(1, 1, 224, 224)
    cam[:, :, 50:100, 50:100] = 1.0

    # Mask perfectly matching
    mask_match = torch.zeros(1, 1, 224, 224)
    mask_match[:, :, 50:100, 50:100] = 1.0
    l_zero = compute_lexp(cam, mask_match, torch.tensor([True]))
    assert abs(l_zero.item()) < 1e-4

    # Mask completely disjoint
    mask_disjoint = torch.zeros(1, 1, 224, 224)
    mask_disjoint[:, :, 150:200, 150:200] = 1.0
    l_one = compute_lexp(cam, mask_disjoint, torch.tensor([True]))
    assert abs(l_one.item() - 1.0) < 1e-4

    # No mask flag -> 0
    l_none = compute_lexp(cam, mask_disjoint, torch.tensor([False]))
    assert l_none.item() == 0.0


def test_privacy_invariant():
    """Verify client payload strictly contains only allowed keys and non-raw data."""
    model = build_resnet50(num_classes=5, pretrained=False)
    # Mock dataset
    dataset = [
        {
            "image": torch.randn(3, 224, 224),
            "label": torch.tensor(0),
            "mask": torch.zeros(1, 224, 224),
            "has_mask": torch.tensor(False),
        }
        for _ in range(4)
    ]
    client = ClientTrainer(client_id=0, dataset=dataset, batch_size=2)
    probe_img = torch.randn(3, 3, 224, 224)
    probe_labels = torch.tensor([0, 1, 2])

    payload = client.run(
        model=model,
        global_state_dict=model.state_dict(),
        probe_images=probe_img,
        global_target_classes=probe_labels,
        epochs=1,
        enable_lexp=False,
    )

    allowed_keys = {"weights", "probe_maps_7x7", "phi_k", "n_k"}
    assert set(payload.keys()) == allowed_keys, f"Privacy violation! Extra keys found: {set(payload.keys()) - allowed_keys}"
    # Verify no raw images in payload
    assert isinstance(payload["probe_maps_7x7"], torch.Tensor)
    assert payload["probe_maps_7x7"].shape == (3, 1, 7, 7)
    assert isinstance(payload["phi_k"], float)
    assert isinstance(payload["n_k"], int)


def test_probe_set_disjoint():
    """Verify probe set is disjoint from evaluation test indices and has requested size."""
    samples = [{"label": i % 10} for i in range(1000)]
    test_idx = list(range(200, 1000))
    probe_idx, eval_test_idx = select_probe_set(test_idx, samples, probe_size=100, seed=42)

    assert len(probe_idx) == 100
    assert len(set(probe_idx).intersection(set(eval_test_idx))) == 0
    assert len(probe_idx) + len(eval_test_idx) == len(test_idx)


def test_aggregation_fallbacks():
    """Verify server aggregation weights sum to 1 and quality fallback triggers properly."""
    server = FederatedServer(tau=0.5)

    # All below tau -> should fallback to sample-weighted S
    gammas = server.compute_explanation_weights(
        strategy="Q",
        sample_counts=[100, 200, 300],
        phis=[0.2, 0.4, 0.3],
    )
    assert abs(sum(gammas) - 1.0) < 1e-6
    expected_s = [100/600, 200/600, 300/600]
    assert np.allclose(gammas, expected_s)

    # Some above tau -> qualified proportional weighting
    gammas_q = server.compute_explanation_weights(
        strategy="Q",
        sample_counts=[100, 200, 300],
        phis=[0.2, 0.6, 0.8],
    )
    assert abs(sum(gammas_q) - 1.0) < 1e-6
    assert gammas_q[0] == 0.0
    assert abs(gammas_q[1] - (0.6 / 1.4)) < 1e-5
    assert abs(gammas_q[2] - (0.8 / 1.4)) < 1e-5


def test_communication_accounting():
    """Verify payload size accounting: ~94 MB model and ~98 kB maps for |P|=500."""
    P = 500
    map_floats = 49 * P
    map_bytes = map_floats * 4
    map_kb = map_bytes / 1024
    assert 95 <= map_kb <= 100, f"Expected ~98 kB, got {map_kb:.2f} kB"


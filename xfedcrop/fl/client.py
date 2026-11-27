"""Federated client training with local FedProx + explanation loss and probe evaluation."""

from __future__ import annotations

import copy
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader

from xfedcrop.models.gradcam import GradCAM, compute_lexp
from xfedcrop.models.resnet50_cls import get_target_layer
from xfedcrop.xai.metrics import compute_deletion_faithfulness


class ClientTrainer:
    """
    Client for XFedCrop:
    1. Trains locally with L_k = L_CE + lambda * L_exp + (mu/2) * ||w - w^t||^2
    2. Computes probe maps H_k(x) at 7x7 resolution for the global model's predicted classes
    3. Computes deletion faithfulness phi_k on probe set
    4. Returns payload strictly satisfying the privacy invariant:
       { 'weights': state_dict, 'probe_maps_7x7': torch.Tensor, 'phi_k': float, 'n_k': int }
    """
    def __init__(
        self,
        client_id: int,
        dataset,
        batch_size: int = 32,
        lr: float = 1e-4,
        mu: float = 0.01,
        lambda_exp: float = 0.1,
        device: str = "cpu",
    ):
        self.client_id = client_id
        self.dataset = dataset
        self.n_k = len(dataset)
        self.batch_size = batch_size
        self.lr = lr
        self.mu = mu
        self.lambda_exp = lambda_exp
        self.device = device
        self.loader = DataLoader(dataset, batch_size=batch_size, shuffle=True, drop_last=False)

    def train_round(
        self,
        model: nn.Module,
        global_state_dict: dict[str, torch.Tensor],
        epochs: int = 5,
        enable_lexp: bool = True,
        max_batches: int | None = None,
    ) -> None:
        """Local training loop."""
        model.to(self.device)
        model.train()

        # Frozen copy of global parameters for FedProx proximal term
        global_params = {
            k: v.clone().detach().to(self.device)
            for k, v in global_state_dict.items()
            if v.dtype.is_floating_point
        }

        optimizer = torch.optim.Adam(model.parameters(), lr=self.lr)
        gradcam = GradCAM(model, get_target_layer(model)) if enable_lexp else None

        for epoch in range(epochs):
            for b_idx, batch in enumerate(self.loader):
                if max_batches is not None and b_idx >= max_batches:
                    break
                images = batch["image"].to(self.device)
                labels = batch["label"].to(self.device)
                masks = batch["mask"].to(self.device)
                has_mask = batch["has_mask"].to(self.device)

                optimizer.zero_grad()

                if enable_lexp and gradcam is not None:
                    # Differentiable forward & Grad-CAM
                    logits, cam_224, _ = gradcam(images, target_class=labels, create_graph=True)
                    loss_ce = F.cross_entropy(logits, labels)
                    loss_exp = compute_lexp(cam_224, masks, has_mask)
                else:
                    logits = model(images)
                    loss_ce = F.cross_entropy(logits, labels)
                    loss_exp = torch.tensor(0.0, device=self.device)

                # Proximal term: (mu/2) * ||w - w^t||^2
                prox_loss = torch.tensor(0.0, device=self.device)
                if self.mu > 0:
                    for name, param in model.named_parameters():
                        if name in global_params:
                            prox_loss += ((param - global_params[name]) ** 2).sum()
                    prox_loss = (self.mu / 2.0) * prox_loss

                total_loss = loss_ce + (self.lambda_exp * loss_exp) + prox_loss
                total_loss.backward()
                optimizer.step()

        if gradcam is not None:
            gradcam.close()

    def evaluate_probe(
        self,
        model: nn.Module,
        probe_images: torch.Tensor,
        global_target_classes: torch.Tensor,
    ) -> tuple[torch.Tensor, float]:
        """
        Computes 7x7 probe maps and deletion faithfulness phi_k.
        """
        model.to(self.device)
        model.eval()
        gradcam = GradCAM(model, get_target_layer(model))

        probe_images = probe_images.to(self.device)
        global_target_classes = global_target_classes.to(self.device)

        # GradCAM requires grad w.r.t activations, but no graph retained for weights
        _, cam_224, cam_7x7 = gradcam(probe_images, target_class=global_target_classes, create_graph=False)

        gradcam.close()

        # Compute deletion faithfulness phi_k
        cam_np = cam_224.squeeze(1).detach().cpu().numpy()
        targets_np = global_target_classes.cpu().numpy()
        phi_k = compute_deletion_faithfulness(
            model,
            probe_images.cpu(),
            cam_np,
            targets_np,
            steps=5,
            max_samples=2,
            device=self.device,
        )

        return cam_7x7.detach().cpu(), phi_k

    def run(
        self,
        model: nn.Module,
        global_state_dict: dict[str, torch.Tensor],
        probe_images: torch.Tensor,
        global_target_classes: torch.Tensor,
        epochs: int = 5,
        enable_lexp: bool = True,
        max_batches: int | None = None,
    ) -> dict:
        """
        Executes client round and returns strict privacy-compliant payload.
        """
        model.load_state_dict(global_state_dict)
        self.train_round(model, global_state_dict, epochs=epochs, enable_lexp=enable_lexp, max_batches=max_batches)
        maps_7x7, phi_k = self.evaluate_probe(model, probe_images, global_target_classes)

        # STRICT PRIVACY INVARIANT: only return weights, 7x7 maps, phi_k, n_k
        payload = {
            "weights": {k: v.cpu().clone() for k, v in model.state_dict().items()},
            "probe_maps_7x7": maps_7x7,
            "phi_k": float(phi_k),
            "n_k": int(self.n_k),
        }
        return payload

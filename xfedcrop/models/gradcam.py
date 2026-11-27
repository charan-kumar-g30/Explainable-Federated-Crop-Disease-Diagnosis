"""Differentiable Grad-CAM (Eq. 2) for XFedCrop training and evaluation."""

from __future__ import annotations

import torch
import torch.nn as nn
import torch.nn.functional as F


class GradCAM:
    """
    Differentiable Grad-CAM:
    - Supports create_graph=True for double-backpropagation during local training (L_exp)
    - Supports fast evaluation mode for probe maps
    - Produces both 7x7 maps (compressed for communication) and 224x224 upsampled maps
    """
    def __init__(self, model: nn.Module, target_layer: nn.Module):
        self.model = model
        self.target_layer = target_layer
        self.activations: torch.Tensor | None = None
        self.hook = target_layer.register_forward_hook(self._forward_hook)

    def _forward_hook(self, _module, _inp, out):
        self.activations = out

    def close(self):
        if self.hook is not None:
            self.hook.remove()
            self.hook = None

    def __call__(
        self,
        x: torch.Tensor,
        target_class: torch.Tensor | None = None,
        create_graph: bool = False,
    ) -> tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
        """
        Args:
            x: [B, 3, H, W] input images
            target_class: [B] target class indices. If None, uses model argmax.
            create_graph: If True, retains computational graph for backprop through weights.

        Returns:
            logits: [B, num_classes]
            cam_224: [B, 1, H, W] upsampled and min-max normalized to [0, 1]
            cam_7x7: [B, 1, 7, 7] normalized low-res map for communication
        """
        logits = self.model(x)
        if target_class is None:
            target_class = logits.argmax(dim=-1)

        score = logits.gather(1, target_class.unsqueeze(1)).sum()
        
        # Compute gradient w.r.t feature activations
        grads = torch.autograd.grad(
            score,
            self.activations,
            create_graph=create_graph,
            retain_graph=True,
        )[0]

        # Channel weights beta: spatial average
        beta = grads.mean(dim=(2, 3), keepdim=True)
        # Saliency map: ReLU of weighted activation sum
        cam_raw = torch.relu((beta * self.activations).sum(dim=1, keepdim=True))

        # 7x7 normalized map (per-image min-max)
        mn_7 = cam_raw.amin(dim=(2, 3), keepdim=True)
        mx_7 = cam_raw.amax(dim=(2, 3), keepdim=True)
        cam_7x7 = (cam_raw - mn_7) / (mx_7 - mn_7 + 1e-8)

        # Upsample to 224x224 bilinear
        cam_upsampled = F.interpolate(
            cam_7x7,
            size=(x.shape[-2], x.shape[-1]),
            mode="bilinear",
            align_corners=False,
        )
        mn_224 = cam_upsampled.amin(dim=(2, 3), keepdim=True)
        mx_224 = cam_upsampled.amax(dim=(2, 3), keepdim=True)
        cam_224 = (cam_upsampled - mn_224) / (mx_224 - mn_224 + 1e-8)

        return logits, cam_224, cam_7x7


def compute_lexp(
    cam_maps: torch.Tensor,
    masks: torch.Tensor,
    has_mask_flags: torch.Tensor,
    eps0: float = 1e-6,
) -> torch.Tensor:
    """
    Computes local explanation loss (Eq. 4):
    L_exp = mean over masked images x of:
            1 - ( sum_p H^(x,p) * M(x,p) ) / ( sum_p H^(x,p) + eps0 )

    Args:
        cam_maps: [B, 1, 224, 224] in [0, 1]
        masks: [B, 1, 224, 224] binary mask
        has_mask_flags: [B] bool tensor, True if image is masked
        eps0: epsilon 1e-6
    """
    masked_indices = torch.where(has_mask_flags)[0]
    if len(masked_indices) == 0:
        return torch.tensor(0.0, device=cam_maps.device, requires_grad=True)

    cams_sub = cam_maps[masked_indices]
    masks_sub = masks[masked_indices]

    # Intersection sum_p H * M
    overlap = (cams_sub * masks_sub).sum(dim=(1, 2, 3))
    # Total saliency mass sum_p H
    mass = cams_sub.sum(dim=(1, 2, 3))

    loss_per_img = 1.0 - (overlap / (mass + eps0))
    return loss_per_img.mean()


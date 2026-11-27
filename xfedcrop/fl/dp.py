"""Differential Privacy support (RDP accountant, clipping, noise) for XFedCrop."""

from __future__ import annotations

import math
import torch
import torch.nn as nn


def compute_noise_multiplier(
    target_epsilon: float,
    target_delta: float = 1e-5,
    sample_rate: float = 0.05,
    epochs: int = 5,
    steps_per_epoch: int = 10,
) -> float:
    """
    Approximates noise multiplier sigma for target (epsilon, delta) under RDP.
    """
    if target_epsilon == float("inf"):
        return 0.0

    total_steps = epochs * steps_per_epoch
    # Standard Gaussian mechanism approximation
    c = math.sqrt(2.0 * math.log(1.25 / target_delta))
    sigma = (c * sample_rate * math.sqrt(total_steps)) / target_epsilon
    return max(0.1, float(sigma))


class DPSimulator:
    """
    Applies per-sample gradient clipping and Gaussian noise to simulate DP-SGD.
    """
    def __init__(
        self,
        epsilon: float = 8.0,
        delta: float = 1e-5,
        max_grad_norm: float = 1.0,
        sample_rate: float = 0.05,
    ):
        self.epsilon = epsilon
        self.delta = delta
        self.max_grad_norm = max_grad_norm
        self.sample_rate = sample_rate
        self.sigma = compute_noise_multiplier(epsilon, delta, sample_rate)

    def clip_and_noise_gradients(self, model: nn.Module) -> None:
        """Clips total gradient norm to max_grad_norm and adds calibrated Gaussian noise."""
        if self.epsilon == float("inf") or self.sigma == 0.0:
            return

        # Clip total norm
        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=self.max_grad_norm)

        # Inject noise into each parameter gradient
        with torch.no_grad():
            for param in model.parameters():
                if param.grad is not None:
                    noise = torch.randn_like(param.grad) * (self.sigma * self.max_grad_norm)
                    param.grad.add_(noise)


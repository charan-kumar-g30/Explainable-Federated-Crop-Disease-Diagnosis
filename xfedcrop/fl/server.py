"""Federated server implementing FedAvg and Explanation Consensus Aggregation (Mean, S, Q)."""

from __future__ import annotations

import numpy as np
import torch
import torch.nn.functional as F


class FederatedServer:
    """
    Server for XFedCrop:
    - Performs FedAvg model aggregation: w^{t+1} = sum_k (n_k / n) w_k^t
    - Aggregates client Grad-CAM explanation maps on probe set:
      - 'mean': gamma_k = 1 / K
      - 'S' (sample-weighted): gamma_k = n_k / n
      - 'Q' (quality-weighted): gamma_k proportional to phi_k * 1[phi_k > tau], fallback to S
    """
    def __init__(self, tau: float = 0.5):
        self.tau = tau

    def aggregate_weights(
        self,
        client_weights: list[dict[str, torch.Tensor]],
        sample_counts: list[int],
    ) -> dict[str, torch.Tensor]:
        total_n = float(sum(sample_counts))
        keys = client_weights[0].keys()
        aggregated = {}

        for k in keys:
            first_val = client_weights[0][k]
            if first_val.dtype.is_floating_point:
                acc = torch.zeros_like(first_val, dtype=torch.float32)
                for w_dict, n_k in zip(client_weights, sample_counts):
                    weight = float(n_k) / total_n
                    acc += w_dict[k].float() * weight
                aggregated[k] = acc.to(first_val.dtype)
            else:
                # Running stats / int counters: sample-weighted or client-0 fallback
                acc = torch.zeros_like(first_val, dtype=torch.float32)
                for w_dict, n_k in zip(client_weights, sample_counts):
                    acc += w_dict[k].float() * (float(n_k) / total_n)
                aggregated[k] = acc.round().to(first_val.dtype)

        return aggregated

    def compute_explanation_weights(
        self,
        strategy: str,
        sample_counts: list[int],
        phis: list[float],
    ) -> list[float]:
        K = len(sample_counts)
        total_n = float(sum(sample_counts))

        if strategy.lower() == "mean":
            return [1.0 / K for _ in range(K)]

        elif strategy.upper() == "S":
            return [float(n_k) / total_n for n_k in sample_counts]

        elif strategy.upper() == "Q":
            # Quality weighting with indicator 1[phi_k > tau]
            qualified = [phi if phi > self.tau else 0.0 for phi in phis]
            sum_q = sum(qualified)
            if sum_q > 1e-7:
                return [q / sum_q for q in qualified]
            else:
                # Fallback to S if no client exceeds tau
                return [float(n_k) / total_n for n_k in sample_counts]
        else:
            raise ValueError(f"Unknown aggregation strategy: {strategy}")

    def aggregate_probe_maps(
        self,
        client_maps_7x7: list[torch.Tensor],  # list of [P, 1, 7, 7]
        gammas: list[float],
        target_size: tuple[int, int] = (224, 224),
    ) -> tuple[np.ndarray, list[np.ndarray]]:
        """
        Aggregates 7x7 maps using gammas and upsamples to target_size.
        Returns:
            aggregated_224: [P, 224, 224] np.ndarray
            client_upsampled_224: list of [P, 224, 224] np.ndarray
        """
        # Weighted sum of 7x7 maps
        agg_7x7 = torch.zeros_like(client_maps_7x7[0], dtype=torch.float32)
        for c_map, gamma in zip(client_maps_7x7, gammas):
            agg_7x7 += c_map.float() * float(gamma)

        # Upsample aggregated map
        agg_up = F.interpolate(agg_7x7, size=target_size, mode="bilinear", align_corners=False)
        mn = agg_up.amin(dim=(2, 3), keepdim=True)
        mx = agg_up.amax(dim=(2, 3), keepdim=True)
        agg_norm = (agg_up - mn) / (mx - mn + 1e-8)
        aggregated_np = agg_norm.squeeze(1).cpu().numpy()

        # Also upsample each client's individual map for ECS / Local evaluation
        client_upsampled = []
        for c_map in client_maps_7x7:
            c_up = F.interpolate(c_map.float(), size=target_size, mode="bilinear", align_corners=False)
            c_mn = c_up.amin(dim=(2, 3), keepdim=True)
            c_mx = c_up.amax(dim=(2, 3), keepdim=True)
            c_norm = (c_up - c_mn) / (c_mx - c_mn + 1e-8)
            client_upsampled.append(c_norm.squeeze(1).cpu().numpy())

        return aggregated_np, client_upsampled


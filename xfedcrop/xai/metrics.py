"""Explanation and classification metrics for XFedCrop."""

from __future__ import annotations

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score


def compute_classification_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    """Computes accuracy, macro-precision, macro-recall, and macro-F1."""
    acc = float(accuracy_score(y_true, y_pred))
    p = float(precision_score(y_true, y_pred, average="macro", zero_division=0))
    r = float(recall_score(y_true, y_pred, average="macro", zero_division=0))
    f1 = float(f1_score(y_true, y_pred, average="macro", zero_division=0))
    return {
        "accuracy": acc,
        "macro_precision": p,
        "macro_recall": r,
        "macro_f1": f1,
    }


def compute_localization_accuracy(cam_maps: np.ndarray, masks: np.ndarray) -> float:
    """
    Localisation accuracy: fraction of maps whose argmax pixel lies inside the lesion mask.
    cam_maps: [N, H, W] in [0, 1]
    masks: [N, H, W] binary (0 or 1)
    """
    if len(cam_maps) == 0:
        return 0.0

    correct = 0
    total = len(cam_maps)
    for c, m in zip(cam_maps, masks):
        if m.sum() == 0:
            total -= 1
            continue
        max_idx = np.unravel_index(np.argmax(c), c.shape)
        if m[max_idx] > 0:
            correct += 1

    return float(correct / total) if total > 0 else 0.0


def compute_iou(cam_maps: np.ndarray, masks: np.ndarray, threshold: float = 0.5) -> float:
    """
    Binarise upsampled map at threshold, compute IoU with ground truth mask.
    Averaged over all masked probe images.
    """
    ious = []
    for c, m in zip(cam_maps, masks):
        if m.sum() == 0:
            continue
        b_cam = (c >= threshold).astype(np.uint8)
        b_mask = (m > 0).astype(np.uint8)
        inter = np.logical_and(b_cam, b_mask).sum()
        union = np.logical_or(b_cam, b_mask).sum()
        if union > 0:
            ious.append(inter / union)
        else:
            ious.append(1.0 if inter == union else 0.0)

    return float(np.mean(ious)) if ious else 0.0


def compute_deletion_faithfulness(
    model: torch.nn.Module,
    images: torch.Tensor,
    cam_maps: np.ndarray,
    target_classes: np.ndarray,
    steps: int = 5,
    max_samples: int = 2,
    device: str = "cpu",
) -> float:
    """
    Deletion faithfulness phi (Section 8.3):
    Remove pixels in decreasing saliency order in steps,
    record predicted-class probability, compute normalized AUC of the drop curve.
    phi = 1 - normalized AUC, averaged over images, clipped to [0, 1].
    """
    model.eval()
    B, C, H, W = images.shape
    total_pixels = H * W
    step_size = total_pixels // steps
    phis = []

    num_eval = min(B, max_samples)

    with torch.no_grad():
        for i in range(num_eval):
            img = images[i : i + 1].to(device)
            target_c = target_classes[i]
            c_map = cam_maps[i].flatten()
            sorted_indices = np.argsort(-c_map)

            probs = []
            cur_img = img.clone()

            # Baseline probability
            logits = model(cur_img)
            p0 = F.softmax(logits, dim=-1)[0, target_c].item()
            probs.append(p0)

            # Construct perturbed steps batch
            step_imgs = []
            for s in range(1, steps + 1):
                del_idx = sorted_indices[: s * step_size]
                y_coords = del_idx // W
                x_coords = del_idx % W
                s_img = img.clone()
                s_img[0, :, y_coords, x_coords] = 0.0
                step_imgs.append(s_img)

            batch_step = torch.cat(step_imgs, dim=0)
            logits_steps = model(batch_step)
            probs_steps = F.softmax(logits_steps, dim=-1)[:, target_c].cpu().tolist()
            probs.extend(probs_steps)

            # Normalized AUC using trapezoidal rule
            trap_fn = getattr(np, "trapezoid", getattr(np, "trapz", None))
            auc = trap_fn(probs, dx=1.0 / steps) / (p0 + 1e-8)
            phi = float(np.clip(1.0 - auc, 0.0, 1.0))
            phis.append(phi)

    return float(np.mean(phis)) if phis else 0.5


def compute_ecs(
    client_maps: list[np.ndarray],
    aggregated_maps: np.ndarray,
) -> float:
    """
    Explanation Consensus Score (ECS):
    ECS = 1 / (N * |P|) * sum_k sum_x cos(H_k(x), H_bar(x))
    client_maps: list of N arrays, each [P, H, W]
    aggregated_maps: [P, H, W]
    """
    N = len(client_maps)
    if N == 0:
        return 0.0

    P = len(aggregated_maps)
    total_sim = 0.0

    # Flatten maps to [P, H*W]
    agg_flat = aggregated_maps.reshape(P, -1)
    agg_norm = np.linalg.norm(agg_flat, axis=-1, keepdims=True) + 1e-8

    for k in range(N):
        k_flat = client_maps[k].reshape(P, -1)
        k_norm = np.linalg.norm(k_flat, axis=-1, keepdims=True) + 1e-8
        cosine_sims = np.sum(k_flat * agg_flat, axis=-1, keepdims=True) / (k_norm * agg_norm)
        total_sim += float(np.sum(cosine_sims))

    return float(total_sim / (N * P))

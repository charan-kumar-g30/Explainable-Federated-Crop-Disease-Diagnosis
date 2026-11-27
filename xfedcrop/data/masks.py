"""Lesion pseudo-mask generation, loading, and audit overlay generator for XFedCrop."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Sequence

import numpy as np
from PIL import Image


def generate_pseudo_mask(
    image: Image.Image,
    is_healthy: bool = False,
    hue_lower: int = 25,
    hue_upper: int = 85,
) -> np.ndarray:
    """
    Generates binary lesion pseudo-mask:
    - Healthy class -> all zero mask (empty)
    - Diseased class:
      1. Converts to HSV to separate leaf from background
      2. Leaf pixels: saturation > 20 and value > 30
      3. Non-healthy lesion pixels within leaf: pixels outside normal green hue range [35, 80]
         or with low saturation (necrotic/brown/yellow spot)
      4. Returns binary mask (0 or 1) of shape [H, W]
    """
    w, h = image.size
    if is_healthy:
        return np.zeros((h, w), dtype=np.uint8)

    img_rgb = np.array(image.convert("RGB"))
    img_hsv = np.array(image.convert("HSV"))
    h_chan, s_chan, v_chan = img_hsv[:, :, 0], img_hsv[:, :, 1], img_hsv[:, :, 2]

    # Leaf segmentation (exclude black or white plain backgrounds)
    leaf_mask = (s_chan > 25) & (v_chan > 35) & (v_chan < 245)

    # Healthy green hue range in PIL HSV (0-255 scale: ~35 to ~85 is green)
    healthy_green = (h_chan >= hue_lower) & (h_chan <= hue_upper) & (s_chan > 40)

    # Lesion = leaf region that is not healthy green (yellow chlorosis, brown necrosis, spots)
    lesion_mask = leaf_mask & (~healthy_green)

    # If lesion mask is empty or covers whole leaf, fall back to center crop lesion heuristic
    lesion_pixels = lesion_mask.sum()
    leaf_pixels = leaf_mask.sum()

    if leaf_pixels > 0 and (lesion_pixels == 0 or lesion_pixels > 0.85 * leaf_pixels):
        # Fall back to localized deviation from median leaf color
        diff = np.abs(img_rgb.astype(float) - np.median(img_rgb[leaf_mask], axis=0)).sum(axis=-1)
        thresh = np.percentile(diff[leaf_mask], 75)
        lesion_mask = leaf_mask & (diff > thresh)

    return (lesion_mask > 0).astype(np.uint8)


def create_mask_overlay(image: Image.Image, mask: np.ndarray, alpha: float = 0.4) -> Image.Image:
    """Overlays red lesion mask onto RGB image for visual inspection."""
    img_rgb = np.array(image.convert("RGB")).astype(float)
    overlay = img_rgb.copy()
    overlay[mask > 0] = overlay[mask > 0] * (1.0 - alpha) + np.array([255, 0, 0]) * alpha
    return Image.fromarray(np.clip(overlay, 0, 255).astype(np.uint8))


def build_masks_pipeline(
    image_paths: Sequence[str | Path],
    class_names: Sequence[str],
    out_dir: str | Path = "data/masks",
    audit_dir: str | Path = "results/mask_audit",
    mask_fraction: float = 0.10,
    seed: int = 42,
) -> dict:
    """
    Generates pseudo-masks for a fraction of images and saves manifest and audit images.
    """
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)
    audit_path = Path(audit_dir)
    audit_path.mkdir(parents=True, exist_ok=True)

    rng = np.random.default_rng(seed)
    total_imgs = len(image_paths)
    target_count = max(1, int(total_imgs * mask_fraction))
    selected_indices = set(rng.choice(total_imgs, size=target_count, replace=False).tolist())

    manifest = {
        "method": "HSV leaf-background segmentation + non-green lesion thresholding",
        "mask_fraction": mask_fraction,
        "total_images": total_imgs,
        "masked_count": target_count,
        "masks": {},
    }

    audit_count = 0
    for idx, p in enumerate(image_paths):
        p = Path(p)
        is_selected = idx in selected_indices
        if not is_selected and audit_count >= 30:
            continue

        cname = class_names[idx] if idx < len(class_names) else p.parent.name
        is_healthy = "healthy" in cname.lower()

        try:
            with Image.open(p) as img:
                img_resized = img.resize((224, 224), Image.Resampling.BILINEAR)
                mask = generate_pseudo_mask(img_resized, is_healthy=is_healthy)

                mask_file = out_path / f"mask_{p.stem}.png"
                Image.fromarray(mask * 255).save(mask_file)

                manifest["masks"][str(p.name)] = {
                    "mask_file": str(mask_file),
                    "lesion_pixels": int(mask.sum()),
                    "pixel_fraction": float(mask.mean()),
                    "is_healthy": is_healthy,
                }

                if audit_count < 30 and (not is_healthy or audit_count < 5):
                    overlay = create_mask_overlay(img_resized, mask)
                    overlay.save(audit_path / f"audit_{audit_count:02d}_{p.stem}.png")
                    audit_count += 1
        except Exception:
            continue

    with open(out_path / "manifest.json", "w") as f:
        json.dump(manifest, f, indent=2)

    return manifest


"""Probe set selection and management for XFedCrop."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Sequence

import numpy as np


def select_probe_set(
    test_indices: Sequence[int],
    samples: list[dict],
    probe_size: int = 500,
    seed: int = 42,
    out_file: str | Path = "data/splits/probe_idx.json",
) -> tuple[list[int], list[int]]:
    """
    Selects probe_size samples from test_indices, stratified by class.
    Writes probe_idx.json.
    Returns:
        probe_indices: list of indices for probe set P
        eval_test_indices: list of indices for classification evaluation (test minus P)
    """
    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    rng = np.random.default_rng(seed)
    by_class: dict[int, list[int]] = {}
    for idx in test_indices:
        label = samples[idx].get("label", 0)
        by_class.setdefault(label, []).append(idx)

    probe_indices = []
    classes = sorted(list(by_class.keys()))
    
    # Stratified selection
    per_class = max(1, probe_size // len(classes))
    for c in classes:
        pool = by_class[c]
        k = min(len(pool), per_class)
        chosen = rng.choice(pool, size=k, replace=False).tolist()
        probe_indices.extend(chosen)

    # Fill remainder if needed
    remaining_pool = [i for i in test_indices if i not in set(probe_indices)]
    if len(probe_indices) < probe_size and remaining_pool:
        needed = min(probe_size - len(probe_indices), len(remaining_pool))
        fill = rng.choice(remaining_pool, size=needed, replace=False).tolist()
        probe_indices.extend(fill)

    probe_set = set(probe_indices)
    eval_test_indices = [i for i in test_indices if i not in probe_set]

    with open(out_path, "w") as f:
        json.dump({"probe": probe_indices, "eval_test": eval_test_indices}, f, indent=2)

    return probe_indices, eval_test_indices


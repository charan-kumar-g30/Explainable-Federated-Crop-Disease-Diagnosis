"""Client partitioning schemes (Dirichlet, IID, Crop-based) for XFedCrop."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Sequence

import numpy as np


def partition_dirichlet(
    labels: Sequence[int],
    num_clients: int,
    alpha: float,
    seed: int = 42,
    min_size: int = 32,
) -> list[list[int]]:
    """
    Partitions indices among num_clients using Dirichlet(alpha) distribution over classes.
    Ensures each client has at least min_size samples.
    """
    rng = np.random.default_rng(seed)
    labels = np.array(labels)
    num_classes = len(np.unique(labels))
    
    for attempt in range(100):
        client_indices: list[list[int]] = [[] for _ in range(num_clients)]
        for c in range(num_classes):
            idx_c = np.where(labels == c)[0]
            rng.shuffle(idx_c)
            proportions = rng.dirichlet(np.repeat(alpha, num_clients))
            # Rescale proportions to match sample count
            counts = (proportions * len(idx_c)).astype(int)
            counts[-1] = len(idx_c) - counts[:-1].sum()
            
            start = 0
            for i, count in enumerate(counts):
                client_indices[i].extend(idx_c[start : start + count].tolist())
                start += count

        if min(len(idxs) for idxs in client_indices) >= min_size:
            return client_indices

    # Fallback to stratified assignment if distribution is degenerate
    return partition_iid(range(len(labels)), num_clients, seed=seed)


def partition_iid(
    indices: Sequence[int],
    num_clients: int,
    seed: int = 42,
) -> list[list[int]]:
    """Uniform random partition."""
    rng = np.random.default_rng(seed)
    shuffled = list(indices)
    rng.shuffle(shuffled)
    client_indices: list[list[int]] = [[] for _ in range(num_clients)]
    for i, idx in enumerate(shuffled):
        client_indices[i % num_clients].append(idx)
    return client_indices


def partition_crop_based(
    class_names: Sequence[str],
    labels: Sequence[int],
    seed: int = 42,
) -> list[list[int]]:
    """
    N=5 only crop-based partition:
    Client 0: Tomato
    Client 1: Potato
    Client 2: Apple
    Client 3: Grape
    Client 4: Mixed (all other crops)
    """
    crop_map = {"tomato": 0, "potato": 1, "apple": 2, "grape": 3}
    client_indices: list[list[int]] = [[] for _ in range(5)]

    for idx, c_idx in enumerate(labels):
        cname = class_names[c_idx].lower()
        assigned = False
        for crop, client_id in crop_map.items():
            if crop in cname:
                client_indices[client_id].append(idx)
                assigned = True
                break
        if not assigned:
            client_indices[4].append(idx)

    # Ensure no empty client
    rng = np.random.default_rng(seed)
    for i in range(5):
        if len(client_indices[i]) == 0:
            donor = np.argmax([len(c) for c in client_indices])
            stolen = client_indices[donor].pop()
            client_indices[i].append(stolen)

    return client_indices


def save_partition_histogram(
    client_indices: list[list[int]],
    labels: Sequence[int],
    num_classes: int,
    out_file: str | Path,
) -> dict:
    """Saves per-client class distribution histogram to JSON."""
    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    labels = np.array(labels)

    hist = {}
    for i, idxs in enumerate(client_indices):
        c_labels = labels[idxs]
        counts = [int(np.sum(c_labels == c)) for c in range(num_classes)]
        hist[f"client_{i}"] = {
            "total": len(idxs),
            "class_counts": counts,
        }

    with open(out_path, "w") as f:
        json.dump(hist, f, indent=2)

    return hist


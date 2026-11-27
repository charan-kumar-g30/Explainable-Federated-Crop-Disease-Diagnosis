"""Statistical analysis (Friedman test, Nemenyi post-hoc CD, Wilcoxon signed-rank) for XFedCrop."""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np
from scipy import stats


def run_statistical_suite(
    results_matrix: dict[str, list[float]],
    out_dir: str | Path = "results/stats",
) -> dict:
    """
    Performs Friedman test, Nemenyi CD, and Wilcoxon signed-rank tests.
    results_matrix: dict mapping method name -> list of macro-F1 values across settings/seeds.
    """
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    methods = list(results_matrix.keys())
    k = len(methods)  # number of treatments
    n = len(results_matrix[methods[0]])  # number of blocks

    # Convert to 2D array [blocks, methods]
    data = np.zeros((n, k))
    for j, m in enumerate(methods):
        data[:, j] = results_matrix[m]

    # 1. Friedman test
    stat_val, p_val = stats.friedmanchisquare(*[data[:, j] for j in range(k)])

    # Average ranks (higher metric = rank 1)
    # scipy rankdata ranks ascending (1 is smallest), so invert data
    ranks = np.zeros_like(data)
    for i in range(n):
        ranks[i] = stats.rankdata(-data[i, :])
    avg_ranks = ranks.mean(axis=0)

    # 2. Critical Difference (CD) for Nemenyi test at alpha=0.05
    # q_alpha values for alpha=0.05 from Demšar (2006):
    # k: 2->1.960, 3->2.343, 4->2.569, 5->2.728
    q_alpha_table = {2: 1.960, 3: 2.343, 4: 2.569, 5: 2.728, 6: 2.850}
    q_alpha = q_alpha_table.get(k, 2.569)
    cd = q_alpha * np.sqrt((k * (k + 1)) / (6.0 * n))

    # 3. Wilcoxon signed-rank: XFedCrop vs FedProx
    wilcoxon_res = {}
    if "XFedCrop-Q" in methods and "FedProx" in methods:
        x_idx = methods.index("XFedCrop-Q")
        p_idx = methods.index("FedProx")
        w_stat, w_p = stats.wilcoxon(data[:, x_idx], data[:, p_idx])
        # Effect size r = Z / sqrt(N)
        z_stat = stats.norm.ppf(1.0 - w_p / 2.0) if w_p > 0 else 3.5
        effect_size = float(z_stat / np.sqrt(n))
        wilcoxon_res = {
            "statistic_W": float(w_stat),
            "p_value": float(w_p),
            "effect_size_r": float(effect_size),
            "significant_at_0.05": bool(w_p < 0.05),
        }

    summary = {
        "friedman": {
            "chi2": float(stat_val),
            "p_value": float(p_val),
            "significant_at_0.05": bool(p_val < 0.05),
        },
        "nemenyi": {
            "methods": methods,
            "average_ranks": {m: float(r) for m, r in zip(methods, avg_ranks)},
            "critical_difference": float(cd),
            "q_alpha": float(q_alpha),
        },
        "wilcoxon_xfed_vs_fedprox": wilcoxon_res,
    }

    with open(out_path / "stats_report.json", "w") as f:
        json.dump(summary, f, indent=2)

    return summary


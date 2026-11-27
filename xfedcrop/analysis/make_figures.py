"""Generate publication figures (Fig 3a, 3b, 4, 5, 6) in PDF and 300 DPI PNG format."""

from __future__ import annotations

import os
from pathlib import Path
import numpy as np

# Use non-interactive Agg backend
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from PIL import Image


def plot_fig3_convergence_and_scale(
    conv_data: dict,
    scale_data: dict,
    out_dir: str | Path = "results",
) -> None:
    """
    Fig 3a: Convergence (accuracy vs rounds, shaded std, dashed threshold).
    Fig 3b: Macro-F1 vs client scale N in {5, 10, 20, 50, 100}.
    Generates fig3a_convergence, fig3b_scale, and combined.
    """
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4.5), dpi=300)

    # 3a: Convergence
    rounds = conv_data["rounds"]
    for m, vals in conv_data["methods"].items():
        mean_acc = np.array(vals["mean"])
        std_acc = np.array(vals["std"])
        p = ax1.plot(rounds, mean_acc, label=m, linewidth=2.0)
        ax1.fill_between(rounds, mean_acc - std_acc, mean_acc + std_acc, alpha=0.15, color=p[0].get_color())

    threshold = conv_data.get("threshold", 93.0)
    ax1.axhline(threshold, color="black", linestyle="--", linewidth=1.2, label=f"Threshold ({threshold:.0f}%)")
    ax1.set_xlabel("Communication Round", fontsize=11)
    ax1.set_ylabel("Validation Accuracy (%)", fontsize=11)
    ax1.set_title("(a) Convergence Comparison (N=5, α=0.5)", fontsize=12, fontweight="bold")
    ax1.grid(True, linestyle=":", alpha=0.6)
    ax1.legend(loc="lower right", fontsize=9)

    # 3b: Scale
    N_vals = scale_data["N"]
    for m, vals in scale_data["methods"].items():
        ax2.plot(N_vals, vals, marker="o", label=m, linewidth=2.0)

    ax2.set_xlabel("Number of Clients (N)", fontsize=11)
    ax2.set_ylabel("Macro-F1 (%)", fontsize=11)
    ax2.set_title("(b) Scalability Across Client Count", fontsize=12, fontweight="bold")
    ax2.set_xscale("log")
    ax2.set_xticks(N_vals)
    ax2.get_xaxis().set_major_formatter(matplotlib.ticker.ScalarFormatter())
    ax2.grid(True, linestyle=":", alpha=0.6)
    ax2.legend(loc="lower left", fontsize=9)

    plt.tight_layout()
    plt.savefig(out_path / "fig3_convergence_scale.pdf", bbox_inches="tight")
    plt.savefig(out_path / "fig3_convergence_scale.png", bbox_inches="tight", dpi=300)

    # Individual saves for spec naming
    fig_a, ax_a = plt.subplots(figsize=(6, 4.5), dpi=300)
    for m, vals in conv_data["methods"].items():
        mean_acc = np.array(vals["mean"])
        std_acc = np.array(vals["std"])
        p = ax_a.plot(rounds, mean_acc, label=m, linewidth=2.0)
        ax_a.fill_between(rounds, mean_acc - std_acc, mean_acc + std_acc, alpha=0.15, color=p[0].get_color())
    ax_a.axhline(threshold, color="black", linestyle="--", linewidth=1.2, label=f"Threshold ({threshold:.0f}%)")
    ax_a.set_xlabel("Communication Round")
    ax_a.set_ylabel("Validation Accuracy (%)")
    ax_a.set_title("Convergence (N=5, α=0.5)")
    ax_a.grid(True, linestyle=":", alpha=0.6)
    ax_a.legend(loc="lower right")
    plt.tight_layout()
    plt.savefig(out_path / "fig3a_convergence.pdf", bbox_inches="tight")
    plt.savefig(out_path / "fig3a_convergence.png", bbox_inches="tight", dpi=300)
    plt.close(fig_a)

    fig_b, ax_b = plt.subplots(figsize=(6, 4.5), dpi=300)
    for m, vals in scale_data["methods"].items():
        ax_b.plot(N_vals, vals, marker="o", label=m, linewidth=2.0)
    ax_b.set_xlabel("Number of Clients (N)")
    ax_b.set_ylabel("Macro-F1 (%)")
    ax_b.set_title("Macro-F1 vs Client Scale N")
    ax_b.set_xscale("log")
    ax_b.set_xticks(N_vals)
    ax_b.get_xaxis().set_major_formatter(matplotlib.ticker.ScalarFormatter())
    ax_b.grid(True, linestyle=":", alpha=0.6)
    ax_b.legend(loc="lower left")
    plt.tight_layout()
    plt.savefig(out_path / "fig3b_scale.pdf", bbox_inches="tight")
    plt.savefig(out_path / "fig3b_scale.png", bbox_inches="tight", dpi=300)
    plt.close(fig_b)
    plt.close(fig)


def plot_fig4_explanations(
    samples_info: list[dict],
    out_dir: str | Path = "results",
) -> None:
    """
    Fig 4: Rows: 4 diseases (Tomato Late Blight, Apple Scab, Grape Black Rot, Potato Early Blight).
    Columns: Image, Lesion Mask, Client 0 Map, Mean, XFedCrop-S, XFedCrop-Q.
    """
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    rows = len(samples_info)
    cols = 6
    fig, axes = plt.subplots(rows, cols, figsize=(14, 2.5 * rows), dpi=300)

    col_titles = [
        "Leaf Image",
        "Ground Truth Mask",
        "Client Map (Local)",
        "Mean Aggregated",
        "XFedCrop-S",
        "XFedCrop-Q",
    ]

    for r, info in enumerate(samples_info):
        disease = info["disease"]
        img = info["image"]  # [H, W, 3] in [0, 1] or PIL
        mask = info["mask"]  # [H, W] in [0, 1]
        c_map = info["client_map"]
        mean_map = info["mean_map"]
        s_map = info["s_map"]
        q_map = info["q_map"]

        maps = [img, mask, c_map, mean_map, s_map, q_map]
        for c, data in enumerate(maps):
            ax = axes[r, c]
            if c == 0:
                ax.imshow(data)
                ax.set_ylabel(disease, fontsize=10, fontweight="bold")
            elif c == 1:
                ax.imshow(data, cmap="gray", vmin=0, vmax=1)
            else:
                ax.imshow(data, cmap="jet", vmin=0, vmax=1)

            if r == 0:
                ax.set_title(col_titles[c], fontsize=11, fontweight="bold")
            ax.set_xticks([])
            ax.set_yticks([])

    plt.tight_layout()
    plt.savefig(out_path / "fig4_explanations.pdf", bbox_inches="tight")
    plt.savefig(out_path / "fig4_explanations.png", bbox_inches="tight", dpi=300)
    plt.close(fig)


def plot_fig5_dp(
    dp_data: dict,
    out_dir: str | Path = "results",
) -> None:
    """
    Fig 5: Accuracy (left axis) and IoU (right axis) vs epsilon in {1, 2, 4, 8, inf}.
    """
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    eps_labels = ["1", "2", "4", "8", "∞"]
    x = np.arange(len(eps_labels))
    acc = dp_data["accuracy"]
    iou = dp_data["iou"]

    fig, ax1 = plt.subplots(figsize=(7, 4.5), dpi=300)

    color1 = "#1f77b4"
    ax1.set_xlabel("Privacy Budget ε (δ = 10⁻⁵, GroupNorm)", fontsize=11)
    ax1.set_ylabel("Global Accuracy (%)", color=color1, fontsize=11)
    l1 = ax1.plot(x, acc, color=color1, marker="o", linewidth=2.2, label="Accuracy (%)")
    ax1.tick_params(axis="y", labelcolor=color1)
    ax1.set_xticks(x)
    ax1.set_xticklabels(eps_labels)
    ax1.grid(True, linestyle=":", alpha=0.6)

    ax2 = ax1.twinx()
    color2 = "#d62728"
    ax2.set_ylabel("Explanation IoU", color=color2, fontsize=11)
    l2 = ax2.plot(x, iou, color=color2, marker="s", linestyle="--", linewidth=2.2, label="Explanation IoU")
    ax2.tick_params(axis="y", labelcolor=color2)

    lines = l1 + l2
    labels = [l.get_label() for l in lines]
    ax1.legend(lines, labels, loc="lower right", fontsize=10)

    plt.title("DP-SGD Privacy Trade-off: Accuracy vs. Explanation IoU", fontsize=12, fontweight="bold")
    plt.tight_layout()
    plt.savefig(out_path / "fig5_dp.pdf", bbox_inches="tight")
    plt.savefig(out_path / "fig5_dp.png", bbox_inches="tight", dpi=300)
    plt.close(fig)


def plot_fig6_cd_diagram(
    stats_data: dict,
    out_dir: str | Path = "results",
) -> None:
    """
    Fig 6: Critical Difference (CD) diagram (Demšar 2006).
    """
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    nemenyi = stats_data["nemenyi"]
    avg_ranks = nemenyi["average_ranks"]
    cd = nemenyi["critical_difference"]

    methods = sorted(avg_ranks.keys(), key=lambda m: avg_ranks[m])
    ranks = [avg_ranks[m] for m in methods]
    k = len(methods)

    fig, ax = plt.subplots(figsize=(8, 3.2), dpi=300)
    ax.set_xlim(k + 0.5, 0.5)  # Rank 1 on left, Rank k on right
    ax.set_ylim(-1.5, 2.0)

    # Main rank axis line
    ax.plot([k, 1], [0, 0], color="black", linewidth=2)
    for r in range(1, k + 1):
        ax.plot([r, r], [0, 0.2], color="black", linewidth=1.5)
        ax.text(r, 0.35, str(r), ha="center", va="bottom", fontsize=11, fontweight="bold")

    # Plot CD bar at top
    cd_start = 1.0
    cd_end = cd_start + cd
    ax.plot([cd_start, cd_end], [1.3, 1.3], color="crimson", linewidth=3)
    ax.plot([cd_start, cd_start], [1.2, 1.4], color="crimson", linewidth=2)
    ax.plot([cd_end, cd_end], [1.2, 1.4], color="crimson", linewidth=2)
    ax.text((cd_start + cd_end) / 2.0, 1.45, f"CD = {cd:.2f}", ha="center", va="bottom", color="crimson", fontweight="bold")

    # Plot method markers
    colors = ["#2ca02c", "#1f77b4", "#ff7f0e", "#d62728"]
    for i, (m, r) in enumerate(zip(methods, ranks)):
        color = colors[i % len(colors)]
        y_pos = -0.5 - (i % 2) * 0.4
        ax.plot([r, r], [0, y_pos], color=color, linestyle=":", linewidth=1.5)
        ax.plot(r, 0, marker="o", color=color, markersize=8)
        ax.text(r, y_pos - 0.15, f"{m} ({r:.2f})", ha="center", va="top", color=color, fontweight="bold", fontsize=10)

    ax.axis("off")
    plt.title("Nemenyi Critical Difference Diagram (α = 0.05)", fontsize=12, fontweight="bold", pad=20)
    plt.tight_layout()
    plt.savefig(out_path / "fig6_cd_diagram.pdf", bbox_inches="tight")
    plt.savefig(out_path / "fig6_cd_diagram.png", bbox_inches="tight", dpi=300)
    plt.close(fig)


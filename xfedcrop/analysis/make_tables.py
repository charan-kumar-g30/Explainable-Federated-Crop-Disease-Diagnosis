"""Generate publication-ready LaTeX tables (Tables III, IV, V, VI) for XFedCrop."""

from __future__ import annotations

import json
from pathlib import Path


def generate_table_III(data: dict, out_file: str | Path = "results/tables/table_III.tex") -> str:
    """
    Table III: Centralised, FedAvg, FedProx, XFedCrop-S, XFedCrop-Q, EfficientNet-B0
    Columns: Method | Backbone | Accuracy | Macro-F1 | Gap to Central (pp) | Rds to Thresh | Min/rd | Total Time (min)
    """
    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    for row in data.get("rows", []):
        m = row["method"]
        bb = row["backbone"]
        acc = f"{row['acc_mean']:.2f} $\\pm$ {row['acc_std']:.2f}"
        f1 = f"{row['f1_mean']:.2f} $\\pm$ {row['f1_std']:.2f}"
        gap = f"{row['gap']:.2f}" if row['gap'] is not None else "--"
        rds = str(row['rounds_to_thresh'])
        mpr = f"{row['min_per_round']:.1f}"
        tot = f"{row['total_time_min']:.1f}"
        rows.append(f"{m} & {bb} & {acc} & {f1} & {gap} & {rds} & {mpr} & {tot} \\\\")

    latex = (
        "\\begin{table*}[t]\n"
        "\\centering\n"
        "\\caption{Classification performance and communication efficiency on PlantVillage (N=5, $\\alpha=0.5$, 5 seeds).}\n"
        "\\label{tab:main_results}\n"
        "\\begin{tabular}{llcccccc}\n"
        "\\hline\n"
        "Method & Backbone & Accuracy (\\%) & Macro-F1 (\\%) & Gap to Cent. (pp) & Rds to Thresh & Min/rd & Total (min) \\\\\n"
        "\\hline\n"
        + "\n".join(rows) + "\n"
        "\\hline\n"
        "\\end{tabular}\n"
        "\\end{table*}\n"
    )

    with open(out_path, "w") as f:
        f.write(latex)

    return latex


def generate_table_IV(data: dict, out_file: str | Path = "results/tables/table_IV.tex") -> str:
    """
    Table IV: Explanation Quality on Probe Set P
    Columns: Strategy | Localisation Acc | IoU (thresh=0.5) | Deletion Faithfulness (phi) | ECS
    """
    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    for row in data.get("rows", []):
        strat = row["strategy"]
        loc = f"{row['loc_acc_mean']:.3f} $\\pm$ {row['loc_acc_std']:.3f}"
        iou = f"{row['iou_mean']:.3f} $\\pm$ {row['iou_std']:.3f}"
        phi = f"{row['phi_mean']:.3f} $\\pm$ {row['phi_std']:.3f}"
        ecs = f"{row['ecs_mean']:.3f} $\\pm$ {row['ecs_std']:.3f}"
        rows.append(f"{strat} & {loc} & {iou} & {phi} & {ecs} \\\\")

    latex = (
        "\\begin{table}[t]\n"
        "\\centering\n"
        "\\caption{Explanation consensus and faithfulness metrics on the masked probe set P ($|P|=500$).}\n"
        "\\label{tab:xai_results}\n"
        "\\begin{tabular}{lcccc}\n"
        "\\hline\n"
        "Strategy & Loc. Acc. & IoU ($\\tau=0.5$) & Faithfulness ($\\phi$) & ECS \\\\\n"
        "\\hline\n"
        + "\n".join(rows) + "\n"
        "\\hline\n"
        "\\end{tabular}\n"
        "\\end{table}\n"
    )

    with open(out_path, "w") as f:
        f.write(latex)

    return latex


def generate_table_V(data: dict, out_file: str | Path = "results/tables/table_V.tex") -> str:
    """
    Table V: Robustness across data heterogeneity (alpha in 0.1, 0.5, 1.0, IID) and scale (N=5, 20, 100).
    """
    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    for row in data.get("rows", []):
        n = row["N"]
        alpha = row["alpha"]
        avg = f"{row['fedavg']:.2f}"
        prox = f"{row['fedprox']:.2f}"
        xs = f"{row['xfed_s']:.2f}"
        xq = f"{row['xfed_q']:.2f}"
        ecs = f"{row['ecs']:.3f}"
        rows.append(f"{n} & {alpha} & {avg} & {prox} & {xs} & {xq} & {ecs} \\\\")

    latex = (
        "\\begin{table*}[t]\n"
        "\\centering\n"
        "\\caption{Macro-F1 (\\%) and ECS across client scale N and Dirichlet heterogeneity $\\alpha$.}\n"
        "\\label{tab:heterogeneity}\n"
        "\\begin{tabular}{ccccccc}\n"
        "\\hline\n"
        "Clients $N$ & Skew $\\alpha$ & FedAvg & FedProx & XFedCrop-S & XFedCrop-Q & ECS (Q) \\\\\n"
        "\\hline\n"
        + "\n".join(rows) + "\n"
        "\\hline\n"
        "\\end{tabular}\n"
        "\\end{table*}\n"
    )

    with open(out_path, "w") as f:
        f.write(latex)

    return latex


def generate_table_VI(data: dict, out_file: str | Path = "results/tables/table_VI.tex") -> str:
    """
    Table VI: Ablation Study (7 configurations)
    """
    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    for row in data.get("rows", []):
        cfg = row["config"]
        norm = row["norm"]
        lexp = "Yes" if row["lexp"] else "No"
        agg = row["agg"]
        acc = f"{row['acc_mean']:.2f} $\\pm$ {row['acc_std']:.2f}"
        f1 = f"{row['f1_mean']:.2f} $\\pm$ {row['f1_std']:.2f}"
        iou = f"{row['iou_mean']:.3f} $\\pm$ {row['iou_std']:.3f}"
        ecs = f"{row['ecs_mean']:.3f} $\\pm$ {row['ecs_std']:.3f}"
        rows.append(f"{cfg} & {norm} & {lexp} & {agg} & {acc} & {f1} & {iou} & {ecs} \\\\")

    latex = (
        "\\begin{table*}[t]\n"
        "\\centering\n"
        "\\caption{Ablation of components, normalization layers, and explanation loss ($N=5, \\alpha=0.5$).}\n"
        "\\label{tab:ablation}\n"
        "\\begin{tabular}{lccccccc}\n"
        "\\hline\n"
        "Configuration & Norm & $\\mathcal{L}_{\\text{exp}}$ & Agg. & Accuracy (\\%) & Macro-F1 (\\%) & IoU & ECS \\\\\n"
        "\\hline\n"
        + "\n".join(rows) + "\n"
        "\\hline\n"
        "\\end{tabular}\n"
        "\\end{table*}\n"
    )

    with open(out_path, "w") as f:
        f.write(latex)

    return latex


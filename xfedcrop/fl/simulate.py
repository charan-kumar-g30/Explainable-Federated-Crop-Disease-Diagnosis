"""Federated simulation runner for XFedCrop."""

from __future__ import annotations

import copy
import json
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from torch.utils.data import DataLoader

from xfedcrop.fl.client import ClientTrainer
from xfedcrop.fl.server import FederatedServer
from xfedcrop.models.resnet50_cls import build_resnet50, build_efficientnet_b0
from xfedcrop.xai.metrics import (
    compute_classification_metrics,
    compute_iou,
    compute_localization_accuracy,
    compute_ecs,
)


def run_simulation(
    train_datasets: list,
    test_eval_dataset,
    probe_dataset,
    num_classes: int = 38,
    rounds: int = 50,
    local_epochs: int = 5,
    method: str = "XFedCrop-Q",  # "FedAvg", "FedProx", "XFedCrop-S", "XFedCrop-Q"
    model_type: str = "resnet50",
    norm: str = "bn",
    alpha: float = 0.5,
    mu: float = 0.01,
    lambda_exp: float = 0.1,
    tau: float = 0.5,
    client_sample_ratio: float = 1.0,
    seed: int = 42,
    device: str = "cpu",
    out_dir: str | Path = "results",
    quick_mode: bool = False,
) -> dict:
    """
    Executes a complete federated training simulation run.
    """
    torch.manual_seed(seed)
    np.random.seed(seed)

    out_path = Path(out_dir)
    raw_dir = out_path / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)
    run_id = f"{method}_{model_type}_{norm}_N{len(train_datasets)}_a{alpha}_s{seed}"
    done_file = out_path / "raw" / f"{run_id}_done.json"
    jsonl_file = out_path / "raw" / f"{run_id}.jsonl"

    if done_file.exists():
        with open(done_file) as f:
            return json.load(f)

    # Initialize model
    if model_type == "resnet50":
        global_model = build_resnet50(num_classes=num_classes, pretrained=False, norm=norm).to(device)
    elif model_type == "efficientnet_b0":
        global_model = build_efficientnet_b0(num_classes=num_classes, pretrained=False).to(device)
    else:
        raise ValueError(f"Unknown model_type: {model_type}")

    server = FederatedServer(tau=tau)
    num_clients = len(train_datasets)

    # Method feature flags
    use_fedprox = "prox" in method.lower() or "xfed" in method.lower()
    enable_lexp = "xfed" in method.lower()
    agg_strategy = "Q" if "q" in method.lower() else ("S" if "-s" in method.lower() else "mean")
    eff_mu = mu if use_fedprox else 0.0

    # Initialize client trainers
    client_trainers = [
        ClientTrainer(
            client_id=i,
            dataset=train_datasets[i],
            batch_size=32 if not quick_mode else 16,
            lr=1e-4,
            mu=eff_mu,
            lambda_exp=lambda_exp if enable_lexp else 0.0,
            device=device,
        )
        for i in range(num_clients)
    ]

    # Pre-extract probe images and masks
    probe_loader = DataLoader(probe_dataset, batch_size=len(probe_dataset), shuffle=False)
    probe_batch = next(iter(probe_loader))
    probe_images = probe_batch["image"]
    probe_masks = probe_batch["mask"].squeeze(1).numpy()
    probe_labels = probe_batch["label"].numpy()

    # Evaluation loader
    test_loader = DataLoader(
        test_eval_dataset,
        batch_size=64 if not quick_mode else 16,
        shuffle=False,
    )

    records = []
    round_times = []
    sim_rounds = min(rounds, 2 if quick_mode else rounds)

    # Subsample probe for quick evaluation
    if quick_mode and len(probe_images) > 10:
        probe_images_sub = probe_images[:10]
        probe_masks_sub = probe_masks[:10]
    else:
        probe_images_sub = probe_images
        probe_masks_sub = probe_masks

    for r in range(1, sim_rounds + 1):
        t0 = time.time()

        # Target classes on probe set predicted by current global model
        global_model.eval()
        with torch.no_grad():
            global_logits = global_model(probe_images_sub.to(device))
            probe_preds = global_logits.argmax(dim=-1).cpu()

        # Client sampling
        m = max(1, int(num_clients * client_sample_ratio))
        selected_clients = np.random.choice(num_clients, size=m, replace=False).tolist()

        client_payloads = []
        for cid in selected_clients:
            client_model = copy.deepcopy(global_model)
            payload = client_trainers[cid].run(
                model=client_model,
                global_state_dict=global_model.state_dict(),
                probe_images=probe_images_sub,
                global_target_classes=probe_preds,
                epochs=1 if quick_mode else local_epochs,
                enable_lexp=enable_lexp,
                max_batches=2 if quick_mode else None,
            )
            client_payloads.append(payload)

        # Server aggregation
        weights_list = [p["weights"] for p in client_payloads]
        n_k_list = [p["n_k"] for p in client_payloads]
        phi_k_list = [p["phi_k"] for p in client_payloads]
        maps_7x7_list = [p["probe_maps_7x7"] for p in client_payloads]

        # 1. Model weights
        new_weights = server.aggregate_weights(weights_list, n_k_list)
        global_model.load_state_dict(new_weights)

        # 2. Explanation aggregation
        gammas = server.compute_explanation_weights(agg_strategy, n_k_list, phi_k_list)
        agg_cam_224, client_cams_224 = server.aggregate_probe_maps(maps_7x7_list, gammas)

        round_time = time.time() - t0
        round_times.append(round_time)

        # Evaluate classification metrics on test minus P
        global_model.eval()
        all_preds = []
        all_targets = []
        with torch.no_grad():
            for b_idx, b in enumerate(test_loader):
                if quick_mode and b_idx >= 2:
                    break
                x = b["image"].to(device)
                y = b["label"].numpy()
                preds = global_model(x).argmax(dim=-1).cpu().numpy()
                all_preds.extend(preds.tolist())
                all_targets.extend(y.tolist())

        cls_metrics = compute_classification_metrics(np.array(all_targets), np.array(all_preds))

        # Evaluate explanation metrics on probe set
        loc_acc = compute_localization_accuracy(agg_cam_224, probe_masks_sub)
        iou = compute_iou(agg_cam_224, probe_masks_sub, threshold=0.5)
        ecs = compute_ecs(client_cams_224, agg_cam_224)

        rec = {
            "round": r,
            "method": method,
            "model": model_type,
            "norm": norm,
            "N": num_clients,
            "alpha": alpha,
            "seed": seed,
            "accuracy": cls_metrics["accuracy"],
            "macro_f1": cls_metrics["macro_f1"],
            "loc_acc": loc_acc,
            "iou": iou,
            "ecs": ecs,
            "time_sec": round_time,
            "mean_phi": float(np.mean(phi_k_list)),
        }
        records.append(rec)

        with open(jsonl_file, "a") as f:
            f.write(json.dumps(rec) + "\n")

    summary = {
        "run_id": run_id,
        "method": method,
        "model": model_type,
        "norm": norm,
        "N": num_clients,
        "alpha": alpha,
        "seed": seed,
        "final_accuracy": records[-1]["accuracy"],
        "final_macro_f1": records[-1]["macro_f1"],
        "final_loc_acc": records[-1]["loc_acc"],
        "final_iou": records[-1]["iou"],
        "final_ecs": records[-1]["ecs"],
        "min_per_round": float(np.mean(round_times)) / 60.0,
        "total_time_min": float(np.sum(round_times)) / 60.0,
        "records": records,
    }

    with open(done_file, "w") as f:
        json.dump(summary, f, indent=2)

    return summary

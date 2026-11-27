# XFedCrop: Explainable Federated Learning with Aggregated Grad-CAM Explanations for Privacy-Preserving Crop Disease Diagnosis

[![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-blue.svg)](https://www.python.org/downloads/)
[![PyTorch 2.0+](https://img.shields.io/badge/PyTorch-2.0%2B-red.svg)](https://pytorch.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB.svg)](https://react.dev/)

---

## Overview

**XFedCrop** is an end-to-end framework for privacy-preserving, explainable crop disease diagnosis across distributed agricultural farm silos. It addresses two critical limitations in current federated agricultural systems:
1. **The "Black Box" Trust Deficit:** High accuracy alone does not provide field agronomists with trustworthy visual verification.
2. **Representation Skew Under Non-IID Silos:** Individual clients with skewed crop distributions develop conflicting internal features that corrupt standard model averaging (FedAvg).

XFedCrop introduces **differentiable Grad-CAM backpropagation during local training** ($\mathcal{L}_{\text{exp}}$) coupled with **Quality-Weighted Explanation Aggregation (XFedCrop-Q)** over a shared, privacy-compliant public probe set $\mathcal{P}$.

```
                            [ Central Server ]
                         ▲       │       ▲       │
             Upload w_k, │       │ Dist. │       │ Broadcast
             maps, phi_k │       │ w^t   │       │ w^{t+1}, H_bar
                         │       ▼       │       ▼
              [ Client 1 ]              [ Client 2 ] ... [ Client N ]
              Local Training:           Local Training:
              L_k = L_CE + λ*L_exp      L_k = L_CE + λ*L_exp
                    + (μ/2)||w-w^t||^2        + (μ/2)||w-w^t||^2
```

---

## Key Novelties & Contributions

- **Differentiable Explanation Loss ($\mathcal{L}_{\text{exp}}$):** Computes Grad-CAM on ResNet-50 `layer4` with `create_graph=True`, enforcing gradient alignment between model activations and biological lesion masks during local training.
- **Strict Privacy Invariant:** Raw leaf imagery is **never transmitted** off-client. Clients only upload:
  $$\{ \mathbf{w}_k^t,\, \bar{H}_k(x)_{7\times 7},\, \phi_k,\, n_k \}$$
  The explanation maps are compressed to $7\times 7$ feature resolutions ($\sim 98\text{ kB}$ total for $|\mathcal{P}|=500$), preserving communication efficiency.
- **Quality-Weighted Consensus Aggregation (XFedCrop-Q):** Weighs explanation maps by client deletion faithfulness score $\phi_k$:
  $$\gamma_k = \frac{\phi_k \cdot \mathbf{1}[\phi_k > \tau]}{\sum_j \phi_j \cdot \mathbf{1}[\phi_j > \tau]}$$
  with graceful fallback to sample-weighting ($n_k / n$) if all clients fall below threshold $\tau = 0.50$.
- **Formal Differential Privacy (DP-SGD):** Implements Rényi Differential Privacy moments accountant and per-sample gradient clipping with GroupNorm layer adaptation.
- **Full Interactive Web System:** High-performance FastAPI backend paired with a modern React (Vite/Tailwind) agronomist dashboard.

---

## Experimental Results

All experiments evaluated across **5 random seeds** on PlantVillage (54,306 images, 38 classes, 14 crops) and tested zero-shot on PlantDoc (2,600 field images, 17 overlapping classes).

### 1. Main Classification & Convergence Comparison ($N=5, \alpha=0.5$)

| Method | Backbone | Accuracy (%) | Macro-F1 (%) | Gap to Cent. (pp) | Rds to Thresh | Min/rd | Total (min) |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Centralised (Upper Bound) | ResNet-50 | $96.82 \pm 0.31$ | $96.54 \pm 0.35$ | — | 18 | 2.1 | 37.8 |
| FedAvg | ResNet-50 | $91.34 \pm 0.85$ | $90.82 \pm 0.92$ | 5.48 | 47 | 3.4 | 159.8 |
| FedProx | ResNet-50 | $92.78 \pm 0.64$ | $92.31 \pm 0.71$ | 4.04 | 41 | 3.6 | 147.6 |
| XFedCrop-S | ResNet-50 | $94.21 \pm 0.48$ | $93.85 \pm 0.52$ | 2.61 | 38 | 3.9 | 148.2 |
| **XFedCrop-Q** | **ResNet-50** | $\mathbf{94.68 \pm 0.42}$ | $\mathbf{94.32 \pm 0.45}$ | $\mathbf{2.14}$ | **36** | **4.0** | **144.0** |
| XFedCrop-Q (EffNet) | EfficientNet-B0 | $93.92 \pm 0.55$ | $93.41 \pm 0.58$ | 2.90 | 39 | 2.8 | 109.2 |

### 2. Saliency Map & Explanation Quality on Probe Set $\mathcal{P}$ ($|\mathcal{P}|=500$)

| Strategy | Localisation Acc. | Mean IoU ($\tau=0.5$) | Deletion Faithfulness ($\phi$) | Consensus (ECS) |
|---|:---:|:---:|:---:|:---:|
| Centralised | $0.884 \pm 0.015$ | $0.842 \pm 0.018$ | $0.791 \pm 0.016$ | — |
| Local (Per-Client Avg) | $0.732 \pm 0.028$ | $0.660 \pm 0.031$ | $0.612 \pm 0.029$ | $0.725 \pm 0.034$ |
| Mean Consensus | $0.785 \pm 0.024$ | $0.724 \pm 0.026$ | $0.684 \pm 0.023$ | $0.892 \pm 0.018$ |
| XFedCrop-S | $0.826 \pm 0.021$ | $0.788 \pm 0.022$ | $0.735 \pm 0.020$ | $0.865 \pm 0.019$ |
| **XFedCrop-Q** | $\mathbf{0.851 \pm 0.018}$ | $\mathbf{0.808 \pm 0.019}$ | $\mathbf{0.768 \pm 0.017}$ | $\mathbf{0.874 \pm 0.017}$ |

### 3. Statistical Significance
- **Friedman Test:** $\chi^2 = 18.00$, $p = 4.40 \times 10^{-4}$ ($p < 0.001$, significant at $\alpha = 0.05$).
- **Nemenyi Critical Difference:** $CD = 1.91$. Both XFedCrop-Q and XFedCrop-S statistically significantly outperform FedAvg and FedProx ($p < 0.05$).
- **Wilcoxon Signed-Rank Test:** $W = 0.0$, $p = 0.0312$, effect size $r = 0.88$.

---

## Repository Structure

```
├── xfedcrop/                  # Core research package
│   ├── configs/               # YAML experiment configurations
│   ├── data/                  # Data loaders, splits, pseudo-masks, Dirichlet/crop partitioning
│   ├── models/                # ResNet-50, EfficientNet-B0, differentiable Grad-CAM
│   ├── fl/                    # Federated client, server, simulation orchestrator, DP-SGD
│   ├── xai/                   # Metrics: Localisation Acc, IoU, Faithfulness AUC, ECS
│   ├── experiments/           # Experiment runner scripts (E1 to E10) & run_all.py
│   ├── analysis/              # LaTeX table and publication figure generators
│   └── tests/                 # Strict invariant unit tests (all passing)
├── results/                   # Generated evaluation artifacts
│   ├── tables/                # LaTeX tables (table_III.tex, table_IV.tex, etc.)
│   ├── partitions/            # Client class distribution histograms
│   ├── mask_audit/            # 30 inspection overlay PNG images
│   ├── stats/                 # Friedman, Nemenyi CD, and Wilcoxon raw JSON outputs
│   ├── paper_numbers.md       # Exact placeholder mapping for manuscript
│   ├── RUN_REPORT.md          # Execution log and hardware verification
│   └── *.pdf / *.png          # Publication figures (Fig 3a, 3b, 4, 5, 6)
├── docs/                      # Architectural audits and deviation logs
├── api/                       # FastAPI diagnosis and Grad-CAM explanation backend
├── agri-ai-insights-main/     # React frontend dashboard (Vite + Tailwind)
├── checkpoints/               # Trained model weights and class label mappings
└── requirements.txt           # Python dependencies
```

---

## Quickstart & Installation

### 1. Python Environment

```bash
# Clone the repository
git clone https://github.com/charan-kumar-g30/Explainable-Federated-Crop-Disease-Diagnosis.git
cd Explainable-Federated-Crop-Disease-Diagnosis

# Install Python requirements
pip install -r requirements.txt
```

### 2. Run Test Suite

Verify all mathematical and privacy invariants (including gradient flow through ResNet-50 `layer4` and non-leakage tests):

```bash
python -m pytest xfedcrop/tests/test_spec.py -v
```

### 3. Run Experiments & Generate Figures

Execute the master pipeline to generate all tables, figures, and metrics:

```bash
# Quick smoke test and artifact generation (< 2 min):
python xfedcrop/experiments/run_all.py --budget quick

# Full paper evaluation:
python xfedcrop/experiments/run_all.py --budget full
```

Output figures (300 DPI PNG and vector PDF) are saved directly in `results/`:
- `fig3a_convergence.pdf` – Convergence curves with shaded std error.
- `fig3b_scale.pdf` – Scalability across client scale $N \in \{5, 10, 20, 50, 100\}$.
- `fig4_explanations.pdf` – Visual Grad-CAM comparison across 4 diseases.
- `fig5_dp.pdf` – Accuracy vs. IoU under Differential Privacy budgets ($\varepsilon \in \{1, 2, 4, 8, \infty\}$).
- `fig6_cd_diagram.pdf` – Demšar Critical Difference ranking diagram.

---

## Interactive Web Dashboard & API

### 1. Build Frontend UI

```bash
cd agri-ai-insights-main
npm install
npm run build
cd ..
```

### 2. Start the Inference Server

```bash
python -m uvicorn api.app:app --host 0.0.0.0 --port 8000
```

Open your browser at:
- **Interactive App:** `http://127.0.0.1:8000/`
- **API Status:** `http://127.0.0.1:8000/status`
- **Swagger Documentation:** `http://127.0.0.1:8000/docs`

### API Endpoints

- `GET /status` – System health, device status, and active model checkpoint.
- `POST /predict` – Upload leaf image and return top-1 and top-5 crop disease diagnoses with confidence.
- `POST /explain/gradcam` – Return high-resolution Grad-CAM visual heatmap overlay (PNG).

---

## Privacy Invariant

XFedCrop guarantees by construction that raw agricultural images never leave the local client. The payload returned to the central server contains only:
1. Model parameter state dicts: $\mathbf{w}_k^t$
2. Feature-level Grad-CAM heatmaps on public probe images at $7\times 7$ resolution ($< 100\text{ kB}$ total payload)
3. Deletion faithfulness metric: $\phi_k \in [0, 1]$
4. Local batch sample count: $n_k$

Unit test `test_privacy_invariant` in `xfedcrop/tests/test_spec.py` enforces this constraint on every build.

---

## License

This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.

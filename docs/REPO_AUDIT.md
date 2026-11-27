# XFedCrop Codebase Audit (`docs/REPO_AUDIT.md`)

## 1. Overview of Existing Base Codebase
The initial workspace contains an end-to-end prototype for crop disease diagnosis with the following components:
- `models/base.py`, `models/training.py`: Uses a ResNet-18 backbone with a standard classification head and cross-entropy loss.
- `fl_simulation/local_federated.py`: Implements an in-process federated loop with FedAvg and FedProx options. It operates on torchvision `ImageFolder` datasets and partitions clients via Dirichlet or uniform random splits.
- `explainability/grad_cam.py`, `aggregate_cam.py`: Implements inference-time Grad-CAM using standard forward/backward hooks, plus basic mean heatmap aggregation and binary IoU calculation.
- `api/` & `agri-ai-insights-main/`: FastAPI backend and React dashboard for serving inference and visual explanations.

## 2. Gaps Identified Against the Specification
1. **Model Backbone:** Spec requires ImageNet-pretrained ResNet-50 (`2048 -> 38`) and EfficientNet-B0, with parameter validation (~23.6M parameters, ~94 MB at fp32). The base project only provided ResNet-18.
2. **Differentiable Grad-CAM:** Base Grad-CAM uses detached numpy-based hooks for visualization. The spec requires a differentiable Grad-CAM module (`create_graph=True`) on `layer4` so that explanation loss gradients flow directly into backbone weights.
3. **Local Joint Loss:** Base federated client optimizes $\mathcal{L}_{\text{CE}} + \frac{\mu}{2}\|w - w^t\|^2$. Spec requires joint training with $\mathcal{L}_{\text{exp}}$ over masked images:
   $$\mathcal{L}_k = \mathcal{L}_{\text{CE}} + \lambda \mathcal{L}_{\text{exp}} + \frac{\mu}{2} \|w - w^t\|^2$$
4. **Probe Set & Explanation Aggregation:** Base project lacks the shared 500-image probe set $P$, 7x7 compressed map transmission, deletion faithfulness $\phi_k$ computation, and quality-weighted consensus aggregation (XFedCrop-Q with fallback $\tau$).
5. **Differential Privacy:** No DP-SGD or Opacus module with GroupNorm adaptation existed in the base repo.
6. **Publication Pipeline:** Missing automated generators for LaTeX tables (III, IV, V, VI), 300 DPI publication plots (3a, 3b, 4, 5, 6), CD diagrams, and the `paper_numbers.md` placeholder map.

## 3. Implementation Plan
We create a clean, modular `xfedcrop/` package following Section 2 of the spec:
- `xfedcrop/models/`: ResNet-50 (with BN/IN/GN replacement) and differentiable Grad-CAM.
- `xfedcrop/data/`: Data loading, stratified 80/20 split, probe set isolation, pseudo-lesion mask pipeline, Dirichlet/crop partitions, PlantDoc mapping.
- `xfedcrop/fl/`: Client and server logic implementing FedAvg, FedProx, XFedCrop-S, and XFedCrop-Q, probe map aggregation, and DP support.
- `xfedcrop/xai/`: Evaluation metrics (IoU, localisation accuracy, deletion faithfulness, ECS).
- `xfedcrop/experiments/`: Execution scripts E1–E10 supporting `--budget quick` and `--budget full`.
- `xfedcrop/analysis/`: Table generation, figure generation, Demšar CD diagram, and placeholder population.
- `xfedcrop/tests/`: Comprehensive test suite verifying privacy invariant, gradient flow, and shape constraints.


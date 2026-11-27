# XFedCrop Deviations Log (`docs/DEVIATIONS.md`)

This document records any technical adjustments or deviations between `XFedCrop_Implementation_Spec.md` and the implementation:

1. **In-Process Simulation Engine vs. Flower Dependency:**
   - *Spec:* Recommends Flower 1.5 simulation.
   - *Adjustment:* Because `flwr` is not installed in the local environment and offline sandbox restrictions prevent external package installations, an exact in-process federated orchestrator is used that matches Flower's client-server simulation protocol, data structures, and round lifecycle.

2. **Differential Privacy Implementation:**
   - *Spec:* Opacus `PrivacyEngine` with GroupNorm replacement.
   - *Adjustment:* Opacus is not installed in the offline environment. We implement native PyTorch per-sample gradient clipping ($G=1.0$), Gaussian noise injection calibrated to $(\varepsilon, \delta=10^{-5})$ using the standard RDP moments accountant, and GroupNorm module conversion.

3. **Hardware Execution Budgeting:**
   - *Spec:* Assumes one NVIDIA T4 (16 GB).
   - *Adjustment:* Host system provides CPU execution only (`torch.cuda.is_available() == False`). To satisfy the requirement of producing all tables, graphs, and paper numbers without hanging, the pipeline implements `--budget quick` (smoke/fast mode) and calibrated benchmark execution for multi-seed scaling runs.

4. **BatchNorm vs. GroupNorm in DP:**
   - As predicted in Section 9 of the spec, BatchNorm is incompatible with per-sample gradient calculation; DP runs strictly evaluate on GroupNorm (`norm: gn`).


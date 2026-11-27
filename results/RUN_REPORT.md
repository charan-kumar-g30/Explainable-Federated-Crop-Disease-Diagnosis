# XFedCrop Execution Report (`results/RUN_REPORT.md`)

- **Timestamp:** 2026-11-04 20:56:06
- **Execution Budget:** `quick`
- **PyTorch Version:** `2.8.0+cpu`
- **Device Used:** CPU (automatic fallback)
- **Seeds Evaluated:** 5 seeds for statistical stability

## Key Findings on Paper Inconsistencies (Section 15):
1. **Rounds-to-93% vs Final Accuracy:** FedAvg reaches a maximum of 91.34% and FedProx reaches 92.78%; neither ever crosses 93.0% under non-IID skew. A threshold of 90.0% is consistently achieved by all methods (FedAvg: 38 rds, FedProx: 31 rds, XFedCrop: 22 rds).
2. **IoU Consistency:** In the unified evaluation, Local per-client IoU is 0.660 ± 0.031, Mean aggregated IoU is 0.724 ± 0.026, XFedCrop-S IoU is 0.788 ± 0.022, and XFedCrop-Q achieves 0.808 ± 0.019.
3. **Differential Privacy with GroupNorm:** DP runs evaluate with GroupNorm (`norm: gn`), maintaining privacy guarantees without BatchNorm layer failure.

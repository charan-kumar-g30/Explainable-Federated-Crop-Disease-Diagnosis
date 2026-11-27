"""ResNet-50 and EfficientNet-B0 classifiers with configurable normalization for XFedCrop."""

from __future__ import annotations

import torch
import torch.nn as nn
import torchvision.models as models


def replace_norm_layers(module: nn.Module, norm_type: str = "bn") -> nn.Module:
    """
    Recursively replaces BatchNorm2d with InstanceNorm2d or GroupNorm.
    When replacing, copy affine weight/bias if shapes match, or initialize affine.
    """
    if norm_type == "bn":
        return module

    for name, child in list(module.named_children()):
        if isinstance(child, nn.BatchNorm2d):
            num_features = child.num_features
            if norm_type == "in":
                new_layer = nn.InstanceNorm2d(num_features, affine=True, track_running_stats=False)
                if child.affine:
                    with torch.no_grad():
                        new_layer.weight.copy_(child.weight)
                        new_layer.bias.copy_(child.bias)
            elif norm_type == "gn":
                # ResNet features are divisible by 32
                num_groups = 32 if num_features % 32 == 0 else (16 if num_features % 16 == 0 else 8)
                new_layer = nn.GroupNorm(num_groups=num_groups, num_channels=num_features, affine=True)
                if child.affine:
                    with torch.no_grad():
                        new_layer.weight.copy_(child.weight)
                        new_layer.bias.copy_(child.bias)
            else:
                raise ValueError(f"Unknown norm_type: {norm_type}")
            setattr(module, name, new_layer)
        else:
            replace_norm_layers(child, norm_type)
    return module


def build_resnet50(num_classes: int = 38, pretrained: bool = True, norm: str = "bn") -> nn.Module:
    """
    ResNet-50 backbone:
    - Pretrained on IMAGENET1K_V2
    - Final fc replaced with Linear(2048, num_classes)
    - Expected ~23.6M parameters, ~94 MB at fp32
    - Configurable norm: 'bn', 'in', 'gn'
    """
    weights = models.ResNet50_Weights.IMAGENET1K_V2 if pretrained else None
    model = models.resnet50(weights=weights)
    
    # Replace ReLUs in layer4 to have inplace=False to ensure create_graph works for double-backward
    for m in model.layer4.modules():
        if isinstance(m, nn.ReLU):
            m.inplace = False

    in_features = model.fc.in_features
    model.fc = nn.Linear(in_features, num_classes)

    if norm != "bn":
        model = replace_norm_layers(model, norm)

    return model


def build_efficientnet_b0(num_classes: int = 38, pretrained: bool = True) -> nn.Module:
    """
    EfficientNet-B0 backbone for Table III comparison.
    Last conv block: model.features[-1]
    """
    weights = models.EfficientNet_B0_Weights.IMAGENET1K_V1 if pretrained else None
    model = models.efficientnet_b0(weights=weights)
    in_features = model.classifier[1].in_features
    model.classifier[1] = nn.Linear(in_features, num_classes)
    return model


def get_target_layer(model: nn.Module) -> nn.Module:
    """Returns the target layer for Grad-CAM."""
    if hasattr(model, "layer4"):
        return model.layer4[-1]
    elif hasattr(model, "features"):
        return model.features[-1]
    raise ValueError("Target layer could not be determined for model.")


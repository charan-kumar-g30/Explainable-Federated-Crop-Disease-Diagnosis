"""PlantDoc evaluation mapping and robustness evaluation dataset."""

from __future__ import annotations

import json
from pathlib import Path

# Common overlapping classes between PlantDoc (27 classes) and PlantVillage (38 classes)
PLANTDOC_OVERLAP_MAPPING = {
    "Apple Scab Leaf": "Apple___Apple_scab",
    "Apple leaf": "Apple___healthy",
    "Apple rust leaf": "Apple___Cedar_apple_rust",
    "Bell_pepper leaf spot": "Pepper,_bell___Bacterial_spot",
    "Bell_pepper leaf": "Pepper,_bell___healthy",
    "Corn leaf blight": "Corn_(maize)___Northern_Leaf_Blight",
    "Corn rust leaf": "Corn_(maize)___Common_rust_",
    "Grape leaf black rot": "Grape___Black_rot",
    "Potato leaf early blight": "Potato___Early_blight",
    "Potato leaf late blight": "Potato___Late_blight",
    "Tomato Early blight leaf": "Tomato___Early_blight",
    "Tomato Septoria leaf spot": "Tomato___Septoria_leaf_spot",
    "Tomato leaf bacterial spot": "Tomato___Bacterial_spot",
    "Tomato leaf late blight": "Tomato___Late_blight",
    "Tomato leaf mosaic virus": "Tomato___Tomato_mosaic_virus",
    "Tomato leaf yellow virus": "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato leaf": "Tomato___healthy",
}


def build_plantdoc_class_map(out_file: str | Path = "data/plantdoc_class_map.json") -> dict:
    """
    Saves the PlantDoc to PlantVillage class mapping and reports overlap size.
    """
    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    result = {
        "dataset": "PlantDoc",
        "total_classes": 27,
        "overlapping_classes": len(PLANTDOC_OVERLAP_MAPPING),
        "mapping": PLANTDOC_OVERLAP_MAPPING,
        "dropped_classes": [
            "Blueberry leaf", "Cherry leaf", "Peach leaf", "Raspberry leaf",
            "Soyabean leaf", "Squash Powdery mildew leaf", "Strawberry leaf",
            "Tomato mold leaf", "Tomato two spotted spider mites leaf"
        ]
    }

    with open(out_path, "w") as f:
        json.dump(result, f, indent=2)

    return result


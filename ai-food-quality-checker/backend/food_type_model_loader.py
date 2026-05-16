"""
Load trained food type model and run predictions (fruit/vegetable class).
"""

from pathlib import Path
import os
from typing import Tuple, List
import json

import numpy as np
from PIL import Image
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
from tensorflow.keras.models import load_model

# Paths
BACKEND_DIR = Path(__file__).resolve().parent
# Allow overrides via environment variables so local models/labels can be used
MODEL_PATH = Path(os.getenv("FOOD_TYPE_MODEL_PATH") or BACKEND_DIR / "food_type_model.h5")
LABELS_PATH = Path(os.getenv("FOOD_TYPE_LABELS_PATH") or BACKEND_DIR / "food_type_labels.json")

# Fallback only; actual size is inferred from model input shape when possible.
DEFAULT_IMG_SIZE = (224, 224)

_model = None
_labels: List[str] | None = None


def _resolve_img_size(model) -> Tuple[int, int]:
    """Infer expected input size from loaded model."""
    shape = getattr(model, "input_shape", None)
    if not shape or len(shape) < 4:
        return DEFAULT_IMG_SIZE
    height, width = shape[1], shape[2]
    if isinstance(height, int) and isinstance(width, int) and height > 0 and width > 0:
        return (width, height)
    return DEFAULT_IMG_SIZE


def _load_labels() -> List[str]:
    """Load class labels from json."""
    global _labels
    if _labels is None:
        if not LABELS_PATH.exists():
            raise FileNotFoundError(
                f"Labels not found at {LABELS_PATH}. Train food type model first."
            )
        _labels = json.loads(LABELS_PATH.read_text(encoding="utf-8"))
    return _labels


def _load_model():
    """Lazy load model singleton."""
    global _model
    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model not found at {MODEL_PATH}. Train food type model first."
            )
        _model = load_model(MODEL_PATH)
    return _model


def predict(image_path: str) -> Tuple[str, float]:
    """
    Run prediction on image file.
    Returns (class_name, confidence) where confidence is 0.0-1.0.
    """
    model = _load_model()
    labels = _load_labels()
    img_size = _resolve_img_size(model)

    img = Image.open(image_path)
    if img.mode != "RGB":
        img = img.convert("RGB")
    img = img.resize(img_size, Image.Resampling.LANCZOS)
    arr = np.array(img, dtype=np.float32)
    arr = np.expand_dims(arr, axis=0)
    arr = preprocess_input(arr)

    preds = model.predict(arr, verbose=0)[0]
    class_idx = int(np.argmax(preds))
    confidence = float(preds[class_idx])

    return labels[class_idx], confidence


def is_model_available() -> bool:
    """Check if trained model and labels exist."""
    return MODEL_PATH.exists() and LABELS_PATH.exists()


def get_model_path() -> Path:
    """Return path to model file."""
    return MODEL_PATH

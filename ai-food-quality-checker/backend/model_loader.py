"""
Load trained food quality model and run predictions.
"""

from pathlib import Path
import os
from typing import Tuple, Optional

import numpy as np
from PIL import Image
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
from tensorflow.keras.models import load_model

# Paths
BACKEND_DIR = Path(__file__).resolve().parent
# Allow overriding the model file location with an environment variable
MODEL_PATH = Path(os.getenv("FOOD_MODEL_PATH") or BACKEND_DIR / "food_model.h5")

# Must match train_model.py
CLASSES = ["fresh", "spoiled"]
IMG_SIZE = (224, 224)

_model = None


def _resolve_img_size(model) -> Tuple[int, int]:
    """Infer expected input size from loaded model."""
    shape = getattr(model, "input_shape", None)
    if not shape or len(shape) < 4:
        return IMG_SIZE
    height, width = shape[1], shape[2]
    if isinstance(height, int) and isinstance(width, int) and height > 0 and width > 0:
        return (width, height)
    return IMG_SIZE


def _prepare_array(img: Image.Image, size: Tuple[int, int]) -> np.ndarray:
    """Resize and normalize image into model-ready tensor."""
    arr = np.array(img.resize(size, Image.Resampling.LANCZOS), dtype=np.float32)
    arr = preprocess_input(arr)
    return np.expand_dims(arr, axis=0)


def _load_model():
    """Lazy load model singleton."""
    global _model
    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model not found at {MODEL_PATH}. Run train_model.py first."
            )
        _model = load_model(MODEL_PATH)
    return _model


def predict(image_path: str) -> Tuple[str, float]:
    """
    Run prediction on image file.
    Returns (class_name, confidence) where confidence is 0.0-1.0.
    """
    model = _load_model()
    size = _resolve_img_size(model)

    img = Image.open(image_path)
    if img.mode != "RGB":
        img = img.convert("RGB")

    # Simple test-time augmentation improves robustness on noisy inputs.
    variants = [
        _prepare_array(img, size),
        _prepare_array(img.transpose(Image.FLIP_LEFT_RIGHT), size),
    ]
    preds = np.mean([model.predict(v, verbose=0)[0] for v in variants], axis=0)
    class_idx = int(np.argmax(preds))
    confidence = float(preds[class_idx])

    return CLASSES[class_idx], confidence


def is_model_available() -> bool:
    """Check if trained model exists."""
    return MODEL_PATH.exists()


def get_model_path() -> Path:
    """Return path to model file."""
    return MODEL_PATH

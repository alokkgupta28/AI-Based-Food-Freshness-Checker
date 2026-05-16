"""Image processing utilities for food quality prediction."""

import os
import uuid
from pathlib import Path
from typing import List, Tuple

from PIL import Image
import io


UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def ensure_upload_dir() -> Path:
    """Ensure upload directory exists."""
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    return UPLOAD_DIR


def validate_image(file_content: bytes, filename: str) -> Tuple[bool, str]:
    """
    Validate uploaded image.
    Returns (is_valid, error_message).
    """
    if len(file_content) > MAX_FILE_SIZE:
        return False, f"File size exceeds {MAX_FILE_SIZE // (1024*1024)} MB limit"

    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        return False, f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"

    try:
        img = Image.open(io.BytesIO(file_content))
        img.verify()
        return True, ""
    except Exception as e:
        return False, f"Invalid image file: {str(e)}"


def save_uploaded_image(file_content: bytes, filename: str) -> str:
    """
    Save uploaded image to disk and return the stored path.
    """
    ensure_upload_dir()
    ext = Path(filename).suffix.lower() or ".jpg"
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = UPLOAD_DIR / unique_name

    with open(file_path, "wb") as f:
        f.write(file_content)

    return str(file_path)


def run_placeholder_prediction(image_path: str) -> Tuple[str, float]:
    """
    Placeholder prediction when model is not available.
    Returns (class_name, confidence) where confidence is 0.0-1.0.
    """
    return "semi_fresh", 0.75


def run_model_prediction(image_path: str) -> Tuple[str, float]:
    """
    Run prediction using trained food_model.h5.
    Returns (class_name, confidence) where confidence is 0.0-1.0.
    Falls back to placeholder if model not available.
    """
    try:
        from model_loader import predict as model_predict, is_model_available
        if is_model_available():
            return model_predict(image_path)
    except Exception:
        pass
    return run_placeholder_prediction(image_path)


def run_food_type_prediction(image_path: str) -> Tuple[str, float]:
    """
    Food name: custom food_type model first, then ImageNet fallback.
    """
    label, conf, _ = run_food_name_with_candidates(image_path)
    return label, conf


def run_food_name_with_candidates(
    image_path: str,
) -> Tuple[str, float, List[Tuple[str, float]]]:
    """
    Returns (top_label, top_confidence, [(label, conf), ...] up to 5).
    """
    try:
        from food_type_model_loader import predict as type_predict, is_model_available

        if is_model_available():
            lab, conf = type_predict(image_path)
            if conf < 0.70:
                return "Not Recognized", conf, [(lab, conf)]
            return lab, conf, [(lab, conf)]
    except Exception:
        pass
    try:
        from pretrained_food_name import predict_food_name_topk

        lab, conf, cands = predict_food_name_topk(image_path, k=5)
        if conf < 0.65:
            return "Not Recognized", conf, cands
        return lab, conf, cands
    except Exception:
        pass
    return "unknown", 0.0, [("unknown", 0.0)]

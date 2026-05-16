"""Train the food quality model from a local dataset folder.

Supported dataset layouts:
- <dataset>/fresh and <dataset>/spoiled
- <dataset>/train/fresh and <dataset>/validation/fresh
- <dataset>/freshness_organized/train/fresh and <dataset>/freshness_organized/validation/fresh

The script prefers a local dataset on disk and saves food_model.h5 next to the
backend code so model_loader.py can use it immediately.
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path

import tensorflow as tf
from tensorflow.keras import layers, models


BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent
MODEL_PATH = BACKEND_DIR / "food_model.h5"
DEFAULT_IMAGE_SIZE = (224, 224)
CLASS_NAMES = ["fresh", "spoiled"]


def _candidate_dataset_roots() -> list[Path]:
    """Return local dataset locations to try in order."""
    env_dir = os.getenv("DATASET_DIR") or os.getenv("TRAIN_DATASET_DIR")
    candidates = []
    if env_dir:
        candidates.append(Path(env_dir).expanduser())
    candidates.extend(
        [
            PROJECT_DIR / "dataset" / "freshness_organized",
            PROJECT_DIR / "dataset" / "freshness_organized" / "train",
            PROJECT_DIR / "dataset",
            BACKEND_DIR / "dataset",
        ]
    )
    return candidates


def _has_class_dirs(path: Path) -> bool:
    return path.is_dir() and all((path / class_name).is_dir() for class_name in CLASS_NAMES)


def _find_dataset_root() -> tuple[Path, bool, bool]:
    """Find the local dataset root.

    Returns:
        (path, has_split_dirs, use_direct_split)
    """
    for root in _candidate_dataset_roots():
        if not root.exists():
            continue

        train_dir = root / "train"
        validation_dir = root / "validation"
        if _has_class_dirs(train_dir) and _has_class_dirs(validation_dir):
            return root, True, False

        if _has_class_dirs(root):
            return root, False, True

    raise FileNotFoundError(
        "Could not find a local dataset. Set DATASET_DIR to a folder containing "
        "fresh and spoiled class subfolders."
    )


def _build_model(input_shape: tuple[int, int, int]) -> tf.keras.Model:
    """Create the CNN using MobileNetV2 pretrained model."""
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=input_shape,
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False

    model = models.Sequential(
        [
            layers.Input(shape=input_shape),
            layers.Lambda(tf.keras.applications.mobilenet_v2.preprocess_input),
            base_model,
            layers.GlobalAveragePooling2D(),
            layers.Dropout(0.5),
            layers.Dense(len(CLASS_NAMES), activation="softmax"),
        ]
    )
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def _load_datasets(dataset_root: Path, batch_size: int):
    """Load training and validation datasets from local storage."""
    train_dir = dataset_root / "train"
    validation_dir = dataset_root / "validation"

    if _has_class_dirs(train_dir) and _has_class_dirs(validation_dir):
        train_ds = tf.keras.utils.image_dataset_from_directory(
            train_dir,
            class_names=CLASS_NAMES,
            image_size=DEFAULT_IMAGE_SIZE,
            batch_size=batch_size,
            shuffle=True,
        )
        validation_ds = tf.keras.utils.image_dataset_from_directory(
            validation_dir,
            class_names=CLASS_NAMES,
            image_size=DEFAULT_IMAGE_SIZE,
            batch_size=batch_size,
            shuffle=False,
        )
        return train_ds, validation_ds

    if _has_class_dirs(dataset_root):
        train_ds = tf.keras.utils.image_dataset_from_directory(
            dataset_root,
            class_names=CLASS_NAMES,
            image_size=DEFAULT_IMAGE_SIZE,
            batch_size=batch_size,
            validation_split=0.2,
            subset="training",
            seed=42,
            shuffle=True,
        )
        validation_ds = tf.keras.utils.image_dataset_from_directory(
            dataset_root,
            class_names=CLASS_NAMES,
            image_size=DEFAULT_IMAGE_SIZE,
            batch_size=batch_size,
            validation_split=0.2,
            subset="validation",
            seed=42,
            shuffle=False,
        )
        return train_ds, validation_ds

    raise FileNotFoundError(
        f"Dataset folder {dataset_root} does not contain the expected class directories."
    )


def _maybe_make_placeholder_model() -> None:
    """Create a minimal model file when no dataset is available."""
    model = _build_model((*DEFAULT_IMAGE_SIZE, 3))
    model.save(MODEL_PATH)


def main() -> None:
    parser = argparse.ArgumentParser(description="Train food quality model locally")
    parser.add_argument(
        "--batch-size",
        type=int,
        default=32,
        help="Training batch size",
    )
    parser.add_argument(
        "--epochs",
        type=int,
        default=15,
        help="Number of training epochs",
    )
    parser.add_argument(
        "--placeholder",
        action="store_true",
        help="Create an untrained model file instead of training from data",
    )
    args = parser.parse_args()

    if args.placeholder:
        _maybe_make_placeholder_model()
        print(f"Saved placeholder model to {MODEL_PATH}")
        return

    dataset_root, _, _ = _find_dataset_root()
    train_ds, validation_ds = _load_datasets(dataset_root, args.batch_size)

    train_ds = train_ds.prefetch(buffer_size=tf.data.AUTOTUNE)
    validation_ds = validation_ds.prefetch(buffer_size=tf.data.AUTOTUNE)

    model = _build_model((*DEFAULT_IMAGE_SIZE, 3))

    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor="val_accuracy",
            patience=4,
            restore_best_weights=True,
        ),
        tf.keras.callbacks.ModelCheckpoint(
            MODEL_PATH,
            monitor="val_accuracy",
            save_best_only=True,
        ),
    ]

    model.fit(
        train_ds,
        validation_data=validation_ds,
        epochs=args.epochs,
        callbacks=callbacks,
    )

    if not MODEL_PATH.exists():
        model.save(MODEL_PATH)

    print(f"Trained model saved to {MODEL_PATH}")
    print(f"Dataset used: {dataset_root}")


if __name__ == "__main__":
    main()
"""Prediction routes: predict, user history, user stats."""

from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from bson import ObjectId

from database import users_collection, scans_collection
from model import FoodCandidate, ScanResponse, UserStats, PredictionResult
from auth import get_current_user
from utils.image_utils import (
    validate_image,
    save_uploaded_image,
    run_model_prediction,
    run_food_name_with_candidates,
)

router = APIRouter(tags=["predict"])


def scan_to_response(scan: dict) -> ScanResponse:
    """Convert scan document to response model."""
    return ScanResponse(
        id=str(scan["_id"]),
        user_id=str(scan["user_id"]),
        image_path=scan["image_path"],
        prediction=scan["prediction"],
        confidence=scan["confidence"],
        created_at=scan["created_at"],
    )


@router.post("/predict", response_model=PredictionResult)
async def predict(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    """Upload image and get food quality prediction."""
    content = await file.read()
    is_valid, error_msg = validate_image(content, file.filename or "image.jpg")
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_msg,
        )

    image_path = save_uploaded_image(content, file.filename or "image.jpg")
    
    food_label, food_confidence, food_rows = run_food_name_with_candidates(image_path)
    
    if food_label == "Not Recognized":
        label, confidence = "unknown", 0.0
    else:
        label, confidence = run_model_prediction(image_path)
        
    confidence_percent = round(confidence * 100, 2)

    food_confidence_percent = round(food_confidence * 100, 2)
    food_candidates = [
        FoodCandidate(
            label=l,
            confidence=c,
            confidence_percent=round(c * 100, 2),
        )
        for l, c in food_rows
    ]

    scan_doc = {
        "user_id": ObjectId(current_user["user_id"]),
        "image_path": image_path,
        "prediction": label,
        "confidence": confidence,
        "created_at": datetime.utcnow(),
    }
    
    # Try to save to database, but don't fail if MongoDB is unavailable
    try:
        scans_collection.insert_one(scan_doc)
    except Exception as e:
        print(f"Warning: Could not save scan to database: {e}")

    return PredictionResult(
        label=label,
        confidence=confidence,
        confidence_percent=confidence_percent,
        food_label=food_label,
        food_confidence=food_confidence,
        food_confidence_percent=food_confidence_percent,
        food_candidates=food_candidates,
    )


@router.get("/user/history", response_model=List[ScanResponse])
async def get_user_history(
    limit: int = 50,
    current_user: dict = Depends(get_current_user),
):
    """Get current user's scan history."""
    try:
        cursor = scans_collection.find(
            {"user_id": ObjectId(current_user["user_id"])}
        ).sort("created_at", -1).limit(limit)
        scans = list(cursor)
        return [scan_to_response(s) for s in scans]
    except Exception as e:
        print(f"Database error fetching history: {e}")
        return []


@router.get("/user/stats", response_model=UserStats)
async def get_user_stats(
    current_user: dict = Depends(get_current_user),
):
    """Get current user's scan statistics."""
    try:
        user_id = ObjectId(current_user["user_id"])
        scans = list(scans_collection.find({"user_id": user_id}))

        fresh_count = sum(1 for s in scans if s.get("prediction") == "fresh")
        spoiled_count = sum(1 for s in scans if s.get("prediction") == "spoiled")

        return UserStats(
            total_scans=len(scans),
            fresh_count=fresh_count,
            spoiled_count=spoiled_count,
        )
    except Exception as e:
        print(f"Database error fetching stats: {e}")
        return UserStats(
            total_scans=0,
            fresh_count=0,
            spoiled_count=0,
        )

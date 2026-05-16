"""Pydantic models for User, Scan, and API schemas."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field, constr

PasswordStr = constr(min_length=6, max_length=72)


# --- User Models ---
class UserCreate(BaseModel):
    """Schema for user registration."""

    email: EmailStr
    password: PasswordStr
    full_name: str = ""


class UserLogin(BaseModel):
    """Schema for user login."""

    email: EmailStr
    password: PasswordStr


class UserResponse(BaseModel):
    """Schema for user in API responses."""

    id: str
    email: str
    full_name: str
    is_admin: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


# --- Scan Models ---
class FoodCandidate(BaseModel):
    """One ImageNet food / object guess."""

    label: str
    confidence: float
    confidence_percent: float


class PredictionResult(BaseModel):
    """Schema for prediction result."""

    label: str  # fresh, spoiled
    confidence: float  # 0.0-1.0 (decimal)
    confidence_percent: float  # 0-100 (percentage)
    food_label: Optional[str] = None  # top ImageNet-style label (EfficientNet)
    food_confidence: Optional[float] = None  # 0.0-1.0
    food_confidence_percent: Optional[float] = None  # 0-100
    food_candidates: Optional[List[FoodCandidate]] = None  # top-5 alternatives


class ScanCreate(BaseModel):
    """Schema for scan creation (internal)."""

    user_id: str
    image_path: str
    prediction: str
    confidence: float


class ScanResponse(BaseModel):
    """Schema for scan in API responses."""

    id: str
    user_id: str
    image_path: str
    prediction: str
    confidence: float
    created_at: datetime

    class Config:
        from_attributes = True


# --- Stats Models ---
class UserStats(BaseModel):
    """Schema for user statistics."""

    total_scans: int
    fresh_count: int
    spoiled_count: int


# --- Admin Models ---
class AdminUserResponse(BaseModel):
    """Schema for admin user list."""

    id: str
    email: str
    full_name: str
    is_admin: bool
    created_at: datetime
    scan_count: int


class AdminAnalytics(BaseModel):
    """Schema for admin analytics."""

    total_users: int
    total_scans: int
    scans_by_label: dict
    scans_last_7_days: list

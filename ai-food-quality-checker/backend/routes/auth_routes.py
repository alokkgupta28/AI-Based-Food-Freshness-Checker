"""Authentication routes: register and login."""

from datetime import datetime

from fastapi import APIRouter, HTTPException, status
from bson import ObjectId

from database import users_collection
from model import UserCreate, UserLogin, UserResponse
from auth import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
async def register(user_data: UserCreate):
    """Register a new user."""
    existing = users_collection.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    hashed = hash_password(user_data.password)
    user_doc = {
        "email": user_data.email,
        "hashed_password": hashed,
        "full_name": user_data.full_name or "",
        "is_admin": False,
        "created_at": datetime.utcnow(),
    }
    result = users_collection.insert_one(user_doc)
    user_id = str(result.inserted_id)

    token_data = {
        "sub": user_id,
        "email": user_data.email,
        "is_admin": False,
    }
    access_token = create_access_token(token_data)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user_id,
            email=user_data.email,
            full_name=user_doc["full_name"],
            is_admin=False,
            created_at=user_doc["created_at"],
        ),
    }


@router.post("/login")
async def login(credentials: UserLogin):
    """Login and get JWT token."""
    user = users_collection.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    user_id = str(user["_id"])
    token_data = {
        "sub": user_id,
        "email": user["email"],
        "is_admin": user.get("is_admin", False),
    }
    access_token = create_access_token(token_data)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user_id,
            email=user["email"],
            full_name=user.get("full_name", ""),
            is_admin=user.get("is_admin", False),
            created_at=user["created_at"],
        ),
    }

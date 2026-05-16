"""Admin routes: users list, analytics, delete user."""

from datetime import datetime, timedelta
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId

from database import users_collection, scans_collection
from model import AdminUserResponse, AdminAnalytics
from auth import get_current_admin

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=List[AdminUserResponse])
async def get_admin_users(
    admin: dict = Depends(get_current_admin),
):
    """Get all users with scan counts (admin only)."""
    users = []
    for user in users_collection.find():
        scan_count = scans_collection.count_documents(
            {"user_id": user["_id"]}
        )
        users.append(
            AdminUserResponse(
                id=str(user["_id"]),
                email=user["email"],
                full_name=user.get("full_name", ""),
                is_admin=user.get("is_admin", False),
                created_at=user["created_at"],
                scan_count=scan_count,
            )
        )
    return users


@router.get("/analytics", response_model=AdminAnalytics)
async def get_admin_analytics(
    admin: dict = Depends(get_current_admin),
):
    """Get platform analytics (admin only)."""
    total_users = users_collection.count_documents({})
    total_scans = scans_collection.count_documents({})

    scans = list(scans_collection.find())
    scans_by_label = {
        "fresh": sum(1 for s in scans if s.get("prediction") == "fresh"),
        "spoiled": sum(1 for s in scans if s.get("prediction") == "spoiled"),
    }

    # Scans per day for last 7 days
    scans_last_7_days = []
    for i in range(6, -1, -1):
        day_start = datetime.utcnow() - timedelta(days=i)
        day_end = day_start + timedelta(days=1)
        count = scans_collection.count_documents({
            "created_at": {"$gte": day_start, "$lt": day_end},
        })
        scans_last_7_days.append({
            "date": day_start.strftime("%Y-%m-%d"),
            "count": count,
        })

    return AdminAnalytics(
        total_users=total_users,
        total_scans=total_scans,
        scans_by_label=scans_by_label,
        scans_last_7_days=scans_last_7_days,
    )


@router.delete("/user/{user_id}")
async def delete_admin_user(
    user_id: str,
    admin: dict = Depends(get_current_admin),
):
    """Delete a user by ID (admin only)."""
    try:
        obj_id = ObjectId(user_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID",
        )

    if obj_id == ObjectId(admin["user_id"]):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete yourself",
        )

    user = users_collection.find_one({"_id": obj_id})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    scans_collection.delete_many({"user_id": obj_id})
    users_collection.delete_one({"_id": obj_id})

    return {"message": "User deleted successfully"}

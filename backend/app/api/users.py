from fastapi import APIRouter, HTTPException, Depends, status
from typing import List, Optional

from app.models.schemas import UserUpdate, UserResponse, User
from app.api.auth import get_current_user
from app.core.database import get_database
from app.core.security import get_password_hash, verify_password
from datetime import datetime

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information"""
    return UserResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        verified=current_user.verified,
        created_at=current_user.created_at,
        updated_at=current_user.updated_at
    )


@router.get("/profile", response_model=UserResponse)
async def get_user_profile(current_user: User = Depends(get_current_user)):
    """Get current user profile - alias for /me"""
    return UserResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        verified=current_user.verified,
        created_at=current_user.created_at,
        updated_at=current_user.updated_at
    )


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user)
):
    """Update current user information"""
    db = await get_database()
    
    # Build update data
    update_data = {"updated_at": datetime.utcnow()}
    
    if user_update.name is not None:
        update_data["name"] = user_update.name
    
    if user_update.email is not None:
        # Check if email is already taken by another user
        existing_user = await db.users.find_one({
            "email": user_update.email,
            "_id": {"$ne": current_user.id}
        })
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        update_data["email"] = user_update.email
        update_data["verified"] = False  # Reset verification if email changed
    
    # Update user
    result = await db.users.update_one(
        {"_id": current_user.id},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No changes made"
        )
    
    # Get updated user
    updated_user = await db.users.find_one({"_id": current_user.id})
    if not updated_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return UserResponse(**updated_user)


@router.put("/profile", response_model=UserResponse)
async def update_user_profile(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user)
):
    """Update user profile - alias for /me"""
    db = get_database()
    
    # Build update data
    update_data = {"updated_at": datetime.utcnow()}
    
    if user_update.name is not None:
        update_data["name"] = user_update.name
    
    if user_update.email is not None:
        # Check if email is already taken by another user
        existing_user = await db.users.find_one({
            "email": user_update.email,
            "_id": {"$ne": current_user.id}
        })
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        update_data["email"] = user_update.email
    
    # Update user
    result = await db.users.update_one(
        {"_id": current_user.id},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No changes made"
        )
    
    # Get updated user
    updated_user = await db.users.find_one({"_id": current_user.id})
    if not updated_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return UserResponse(**updated_user)


@router.post("/change-password")
async def change_password(
    current_password: str,
    new_password: str,
    current_user: User = Depends(get_current_user)
):
    """Change user password"""
    db = await get_database()
    
    # Get current user with password hash
    user = await db.users.find_one({"_id": current_user.id})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Verify current password
    if not verify_password(current_password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
    
    # Validate new password (basic validation)
    if len(new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 8 characters long"
        )
    
    # Update password
    new_password_hash = get_password_hash(new_password)
    await db.users.update_one(
        {"_id": current_user.id},
        {"$set": {
            "password_hash": new_password_hash,
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {"message": "Password changed successfully"}


@router.delete("/me")
async def delete_current_user(
    password: str,
    current_user: User = Depends(get_current_user)
):
    """Delete current user account"""
    db = await get_database()
    
    # Get current user with password hash
    user = await db.users.find_one({"_id": current_user.id})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Verify password
    if not verify_password(password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect password"
        )
    
    # Delete user and all related data
    await db.users.delete_one({"_id": current_user.id})
    await db.predictions.delete_many({"user_id": current_user.id})
    await db.training_logs.delete_many({"user_id": current_user.id})
    await db.notifications.delete_many({"user_id": current_user.id})
    await db.yaml_configs.delete_many({"user_id": current_user.id})
    
    return {"message": "Account deleted successfully"}
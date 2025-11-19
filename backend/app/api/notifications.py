from fastapi import APIRouter, HTTPException, Depends, status, Query
from typing import List

from app.models.schemas import (
    NotificationResponse, Notification, User, MessageResponse, PaginatedResponse
)
from app.api.auth import get_current_user
from app.services.notification_service import (
    get_user_notifications, mark_notification_as_read, 
    mark_all_notifications_as_read, delete_notification
)

router = APIRouter()


@router.get("/", response_model=PaginatedResponse)
async def get_notifications(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    unread_only: bool = Query(False),
    current_user: User = Depends(get_current_user)
):
    """Get user notifications with pagination"""
    skip = (page - 1) * size
    
    notifications, total = await get_user_notifications(
        user_id=current_user.id,
        skip=skip,
        limit=size,
        unread_only=unread_only
    )
    
    # Convert to response format
    notification_responses = []
    for notification in notifications:
        notification_responses.append({
            "id": str(notification["_id"]),
            "title": notification["title"],
            "message": notification["message"],
            "type": notification["type"],
            "read": notification["read"],
            "created_at": notification["created_at"]
        })
    
    pages = (total + size - 1) // size
    
    return PaginatedResponse(
        items=notification_responses,
        total=total,
        page=page,
        size=size,
        pages=pages
    )


@router.post("/{notification_id}/read", response_model=MessageResponse)
async def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user)
):
    """Mark a notification as read"""
    try:
        from bson import ObjectId
        notification_obj_id = ObjectId(notification_id)
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid notification ID"
        )
    
    success = await mark_notification_as_read(current_user.id, notification_obj_id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    return MessageResponse(message="Notification marked as read")


@router.post("/mark-all-read", response_model=MessageResponse)
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user)
):
    """Mark all notifications as read"""
    count = await mark_all_notifications_as_read(current_user.id)
    
    return MessageResponse(message=f"{count} notifications marked as read")


@router.delete("/{notification_id}", response_model=MessageResponse)
async def delete_notification_endpoint(
    notification_id: str,
    current_user: User = Depends(get_current_user)
):
    """Delete a notification"""
    try:
        from bson import ObjectId
        notification_obj_id = ObjectId(notification_id)
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid notification ID"
        )
    
    success = await delete_notification(current_user.id, notification_obj_id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    return MessageResponse(message="Notification deleted successfully")


@router.get("/unread-count")
async def get_unread_count(
    current_user: User = Depends(get_current_user)
):
    """Get count of unread notifications"""
    _, total = await get_user_notifications(
        user_id=current_user.id,
        skip=0,
        limit=1,
        unread_only=True
    )
    
    return {"unread_count": total}
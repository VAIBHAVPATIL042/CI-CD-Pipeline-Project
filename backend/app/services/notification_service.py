from app.core.database import get_database
from app.models.schemas import NotificationCreate, Notification
from datetime import datetime
from bson import ObjectId
import logging

logger = logging.getLogger(__name__)


async def create_notification(
    user_id: ObjectId,
    title: str,
    message: str,
    notification_type: str = "info"
):
    """Create a new notification for user"""
    try:
        db = await get_database()
        
        notification_data = {
            "user_id": user_id,
            "title": title,
            "message": message,
            "type": notification_type,
            "read": False,
            "created_at": datetime.utcnow()
        }
        
        result = await db.notifications.insert_one(notification_data)
        logger.info(f"Notification created for user {user_id}: {title}")
        return result.inserted_id
        
    except Exception as e:
        logger.error(f"Failed to create notification: {str(e)}")
        return None


async def mark_notification_as_read(user_id: ObjectId, notification_id: ObjectId):
    """Mark a notification as read"""
    try:
        db = await get_database()
        
        result = await db.notifications.update_one(
            {"_id": notification_id, "user_id": user_id},
            {"$set": {"read": True}}
        )
        
        return result.modified_count > 0
        
    except Exception as e:
        logger.error(f"Failed to mark notification as read: {str(e)}")
        return False


async def get_user_notifications(
    user_id: ObjectId,
    skip: int = 0,
    limit: int = 50,
    unread_only: bool = False
):
    """Get notifications for a user"""
    try:
        db = await get_database()
        
        # Build query
        query = {"user_id": user_id}
        if unread_only:
            query["read"] = False
        
        # Get notifications
        cursor = db.notifications.find(query).sort("created_at", -1).skip(skip).limit(limit)
        notifications = await cursor.to_list(length=limit)
        
        # Get total count
        total = await db.notifications.count_documents(query)
        
        return notifications, total
        
    except Exception as e:
        logger.error(f"Failed to get notifications: {str(e)}")
        return [], 0


async def mark_all_notifications_as_read(user_id: ObjectId):
    """Mark all notifications as read for a user"""
    try:
        db = await get_database()
        
        result = await db.notifications.update_many(
            {"user_id": user_id, "read": False},
            {"$set": {"read": True}}
        )
        
        return result.modified_count
        
    except Exception as e:
        logger.error(f"Failed to mark all notifications as read: {str(e)}")
        return 0


async def delete_notification(user_id: ObjectId, notification_id: ObjectId):
    """Delete a notification"""
    try:
        db = await get_database()
        
        result = await db.notifications.delete_one(
            {"_id": notification_id, "user_id": user_id}
        )
        
        return result.deleted_count > 0
        
    except Exception as e:
        logger.error(f"Failed to delete notification: {str(e)}")
        return False
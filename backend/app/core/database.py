from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
from app.core.config import settings
from app.core.fallback_db import fallback_db
import logging

logger = logging.getLogger(__name__)


class MongoDB:
    client: AsyncIOMotorClient = None
    database = None


mongodb = MongoDB()


async def connect_to_mongo():
    """Create database connection"""
    try:
        # Create client with connection timeout settings
        mongodb.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=10000,  # 10 seconds
            connectTimeoutMS=10000,
            socketTimeoutMS=10000
        )
        mongodb.database = mongodb.client[settings.DATABASE_NAME]
        
        # Test the connection
        await mongodb.client.admin.command('ping')
        logger.info("Connected to MongoDB successfully")
        
        # Create indexes
        await create_indexes()
        
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {e}")
        logger.warning("Server will continue without database connection. Some features may not work.")
        # Don't raise the exception - allow server to start without DB
        mongodb.client = None
        mongodb.database = None


async def close_mongo_connection():
    """Close database connection"""
    if mongodb.client:
        mongodb.client.close()
        logger.info("Disconnected from MongoDB")


async def get_database():
    """Get database instance"""
    if mongodb.database is None:
        logger.warning("MongoDB not connected. Using fallback in-memory database.")
        return fallback_db
    return mongodb.database


async def create_indexes():
    """Create database indexes for better performance"""
    try:
        db = mongodb.database
        
        # Users collection indexes
        await db.users.create_index("email", unique=True)
        await db.users.create_index("created_at")
        
        # Predictions collection indexes
        await db.predictions.create_index("user_id")
        await db.predictions.create_index("timestamp")
        await db.predictions.create_index([("user_id", 1), ("timestamp", -1)])
        
        # Training logs collection indexes
        await db.training_logs.create_index("user_id")
        await db.training_logs.create_index("date")
        
        # Notifications collection indexes
        await db.notifications.create_index("user_id")
        await db.notifications.create_index([("user_id", 1), ("read", 1)])
        await db.notifications.create_index("created_at")
        
        # YAML configs collection indexes
        await db.yaml_configs.create_index("user_id")
        await db.yaml_configs.create_index([("user_id", 1), ("filename", 1)], unique=True)
        
        logger.info("Database indexes created successfully")
        
    except Exception as e:
        logger.error(f"Failed to create indexes: {e}")


def get_sync_database():
    """Get synchronous database connection for ML operations"""
    sync_client = MongoClient(settings.MONGODB_URL)
    return sync_client[settings.DATABASE_NAME]
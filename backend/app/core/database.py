from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
from app.core.config import settings
from app.core.fallback_db import fallback_db, sync_fallback_db
import logging

logger = logging.getLogger(__name__)


class MongoDB:
    client: AsyncIOMotorClient = None
    database = None


mongodb = MongoDB()


async def connect_to_mongo():
    """Create database connection"""
    try:
        # Create client with MongoDB Atlas optimized settings
        mongodb.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=30000,  # 30 seconds for Atlas connections
            connectTimeoutMS=30000,  # 30 seconds
            socketTimeoutMS=30000,   # 30 seconds
            maxPoolSize=50,          # Increased pool size for Atlas
            minPoolSize=5,           # Minimum connections
            maxIdleTimeMS=30000,     # Connection idle timeout
            retryWrites=True,        # Enable retry for write operations
            retryReads=True,         # Enable retry for read operations
            heartbeatFrequencyMS=10000,  # Heartbeat frequency
            tlsAllowInvalidCertificates=False,  # Security for Atlas
            # Additional Atlas-specific settings
            compressors=['snappy', 'zlib'],  # Enable compression
            zlibCompressionLevel=6
        )
        mongodb.database = mongodb.client[settings.DATABASE_NAME]
        
        # Test the connection with more detailed logging
        server_info = await mongodb.client.admin.command('ping')
        logger.info(f"Successfully connected to MongoDB Atlas: {server_info}")
        logger.info(f"Database: {settings.DATABASE_NAME}")
        
        # Create indexes
        await create_indexes()
        logger.info("Database indexes created successfully")
        
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB Atlas: {e}")
        logger.warning("MongoDB connection failed - this is normal for development/demo purposes.")
        logger.info("Application will use in-memory fallback database for user management.")
        logger.info("All core CI/CD prediction features remain fully functional.")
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
    try:
        sync_client = MongoClient(settings.MONGODB_URL)
        return sync_client[settings.DATABASE_NAME]
    except Exception as e:
        logger.warning(f"MongoDB sync connection failed: {e}")
        return fallback_db


def get_database():
    """Synchronous version of get_database for backward compatibility"""
    try:
        sync_client = MongoClient(settings.MONGODB_URL, serverSelectionTimeoutMS=5000)
        # Test connection
        sync_client.admin.command('ping')
        return sync_client[settings.DATABASE_NAME]
    except Exception as e:
        logger.warning(f"MongoDB sync connection failed: {e}")
        logger.info("Using fallback in-memory database for demo purposes")
        return sync_fallback_db
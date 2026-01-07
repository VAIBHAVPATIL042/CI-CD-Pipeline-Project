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
    print(f"\n=== ATTEMPTING MONGODB CONNECTION ===")
    print(f"MongoDB URL: {settings.MONGODB_URL[:50]}...")
    print(f"Database Name: {settings.DATABASE_NAME}")
    
    try:
        # Create client with shorter timeouts to fail fast and use fallback
        mongodb.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000,   # Reduced to 5 seconds
            connectTimeoutMS=5000,           # Reduced to 5 seconds
            socketTimeoutMS=5000,            # Reduced to 5 seconds
            maxPoolSize=10,                  # Reduced pool size
            minPoolSize=0,                   # No minimum connections
            maxIdleTimeMS=10000,             # Shorter idle timeout
            retryWrites=False,               # Disable retries for faster fallback
            retryReads=False,                # Disable retries for faster fallback
            heartbeatFrequencyMS=30000,      # Less frequent heartbeats
            tlsAllowInvalidCertificates=False,
            # Disable compression to reduce overhead
            compressors=[]
        )
        mongodb.database = mongodb.client[settings.DATABASE_NAME]
        
        # Test the connection with timeout
        print("Testing MongoDB connection...")
        server_info = await mongodb.client.admin.command('ping')
        print(f"✅ MongoDB Connected Successfully!")
        print(f"Server Info: {server_info}")
        print(f"Database type: {type(mongodb.database)}")
        logger.info(f"✅ Connected to MongoDB: {server_info}")
        
        # Create indexes
        await create_indexes()
        logger.info("📊 Database indexes created successfully")
        
    except Exception as e:
        print(f"\n❌ MongoDB Connection Failed!")
        print(f"Error Type: {type(e).__name__}")
        print(f"Error Message: {str(e)}")
        print(f"🔄 Using fallback in-memory database")
        logger.info(f"🔄 MongoDB unavailable ({type(e).__name__}), using fallback database")
        logger.info("💡 This is normal for development/demo - all features work with fallback storage")
        # Clean up any partial connection
        if mongodb.client:
            try:
                mongodb.client.close()
            except:
                pass
        mongodb.client = None
        mongodb.database = None


async def close_mongo_connection():
    """Close database connection"""
    if mongodb.client:
        mongodb.client.close()
        logger.info("Disconnected from MongoDB")


def get_database():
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
        sync_client = MongoClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=3000,
            connectTimeoutMS=3000,
            socketTimeoutMS=3000,
            retryWrites=False,
            retryReads=False
        )
        # Quick ping test
        sync_client.admin.command('ping')
        return sync_client[settings.DATABASE_NAME]
    except Exception as e:
        logger.info(f"MongoDB not available, using fallback: {type(e).__name__}")
        return sync_fallback_db


def get_database():
    """Get database instance - returns async Motor database"""
    if mongodb.database is None:
        logger.warning("MongoDB not connected. Using fallback in-memory database.")
        return fallback_db
    return mongodb.database
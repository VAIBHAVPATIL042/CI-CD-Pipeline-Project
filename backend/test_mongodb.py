#!/usr/bin/env python3
"""
Test MongoDB Atlas connection with the provided credentials
"""
import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_connection():
    """Test MongoDB Atlas connection"""
    
    # MongoDB connection string (replace <db_password> with actual password)
    MONGODB_URL = "mongodb+srv://admin:admin123@cluster0.2kbh2.mongodb.net/cicd_pipeline_predictor?retryWrites=true&w=majority&appName=Cluster0"
    
    try:
        logger.info("Attempting to connect to MongoDB Atlas...")
        
        # Create client with connection settings
        client = AsyncIOMotorClient(
            MONGODB_URL,
            serverSelectionTimeoutMS=30000,  # 30 second timeout
            connectTimeoutMS=30000,
            socketTimeoutMS=30000,
            maxPoolSize=50,
            retryWrites=True,
            retryReads=True,
            compressors=["zlib"],
            zlibCompressionLevel=6,
            tls=True,
            tlsAllowInvalidCertificates=False
        )
        
        # Test the connection
        logger.info("Testing connection with ping...")
        await asyncio.wait_for(client.admin.command('ping'), timeout=10.0)
        
        logger.info("✅ Successfully connected to MongoDB Atlas!")
        
        # Test database access
        db = client["cicd_pipeline_predictor"]
        logger.info(f"✅ Database 'cicd_pipeline_predictor' accessible")
        
        # Test collection access
        users_collection = db["users"]
        logger.info("✅ Users collection accessible")
        
        # Try to find documents (should be empty or return existing)
        user_count = await users_collection.count_documents({})
        logger.info(f"✅ Current user count: {user_count}")
        
        # Test insert (create a test document)
        test_doc = {
            "email": "test@example.com",
            "test": True,
            "created_at": "2024-01-01T00:00:00"
        }
        
        # Check if test document already exists
        existing = await users_collection.find_one({"email": "test@example.com"})
        if existing:
            logger.info("✅ Test document already exists")
        else:
            # Insert test document
            result = await users_collection.insert_one(test_doc)
            logger.info(f"✅ Test document inserted with ID: {result.inserted_id}")
            
            # Clean up - delete the test document
            await users_collection.delete_one({"email": "test@example.com"})
            logger.info("✅ Test document cleaned up")
        
        # Close connection
        client.close()
        logger.info("✅ MongoDB connection test completed successfully!")
        
        return True
        
    except asyncio.TimeoutError:
        logger.error("❌ Connection timeout - MongoDB Atlas may be unreachable")
        logger.error("Please check:")
        logger.error("1. Internet connection")
        logger.error("2. MongoDB Atlas cluster status")
        logger.error("3. IP whitelist settings")
        return False
        
    except Exception as e:
        logger.error(f"❌ Connection failed: {e}")
        logger.error("Please check:")
        logger.error("1. Connection string format")
        logger.error("2. Username and password")
        logger.error("3. Database permissions")
        logger.error("4. Network connectivity")
        return False

if __name__ == "__main__":
    result = asyncio.run(test_connection())
    if result:
        print("\n🎉 MongoDB Atlas is ready for the CI/CD application!")
    else:
        print("\n⚠️  MongoDB Atlas connection failed - fallback database will be used")
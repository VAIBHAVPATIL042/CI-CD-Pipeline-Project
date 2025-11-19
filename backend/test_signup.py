#!/usr/bin/env python3
"""
Test user signup functionality with fallback database
"""
import asyncio
import sys
import os

# Add the backend directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__)))

from app.core.database import get_database
from app.core.security import get_password_hash
from datetime import datetime
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_signup():
    """Test the signup functionality"""
    try:
        logger.info("🧪 Testing user signup functionality...")
        
        # Get database (should use fallback)
        db = await get_database()
        db_type = "MongoDB" if hasattr(db, 'admin') else "In-Memory Fallback"
        logger.info(f"📊 Using database type: {db_type}")
        
        # Test user data
        test_email = "test@example.com"
        test_name = "Test User"
        test_password = "Test@123"
        
        # Check if user already exists
        logger.info(f"🔍 Checking if user {test_email} already exists...")
        existing_user = await db.users.find_one({"email": test_email})
        
        if existing_user:
            logger.info("👤 User already exists, deleting for clean test...")
            await db.users.delete_one({"email": test_email})
            logger.info("🗑️ Existing user deleted")
        
        # Create new user
        logger.info("👤 Creating new user...")
        hashed_password = get_password_hash(test_password)
        now = datetime.utcnow()
        
        user_dict = {
            "name": test_name,
            "email": test_email,
            "password_hash": hashed_password,
            "verified": False,
            "created_at": now,
            "updated_at": now
        }
        
        # Insert user
        result = await db.users.insert_one(user_dict)
        logger.info(f"✅ User created with ID: {result.inserted_id}")
        
        # Verify user was created
        created_user = await db.users.find_one({"email": test_email})
        if created_user:
            logger.info(f"✅ User verification successful:")
            logger.info(f"   📧 Email: {created_user['email']}")
            logger.info(f"   👤 Name: {created_user['name']}")
            logger.info(f"   🆔 ID: {created_user['_id']}")
            logger.info(f"   📅 Created: {created_user['created_at']}")
        else:
            logger.error("❌ User verification failed - user not found after creation")
            return False
        
        # Test login check
        logger.info("🔐 Testing password verification...")
        from app.core.security import verify_password
        password_valid = verify_password(test_password, created_user['password_hash'])
        if password_valid:
            logger.info("✅ Password verification successful")
        else:
            logger.error("❌ Password verification failed")
            return False
        
        # Cleanup
        logger.info("🧹 Cleaning up test data...")
        await db.users.delete_one({"email": test_email})
        logger.info("✅ Test cleanup completed")
        
        return True
        
    except Exception as e:
        logger.error(f"❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    result = asyncio.run(test_signup())
    if result:
        print("\n🎉 Signup functionality test PASSED!")
        print("✅ User registration is working correctly with the fallback database")
    else:
        print("\n❌ Signup functionality test FAILED!")
        print("⚠️  There are issues with user registration")
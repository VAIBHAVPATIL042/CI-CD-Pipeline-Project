from fastapi import APIRouter, HTTPException, Depends, status, BackgroundTasks
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta
from typing import Optional

from app.models.schemas import (
    UserCreate, UserLogin, UserResponse, Token, User, MessageResponse
)
from app.core.security import (
    verify_password, get_password_hash, create_access_token, verify_token
)
from app.core.database import get_database
from app.services.email_service import send_email
from app.services.notification_service import create_notification

router = APIRouter()
security = HTTPBearer()


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current authenticated user"""
    token = credentials.credentials
    payload = verify_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    email: str = payload.get("sub")
    if email is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    db = get_database()
    
    user = await db.users.find_one({"email": email})
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return User(**user)


@router.post("/signup", response_model=dict)
async def signup(
    user_data: UserCreate,
    background_tasks: BackgroundTasks
):
    """Register a new user"""
    print(f"\n{'='*50}")
    print(f"SIGNUP REQUEST RECEIVED")
    print(f"{'='*50}")
    print(f"Name: {user_data.name}")
    print(f"Email: {user_data.email}")
    print(f"Password length: {len(user_data.password)}")
    print(f"{'='*50}\n")
    
    try:
        db = get_database()
        print(f"Database connection obtained: {type(db)}")
        
        # Check if user already exists
        existing_user = await db.users.find_one({"email": user_data.email})
        print(f"Existing user check: {existing_user}")
        
        if existing_user:
            print("User already exists!")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create new user
        hashed_password = get_password_hash(user_data.password)
        now = datetime.utcnow()
        
        user_dict = {
            "name": user_data.name,
            "email": user_data.email,
            "password_hash": hashed_password,
            "verified": False,
            "created_at": now,
            "updated_at": now
        }
        
        print(f"Inserting user: {user_data.email}")
        result = await db.users.insert_one(user_dict)
        print(f"User inserted with ID: {result.inserted_id}")
        user_dict["_id"] = result.inserted_id
        
    except HTTPException:
        raise
    except Exception as e:
        # Log the specific error for debugging
        print(f"\n!!! SIGNUP ERROR !!!")
        print(f"Error type: {type(e).__name__}")
        print(f"Error message: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create account: {str(e)}"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": user_data.email}, expires_delta=access_token_expires
    )
    
    # Send welcome email
    background_tasks.add_task(
        send_email,
        to_email=user_data.email,
        subject="Welcome to CI/CD Pipeline Predictor!",
        content=f"Welcome {user_data.name}! Your account has been created successfully. Start exploring our AI-powered text classification features!"
    )
    
    # Create welcome notification
    background_tasks.add_task(
        create_notification,
        user_id=result.inserted_id,
        title="Welcome to CI/CD Pipeline Predictor!",
        message="Your account has been created successfully. Start by uploading your first dataset!",
        notification_type="success"
    )
    
    return {
        "token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(result.inserted_id),
            "name": user_data.name,
            "email": user_data.email,
            "verified": False
        }
    }


@router.post("/login", response_model=dict)
async def login(
    user_credentials: UserLogin,
    background_tasks: BackgroundTasks
):
    """Login user"""
    print(f"\n{'='*50}")
    print(f"LOGIN REQUEST RECEIVED")
    print(f"{'='*50}")
    print(f"Email: {user_credentials.email}")
    print(f"Password length: {len(user_credentials.password)}")
    print(f"{'='*50}\n")
    
    try:
        db = get_database()
        print(f"Database type: {type(db)}")
        
        # Find user
        print(f"Searching for user: {user_credentials.email}")
        user = await db.users.find_one({"email": user_credentials.email})
        
        if not user:
            print(f" User not found: {user_credentials.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
        
        print(f" User found: {user_credentials.email}")
        
        # Verify password
        print(f"Verifying password...")
        if not verify_password(user_credentials.password, user["password_hash"]):
            print(f" Password verification failed")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
        
        print(f" Password verified successfully")
            
    except HTTPException:
        # Re-raise HTTP exceptions (like auth failures)
        raise
    except Exception as e:
        # Log database errors for debugging
        print(f"\n!!! LOGIN ERROR !!!")
        print(f"Error type: {type(e).__name__}")
        print(f"Error message: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login failed. Please try again. Error: {str(e)}"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": user["email"]}, expires_delta=access_token_expires
    )
    
    # Send login notification email
    background_tasks.add_task(
        send_email,
        to_email=user["email"],
        subject="New Login to Your CI/CD Pipeline Predictor Account",
        content=f"Hello {user['name']}, you have successfully logged into your account at {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC."
    )
    
    # Create login notification
    background_tasks.add_task(
        create_notification,
        user_id=user["_id"],
        title="Successful Login",
        message=f"You logged in at {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC",
        notification_type="info"
    )
    
    print(f" Login successful for: {user['email']}")
    print(f"{'='*50}\n")
    
    return {
        "token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "verified": user["verified"]
        }
    }


@router.post("/verify-email", response_model=MessageResponse)
async def verify_email(
    email: str,
    verification_code: str,
    current_user: User = Depends(get_current_user)
):
    """Verify user email (placeholder implementation)"""
    # In a real implementation, you would:
    # 1. Check the verification code against a stored code
    # 2. Update the user's verified status
    
    db = get_database()
    
    # For now, just mark as verified (you should implement proper email verification)
    await db.users.update_one(
        {"_id": current_user.id},
        {"$set": {"verified": True, "updated_at": datetime.utcnow()}}
    )
    
    return MessageResponse(message="Email verified successfully")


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
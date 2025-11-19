from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from contextlib import asynccontextmanager
import uvicorn

from app.core.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection
from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.ml import router as ml_router
from app.api.notifications import router as notifications_router
from app.api.predictions import router as predictions_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup - Try MongoDB, but don't block on failure
    try:
        await connect_to_mongo()
    except Exception:
        pass  # Will use fallback database
    yield
    # Shutdown
    await close_mongo_connection()


app = FastAPI(
    title="CI/CD Pipeline Predictor API",
    description="AI-powered CI/CD pipeline code classification system for DevOps automation",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_HOSTS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# Trusted host middleware - temporarily disabled for testing
# app.add_middleware(
#     TrustedHostMiddleware,
#     allowed_hosts=settings.ALLOWED_HOSTS
# )

# Include routers
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(users_router, prefix="/user", tags=["Users"])
app.include_router(ml_router, prefix="/ml", tags=["Machine Learning"])
app.include_router(predictions_router, prefix="/api", tags=["Predictions"])
app.include_router(notifications_router, prefix="/notifications", tags=["Notifications"])


@app.get("/")
async def root():
    return {
        "message": "CI/CD Pipeline Predictor API",
        "version": "2.0.0",
        "docs": "/api/docs",
        "status": "active",
        "categories": ["build", "test", "deploy", "security", "quality", "infrastructure", "monitoring", "notification"]
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "2.0.0", "service": "CI/CD Pipeline Predictor"}


@app.get("/debug/ml")
async def debug_ml():
    """Debug endpoint to check ML service"""
    try:
        from app.services.ml_service import ml_service
        import os
        
        model_path = "ml_models/text_classifier_model.pkl"
        metadata_path = "ml_models/model_metadata.pkl"
        
        return {
            "model_exists": os.path.exists(model_path),
            "metadata_exists": os.path.exists(metadata_path),
            "model_loaded": ml_service.model is not None,
            "metadata_loaded": ml_service.model_metadata is not None,
            "current_dir": os.getcwd(),
            "model_path": model_path,
            "metadata_content": ml_service.model_metadata if ml_service.model_metadata else "None"
        }
    except Exception as e:
        return {"error": str(e), "type": str(type(e))}


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from contextlib import asynccontextmanager
import uvicorn

from app.core.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection
from app.api.auth import router as auth_router
from app.api.users import router as users_router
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
    allow_origins=["*"],  # Allow all origins for testing
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

# Trusted host middleware - temporarily disabled for testing
# app.add_middleware(
#     TrustedHostMiddleware,
#     allowed_hosts=settings.ALLOWED_HOSTS
# )

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users_router, prefix="/api/user", tags=["Users"])
app.include_router(predictions_router, prefix="/api", tags=["Predictions"])
app.include_router(notifications_router, prefix="/api/notifications", tags=["Notifications"])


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


@app.get("/debug/cicd")
async def debug_cicd():
    """Debug endpoint to check CI/CD prediction service"""
    try:
        from app.services.cicd_prediction_service import CICDPredictionService
        import os
        
        model_path = "ml_models/model.pkl"
        prediction_service = CICDPredictionService()
        
        return {
            "model_exists": os.path.exists(model_path),
            "model_loaded": prediction_service.model is not None,
            "feature_count": len(prediction_service.feature_names) if prediction_service.feature_names else 0,
            "model_type": prediction_service.model_metadata.get('model_type', 'Unknown') if prediction_service.model_metadata else 'Unknown',
            "status": "ready"
        }
    except Exception as e:
        return {"error": str(e), "status": "error"}


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
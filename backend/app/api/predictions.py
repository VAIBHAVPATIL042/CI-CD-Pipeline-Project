"""
CI/CD Prediction API endpoints
Handles YAML upload and prediction requests
"""

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, BackgroundTasks
from fastapi.security import HTTPBearer
from typing import List, Dict, Any
import logging
from datetime import datetime

from app.core.database import get_database
from app.api.auth import get_current_user
from app.models.schemas import User, PredictionResponse, PredictionHistory
from app.services.cicd_prediction_service import prediction_service
from app.services.email_service import send_email
from app.services.notification_service import create_notification

logger = logging.getLogger(__name__)
router = APIRouter()
security = HTTPBearer()


@router.post("/predict", response_model=Dict[str, Any])
async def predict_yaml_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """
    Upload YAML file and predict CI/CD pipeline success/failure
    """
    try:
        # Validate file type
        if not file.filename.endswith(('.yml', '.yaml')):
            raise HTTPException(
                status_code=400,
                detail="Only YAML files (.yml, .yaml) are supported"
            )
        
        # Read file content
        yaml_content = await file.read()
        yaml_text = yaml_content.decode('utf-8')
        
        if len(yaml_text.strip()) == 0:
            raise HTTPException(
                status_code=400,
                detail="YAML file is empty"
            )
        
        logger.info(f"Processing YAML file: {file.filename} for user: {current_user.email}")
        
        # Make prediction using ML service
        prediction_result = prediction_service.predict_pipeline_success(yaml_text)
        
        # Get database
        db = get_database()
        
        # Store prediction in database
        prediction_doc = {
            "user_id": current_user.id,
            "filename": file.filename,
            "yaml_content": yaml_text,
            "status": prediction_result["status"],
            "confidence": prediction_result["confidence"],
            "important_features": prediction_result["important_features"],
            "extracted_features": prediction_result["extracted_features"],
            "prediction_proba": prediction_result["prediction_proba"],
            "timestamp": datetime.utcnow(),
            "model_info": prediction_result["model_info"]
        }
        
        result = await db.predictions.insert_one(prediction_doc)
        prediction_id = str(result.inserted_id)
        
        logger.info(f"Prediction stored with ID: {prediction_id}")
        
        # Update user statistics
        update_stats = {
            "$inc": {
                "total_predictions": 1,
                "total_api_calls": 1
            },
            "$set": {
                "last_prediction": datetime.utcnow()
            }
        }
        
        # Increment success or failure count based on prediction status
        if prediction_result["status"] == "Success":
            update_stats["$inc"]["successful_predictions"] = 1
        else:
            update_stats["$inc"]["failed_predictions"] = 1
        
        await db.users.update_one(
            {"_id": current_user.id},
            update_stats
        )
        
        logger.info(f"Updated user statistics for user: {current_user.email}")
        
        # If prediction is failure, send notification email and create notification
        if prediction_result["status"] == "Failure":
            background_tasks.add_task(
                send_failure_notification,
                current_user.email,
                current_user.name,
                file.filename,
                prediction_result["confidence"],
                prediction_result["important_features"]
            )
            
            background_tasks.add_task(
                create_notification,
                user_id=current_user.id,
                title="CI/CD Failure Predicted",
                message=f"Your pipeline '{file.filename}' is predicted to fail with {prediction_result['confidence']:.1%} confidence. Check the details for recommendations.",
                notification_type="warning"
            )
        
        # Prepare response
        response = {
            "prediction_id": prediction_id,
            "filename": file.filename,
            "status": prediction_result["status"],
            "confidence": prediction_result["confidence"],
            "prediction_proba": prediction_result["prediction_proba"],
            "important_features": prediction_result["important_features"],
            "yaml_preview": prediction_result["yaml_preview"],
            "extracted_features": prediction_result["extracted_features"],
            "timestamp": prediction_doc["timestamp"].isoformat(),
            "recommendations": generate_recommendations(prediction_result)
        }
        
        logger.info(f"Prediction completed: {prediction_result['status']} ({prediction_result['confidence']:.3f})")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process YAML file: {str(e)}"
        )


@router.get("/history", response_model=List[Dict[str, Any]])
async def get_prediction_history(
    current_user: User = Depends(get_current_user),
    limit: int = 50,
    skip: int = 0
):
    """
    Get prediction history for the current user
    """
    try:
        db = get_database()
        
        # Query predictions for current user
        cursor = db.predictions.find(
            {"user_id": current_user.id}
        ).sort("timestamp", -1).skip(skip).limit(limit)
        
        predictions = []
        async for doc in cursor:
            predictions.append({
                "id": str(doc["_id"]),
                "filename": doc["filename"],
                "status": doc["status"],
                "confidence": doc["confidence"],
                "timestamp": doc["timestamp"].isoformat(),
                "important_features": doc.get("important_features", []),
                "extracted_features": doc.get("extracted_features", {})
            })
        
        logger.info(f"Retrieved {len(predictions)} predictions for user: {current_user.email}")
        return predictions
        
    except Exception as e:
        logger.error(f"Error retrieving history: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve prediction history"
        )


@router.get("/history/{prediction_id}", response_model=Dict[str, Any])
async def get_prediction_details(
    prediction_id: str,
    current_user: User = Depends(get_current_user)
):
    """
    Get detailed information about a specific prediction
    """
    try:
        db = get_database()
        
        # Find prediction by ID and user
        prediction = await db.predictions.find_one({
            "_id": prediction_id,
            "user_id": current_user.id
        })
        
        if not prediction:
            raise HTTPException(
                status_code=404,
                detail="Prediction not found"
            )
        
        # Prepare detailed response
        response = {
            "id": str(prediction["_id"]),
            "filename": prediction["filename"],
            "status": prediction["status"],
            "confidence": prediction["confidence"],
            "prediction_proba": prediction["prediction_proba"],
            "important_features": prediction["important_features"],
            "extracted_features": prediction["extracted_features"],
            "yaml_content": prediction["yaml_content"],
            "timestamp": prediction["timestamp"].isoformat(),
            "model_info": prediction.get("model_info", {}),
            "recommendations": generate_recommendations({
                "status": prediction["status"],
                "confidence": prediction["confidence"],
                "important_features": prediction["important_features"]
            })
        }
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving prediction details: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve prediction details"
        )


async def send_failure_notification(
    email: str, 
    name: str, 
    filename: str, 
    confidence: float, 
    important_features: List[Dict[str, Any]]
):
    """Send email notification for failure prediction"""
    try:
        subject = " CI/CD Pipeline Failure Predicted"
        
        features_text = "\n".join([
            f"• {feature['name']}: {feature['value']} ({feature['impact']} impact)"
            for feature in important_features[:5]
        ])
        
        content = f"""
Hi {name},

Our AI model has predicted that your CI/CD pipeline '{filename}' is likely to fail.

Prediction Details:
• Confidence: {confidence:.1%}
• Timestamp: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC

Key Features Analyzed:
{features_text}

Recommendations:
• Review your pipeline configuration
• Check for missing dependencies or test cases
• Ensure proper error handling and retry logic
• Consider adding caching to improve reliability

You can view detailed analysis and recommendations in your dashboard.

Best regards,
CI/CD Pipeline Predictor Team
        """
        
        await send_email(email, subject, content)
        logger.info(f"Failure notification sent to {email}")
        
    except Exception as e:
        logger.error(f"Failed to send failure notification: {e}")


def generate_recommendations(prediction_result: Dict[str, Any]) -> List[str]:
    """Generate recommendations based on prediction results"""
    recommendations = []
    
    status = prediction_result["status"]
    confidence = prediction_result["confidence"]
    features = prediction_result.get("important_features", [])
    
    if status == "Failure":
        recommendations.append("⚠️ High failure risk detected. Consider reviewing your pipeline configuration.")
        
        # Check for missing important features
        feature_names = [f["name"] for f in features]
        
        if "Testing Suite" not in feature_names:
            recommendations.append("🧪 Add comprehensive testing to improve pipeline reliability.")
            
        if "Caching Strategy" not in feature_names:
            recommendations.append("💾 Implement caching to reduce build times and failure rates.")
            
        if "Retry Logic" not in feature_names:
            recommendations.append("🔄 Add retry mechanisms for flaky steps.")
            
        if "Docker Integration" not in feature_names:
            recommendations.append("🐳 Consider containerizing your application for consistency.")
            
        if confidence > 0.8:
            recommendations.append("🔴 Very high failure confidence - immediate action recommended.")
        elif confidence > 0.6:
            recommendations.append("🟡 Moderate failure risk - review and test thoroughly.")
    
    else:
        recommendations.append("✅ Pipeline looks good! Low failure risk detected.")
        
        if confidence < 0.7:
            recommendations.append("💡 Consider adding more robust testing and error handling for higher confidence.")
    
    # General recommendations
    recommendations.append("📊 Monitor your pipeline metrics and adjust based on actual performance.")
    recommendations.append("🔍 Review failed predictions to improve your pipeline over time.")
    
    return recommendations
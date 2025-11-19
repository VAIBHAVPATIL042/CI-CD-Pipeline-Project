from fastapi import APIRouter, HTTPException, Depends, status, UploadFile, File, BackgroundTasks
from typing import List, Optional
import pandas as pd
import io
from datetime import datetime

from app.models.schemas import (
    PredictionRequest, PredictionResponse, Prediction, TrainingRequest, 
    TrainingLog, User, MessageResponse, DatasetUpload
)
from app.api.auth import get_current_user
from app.core.database import get_database
from app.services.ml_service import ml_service, predict_text, get_model_status, train_model
from app.services.notification_service import create_notification
from app.services.email_service import send_email, create_training_complete_html

router = APIRouter()


async def train_model_background(
    user_id, 
    dataset_name: str, 
    texts: List[str], 
    labels: List[str],
    training_log_id
):
    """Background task for model training"""
    db = await get_database()
    
    try:
        # Update training status
        await db.training_logs.update_one(
            {"_id": training_log_id},
            {"$set": {"status": "training"}}
        )
        
        # Train model
        results = await train_model(texts, labels)
        
        # Update training log with results
        await db.training_logs.update_one(
            {"_id": training_log_id},
            {"$set": {
                "status": "completed",
                "accuracy": results['accuracy'],
                "precision": results['precision'],
                "recall": results['recall'],
                "f1_score": results['f1_score']
            }}
        )
        
        # Get user info
        user = await db.users.find_one({"_id": user_id})
        if user:
            # Send completion notification
            await create_notification(
                user_id=user_id,
                title="Model Training Completed",
                message=f"Your model training for dataset '{dataset_name}' has completed successfully with {results['accuracy']:.2%} accuracy!",
                notification_type="success"
            )
            
            # Send email notification
            html_content = create_training_complete_html(
                user['name'], 
                dataset_name, 
                results['accuracy']
            )
            await send_email(
                to_email=user['email'],
                subject="Model Training Completed Successfully!",
                content=f"Your model training for dataset '{dataset_name}' has completed with {results['accuracy']:.2%} accuracy.",
                html_content=html_content
            )
        
    except Exception as e:
        # Update training log with error
        await db.training_logs.update_one(
            {"_id": training_log_id},
            {"$set": {
                "status": "failed",
                "error_message": str(e)
            }}
        )
        
        # Send error notification
        await create_notification(
            user_id=user_id,
            title="Model Training Failed",
            message=f"Training for dataset '{dataset_name}' failed: {str(e)}",
            notification_type="error"
        )


@router.post("/predict", response_model=dict)
async def predict_text(
    prediction_request: PredictionRequest,
    current_user: User = Depends(get_current_user)
):
    """Make a text prediction"""
    try:
        # Make prediction
        result = await predict_text(prediction_request.text)
        
        if not result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Model prediction failed"
            )
        
        # Save prediction to database
        db = await get_database()
        prediction_data = {
            "user_id": current_user.id,
            "text": prediction_request.text,
            "prediction": result['prediction'],
            "confidence": result['confidence'],
            "processing_time": result['processing_time'],
            "timestamp": datetime.utcnow()
        }
        
        prediction_result = await db.predictions.insert_one(prediction_data)
        
        # Create notification for prediction
        await create_notification(
            user_id=current_user.id,
            title="New Prediction Made",
            message=f"Text classified as '{result['prediction']}' with {result['confidence']:.2%} confidence",
            notification_type="info"
        )
        
        return {
            "id": str(prediction_result.inserted_id),
            "prediction": result['prediction'],
            "confidence": result['confidence'],
            "processing_time": result['processing_time'],
            "timestamp": datetime.utcnow(),
            "all_probabilities": result.get('all_probabilities', {})
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(e)}"
        )


@router.post("/upload-dataset")
async def upload_dataset(
    background_tasks: BackgroundTasks,
    dataset_name: str,
    file: UploadFile = File(...),
    text_column: str = "text",
    label_column: str = "label",
    current_user: User = Depends(get_current_user)
):
    """Upload dataset and trigger model training"""
    
    # Validate file type
    if not file.filename.endswith(('.csv', '.xlsx')):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV and Excel files are supported"
        )
    
    try:
        # Read file content
        content = await file.read()
        
        # Parse data based on file type
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.StringIO(content.decode('utf-8')))
        else:  # Excel file
            df = pd.read_excel(io.BytesIO(content))
        
        # Validate required columns
        if text_column not in df.columns or label_column not in df.columns:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Required columns '{text_column}' and '{label_column}' not found in file"
            )
        
        # Clean data
        df = df.dropna(subset=[text_column, label_column])
        
        if len(df) < 10:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Dataset must contain at least 10 valid samples"
            )
        
        # Extract texts and labels
        texts = df[text_column].astype(str).tolist()
        labels = df[label_column].astype(str).tolist()
        
        # Create training log
        db = await get_database()
        training_log_data = {
            "user_id": current_user.id,
            "dataset_name": dataset_name,
            "status": "pending",
            "date": datetime.utcnow()
        }
        
        training_result = await db.training_logs.insert_one(training_log_data)
        
        # Start background training
        background_tasks.add_task(
            train_model_background,
            current_user.id,
            dataset_name,
            texts,
            labels,
            training_result.inserted_id
        )
        
        # Create notification
        await create_notification(
            user_id=current_user.id,
            title="Dataset Upload Successful",
            message=f"Dataset '{dataset_name}' uploaded successfully. Training started with {len(texts)} samples.",
            notification_type="success"
        )
        
        return {
            "message": "Dataset uploaded successfully, training started",
            "training_id": str(training_result.inserted_id),
            "dataset_name": dataset_name,
            "samples_count": len(texts),
            "classes": list(set(labels))
        }
        
    except pd.errors.EmptyDataError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty or invalid"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process dataset: {str(e)}"
        )


@router.get("/model/status")
async def get_model_status():
    """Get current model status and information"""
    return await get_model_status()


@router.get("/history")
async def get_prediction_history(
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user)
):
    """Get user's prediction history"""
    db = await get_database()
    
    # Get predictions with pagination
    cursor = db.predictions.find({"user_id": current_user.id}) \
        .sort("timestamp", -1) \
        .skip(offset) \
        .limit(limit)
    
    predictions = await cursor.to_list(length=limit)
    
    # Get total count
    total = await db.predictions.count_documents({"user_id": current_user.id})
    
    # Format response
    formatted_predictions = []
    for pred in predictions:
        formatted_predictions.append({
            "id": str(pred["_id"]),
            "text": pred["text"][:100] + "..." if len(pred["text"]) > 100 else pred["text"],
            "prediction": pred["prediction"],
            "confidence": pred["confidence"],
            "timestamp": pred["timestamp"]
        })
    
    return {
        "predictions": formatted_predictions,
        "total": total,
        "limit": limit,
        "offset": offset
    }


@router.get("/training-logs")
async def get_training_logs(
    current_user: User = Depends(get_current_user)
):
    """Get user's training logs"""
    db = await get_database()
    
    cursor = db.training_logs.find({"user_id": current_user.id}) \
        .sort("date", -1)
    
    logs = await cursor.to_list(length=100)
    
    # Format response
    formatted_logs = []
    for log in logs:
        formatted_logs.append({
            "id": str(log["_id"]),
            "dataset_name": log["dataset_name"],
            "status": log["status"],
            "accuracy": log.get("accuracy"),
            "precision": log.get("precision"),
            "recall": log.get("recall"),
            "f1_score": log.get("f1_score"),
            "error_message": log.get("error_message"),
            "date": log["date"]
        })
    
    return {"training_logs": formatted_logs}


@router.delete("/prediction/{prediction_id}")
async def delete_prediction(
    prediction_id: str,
    current_user: User = Depends(get_current_user)
):
    """Delete a prediction from history"""
    try:
        from bson import ObjectId
        prediction_obj_id = ObjectId(prediction_id)
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid prediction ID"
        )
    
    db = await get_database()
    result = await db.predictions.delete_one({
        "_id": prediction_obj_id,
        "user_id": current_user.id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prediction not found"
        )
    
    return {"message": "Prediction deleted successfully"}
"""
CI/CD Pipeline Failure Prediction Service
Loads trained model and provides prediction functionality
"""

import pickle
import joblib
import numpy as np
from typing import Dict, List, Any, Tuple
import os
import logging
from app.services.yaml_feature_extractor import YAMLFeatureExtractor, YAMLFeatures

logger = logging.getLogger(__name__)


class CICDPredictionService:
    """Service for predicting CI/CD pipeline success/failure using trained model"""
    
    def __init__(self):
        self.model = None
        self.tfidf = None
        self.numeric_cols = []
        self.categorical_cols = []
        self.label_encoders = {}
        self.model_metadata = None
        self.feature_extractor = YAMLFeatureExtractor()
        self.load_model()
    
    def load_model(self):
        """Load the pre-trained CI/CD failure prediction model"""
        try:
            # Load the trained CI/CD model using joblib
            model_path = os.path.join("ml_models", "cicd_failure_prediction_model.pkl")
            
            if not os.path.exists(model_path):
                logger.error(f"Trained CI/CD model not found at {model_path}")
                raise FileNotFoundError(f"CI/CD trained model not found. Please ensure cicd_failure_prediction_model.pkl exists in ml_models/")
                
            # Load model with joblib (trained model format)
            model_data = joblib.load(model_path)
            
            self.model = model_data['model']
            self.tfidf = model_data.get('tfidf')
            self.numeric_cols = model_data.get('numeric_cols', [])
            self.categorical_cols = model_data.get('categorical_cols', [])
            self.label_encoders = model_data.get('label_encoders', {})
            
            # Set metadata
            self.model_metadata = {
                'version': '1.0-trained',
                'model_type': type(self.model).__name__,
                'has_tfidf': self.tfidf is not None,
                'numeric_features': len(self.numeric_cols),
                'categorical_features': len(self.categorical_cols)
            }
            
            logger.info(f"✅ Trained CI/CD model loaded successfully: {self.model_metadata}")
            
        except Exception as e:
            logger.error(f"Failed to load trained model: {e}")
            raise
    
    def predict_pipeline_success(self, yaml_content: str) -> Dict[str, Any]:
        """
        Predict CI/CD pipeline success/failure from YAML content using trained model
        
        Args:
            yaml_content: Raw YAML file content as string
            
        Returns:
            Dictionary with prediction results
        """
        try:
            # Extract manual features first
            features = self.feature_extractor.extract_features(yaml_content)
            
            # Use the YAML content for TF-IDF transformation
            if self.tfidf:
                # TF-IDF produces 500 features
                tfidf_features = self.tfidf.transform([yaml_content]).toarray()
                
                # Manually extracted features (select specific 16 features to match training)
                manual_features = np.array([[
                    features.has_docker,
                    features.has_testing,
                    features.has_deployment,
                    features.num_stages,
                    features.num_jobs,
                    features.has_caching,
                    features.has_artifacts,
                    features.has_dependencies,
                    features.has_environment_vars,
                    features.has_secrets,
                    features.has_notifications,
                    features.has_manual_approval,
                    features.pipeline_complexity,
                    features.has_parallel_jobs,
                    features.has_conditional_steps,
                    features.total_steps
                ]])
                
                # Combine: 500 TF-IDF + 16 manual = 516 features total
                feature_array = np.hstack([tfidf_features, manual_features])
                
                logger.info(f"Features shape - TF-IDF: {tfidf_features.shape}, Manual: {manual_features.shape}, Combined: {feature_array.shape}")
            else:
                # Fallback: use only extracted features
                feature_array = features.to_array()
            
            # Make prediction
            prediction = self.model.predict(feature_array)[0]
            
            # Get prediction probabilities if available
            if hasattr(self.model, 'predict_proba'):
                prediction_proba = self.model.predict_proba(feature_array)[0]
                confidence = float(prediction_proba[prediction])
                proba_dict = {
                    "failure": float(prediction_proba[0]),
                    "success": float(prediction_proba[1])
                }
            else:
                confidence = 1.0
                proba_dict = {
                    "failure": 0.0 if prediction == 1 else 1.0,
                    "success": 1.0 if prediction == 1 else 0.0
                }
            
            # Determine status
            status = "Success" if prediction == 1 else "Failure"
            
            # Get important features for display
            important_features = self.feature_extractor.get_important_features(features)
            
            # Get YAML preview (first 500 chars)
            yaml_preview = yaml_content[:500] + "..." if len(yaml_content) > 500 else yaml_content
            
            result = {
                "status": status,
                "confidence": confidence,
                "prediction_proba": proba_dict,
                "important_features": important_features,
                "yaml_preview": yaml_preview,
                "extracted_features": {
                    "has_docker": features.has_docker,
                    "has_testing": features.has_testing,
                    "has_deployment": features.has_deployment,
                    "num_stages": features.num_stages,
                    "num_jobs": features.num_jobs,
                    "pipeline_complexity": features.pipeline_complexity,
                    "total_steps": features.total_steps
                },
                "model_info": self.model_metadata
            }
            
            logger.info(f"✅ CI/CD Prediction: {status} (confidence: {confidence:.3f})")
            return result
            
        except Exception as e:
            logger.error(f"Prediction failed: {e}")
            raise ValueError(f"Failed to process YAML: {str(e)}")
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about the loaded trained model"""
        return {
            "model_loaded": self.model is not None,
            "model_type": self.model_metadata.get('model_type', 'Unknown'),
            "has_tfidf": self.tfidf is not None,
            "numeric_features": len(self.numeric_cols),
            "categorical_features": len(self.categorical_cols),
            "metadata": self.model_metadata
        }


# Global service instance
prediction_service = CICDPredictionService()
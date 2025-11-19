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
    """Service for predicting CI/CD pipeline success/failure"""
    
    def __init__(self):
        self.model = None
        self.feature_names = None
        self.model_metadata = None
        self.feature_extractor = YAMLFeatureExtractor()
        self.load_model()
    
    def load_model(self):
        """Load the pre-trained model"""
        try:
            # Try to load existing model
            model_path = os.path.join("ml_models", "model.pkl")
            
            if not os.path.exists(model_path):
                logger.warning("Model not found, creating new one...")
                self.create_default_model()
                
            with open(model_path, 'rb') as f:
                model_data = pickle.load(f)
                
            self.model = model_data['model']
            self.feature_names = model_data['feature_names']
            self.model_metadata = {
                'version': model_data.get('version', '1.0'),
                'model_type': model_data.get('model_type', 'RandomForest'),
                'feature_count': model_data.get('feature_count', len(self.feature_names))
            }
            
            logger.info(f"✅ Model loaded successfully: {self.model_metadata}")
            
        except Exception as e:
            logger.error(f"Failed to load model: {e}")
            self.create_default_model()
    
    def create_default_model(self):
        """Create a default model if none exists"""
        try:
            from sklearn.ensemble import RandomForestClassifier
            import numpy as np
            
            # Feature names matching our extractor
            self.feature_names = [
                'has_docker', 'has_testing', 'has_deployment', 'num_stages', 'num_jobs',
                'has_caching', 'has_artifacts', 'has_dependencies', 'has_environment_vars',
                'has_secrets', 'has_notifications', 'has_manual_approval', 'pipeline_complexity',
                'has_parallel_jobs', 'has_matrix_builds', 'has_conditional_steps', 'total_steps',
                'has_timeout', 'has_retry', 'has_security_scan'
            ]
            
            # Create synthetic training data
            np.random.seed(42)
            n_samples = 500
            X = np.random.rand(n_samples, len(self.feature_names))
            
            # Create realistic labels based on features
            complexity_score = (
                X[:, 0] * 0.2 +  # has_docker
                X[:, 1] * 0.3 +  # has_testing
                X[:, 5] * 0.1 +  # has_caching
                X[:, 18] * 0.1   # has_retry
            )
            y = (complexity_score + np.random.normal(0, 0.1, n_samples) > 0.4).astype(int)
            
            # Train model
            self.model = RandomForestClassifier(n_estimators=50, random_state=42)
            self.model.fit(X, y)
            
            self.model_metadata = {
                'version': '1.0-default',
                'model_type': 'RandomForest',
                'feature_count': len(self.feature_names)
            }
            
            # Save the model
            os.makedirs("ml_models", exist_ok=True)
            model_data = {
                'model': self.model,
                'feature_names': self.feature_names,
                'feature_count': len(self.feature_names),
                'model_type': 'RandomForest',
                'version': '1.0-default'
            }
            
            with open("ml_models/model.pkl", 'wb') as f:
                pickle.dump(model_data, f)
                
            logger.info("✅ Default model created and saved")
            
        except Exception as e:
            logger.error(f"Failed to create default model: {e}")
            raise
    
    def predict_pipeline_success(self, yaml_content: str) -> Dict[str, Any]:
        """
        Predict CI/CD pipeline success/failure from YAML content
        
        Args:
            yaml_content: Raw YAML file content as string
            
        Returns:
            Dictionary with prediction results
        """
        try:
            # Extract features from YAML
            features = self.feature_extractor.extract_features(yaml_content)
            feature_array = features.to_array()
            
            # Make prediction
            prediction = self.model.predict(feature_array)[0]
            prediction_proba = self.model.predict_proba(feature_array)[0]
            
            # Get confidence (probability of predicted class)
            confidence = float(prediction_proba[prediction])
            
            # Determine status
            status = "Success" if prediction == 1 else "Failure"
            
            # Get important features for explanation
            important_features = self.feature_extractor.get_important_features(features)
            
            # Get YAML preview (first 500 chars)
            yaml_preview = yaml_content[:500] + "..." if len(yaml_content) > 500 else yaml_content
            
            result = {
                "status": status,
                "confidence": confidence,
                "prediction_proba": {
                    "failure": float(prediction_proba[0]),
                    "success": float(prediction_proba[1])
                },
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
            
            logger.info(f"Prediction made: {status} (confidence: {confidence:.3f})")
            return result
            
        except Exception as e:
            logger.error(f"Prediction failed: {e}")
            raise ValueError(f"Failed to process YAML: {str(e)}")
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about the loaded model"""
        return {
            "model_loaded": self.model is not None,
            "feature_count": len(self.feature_names) if self.feature_names else 0,
            "feature_names": self.feature_names,
            "metadata": self.model_metadata
        }


# Global service instance
prediction_service = CICDPredictionService()
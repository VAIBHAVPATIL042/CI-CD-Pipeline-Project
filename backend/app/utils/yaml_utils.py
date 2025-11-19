import yaml
import aiofiles
from pathlib import Path
from typing import Dict, Any, Optional
import logging
from datetime import datetime

from app.core.config import settings
from app.core.database import get_database
from bson import ObjectId

logger = logging.getLogger(__name__)


class YAMLManager:
    """Manage YAML configuration files"""
    
    def __init__(self):
        self.yaml_dir = Path(settings.YAML_CONFIG_PATH)
        self.yaml_dir.mkdir(parents=True, exist_ok=True)
    
    async def save_yaml(
        self, 
        user_id: ObjectId, 
        filename: str, 
        data: Dict[str, Any]
    ) -> bool:
        """Save YAML configuration to both file system and database"""
        try:
            # Convert data to YAML string
            yaml_content = yaml.dump(data, default_flow_style=False, sort_keys=False)
            
            # Save to file system
            file_path = self.yaml_dir / f"{user_id}_{filename}"
            async with aiofiles.open(file_path, 'w') as f:
                await f.write(yaml_content)
            
            # Save to database
            db = await get_database()
            yaml_doc = {
                "user_id": user_id,
                "filename": filename,
                "content": yaml_content,
                "created_at": datetime.utcnow()
            }
            
            # Upsert (update if exists, insert if not)
            await db.yaml_configs.replace_one(
                {"user_id": user_id, "filename": filename},
                yaml_doc,
                upsert=True
            )
            
            logger.info(f"YAML config saved: {filename} for user {user_id}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to save YAML config: {str(e)}")
            return False
    
    async def load_yaml(
        self, 
        user_id: ObjectId, 
        filename: str
    ) -> Optional[Dict[str, Any]]:
        """Load YAML configuration from database first, then file system"""
        try:
            # Try to load from database first
            db = await get_database()
            yaml_doc = await db.yaml_configs.find_one({
                "user_id": user_id,
                "filename": filename
            })
            
            if yaml_doc:
                return yaml.safe_load(yaml_doc["content"])
            
            # Fallback to file system
            file_path = self.yaml_dir / f"{user_id}_{filename}"
            if file_path.exists():
                async with aiofiles.open(file_path, 'r') as f:
                    content = await f.read()
                return yaml.safe_load(content)
            
            logger.warning(f"YAML config not found: {filename} for user {user_id}")
            return None
            
        except Exception as e:
            logger.error(f"Failed to load YAML config: {str(e)}")
            return None
    
    async def list_yaml_configs(self, user_id: ObjectId) -> list:
        """List all YAML configurations for a user"""
        try:
            db = await get_database()
            cursor = db.yaml_configs.find({"user_id": user_id})
            configs = await cursor.to_list(length=100)
            
            return [
                {
                    "filename": config["filename"],
                    "created_at": config["created_at"]
                }
                for config in configs
            ]
            
        except Exception as e:
            logger.error(f"Failed to list YAML configs: {str(e)}")
            return []
    
    async def delete_yaml(self, user_id: ObjectId, filename: str) -> bool:
        """Delete YAML configuration from both database and file system"""
        try:
            # Delete from database
            db = await get_database()
            result = await db.yaml_configs.delete_one({
                "user_id": user_id,
                "filename": filename
            })
            
            # Delete from file system
            file_path = self.yaml_dir / f"{user_id}_{filename}"
            if file_path.exists():
                file_path.unlink()
            
            logger.info(f"YAML config deleted: {filename} for user {user_id}")
            return result.deleted_count > 0
            
        except Exception as e:
            logger.error(f"Failed to delete YAML config: {str(e)}")
            return False


# Global YAML manager instance
yaml_manager = YAMLManager()


# Default YAML configurations
DEFAULT_MODEL_CONFIG = {
    "model": {
        "type": "XGBClassifier",
        "parameters": {
            "n_estimators": 200,
            "max_depth": 6,
            "learning_rate": 0.1,
            "subsample": 0.8,
            "colsample_bytree": 0.8,
            "random_state": 42
        }
    },
    "preprocessing": {
        "clean_text": True,
        "remove_stopwords": True,
        "min_word_length": 2,
        "max_features": 5000
    },
    "training": {
        "test_size": 0.2,
        "cross_validation": {
            "enabled": True,
            "folds": 5
        },
        "class_balancing": {
            "method": "SMOTEENN",
            "enabled": True
        }
    },
    "evaluation": {
        "metrics": ["accuracy", "precision", "recall", "f1_score"],
        "cross_validation_scoring": "accuracy"
    }
}

DEFAULT_TRAINING_STATUS = {
    "current_model": {
        "name": "default_model",
        "status": "not_trained",
        "last_trained": None,
        "accuracy": None,
        "dataset_info": {
            "name": None,
            "samples_count": None,
            "classes": []
        }
    },
    "training_history": [],
    "active_training": {
        "in_progress": False,
        "started_at": None,
        "dataset_name": None
    }
}

DEFAULT_USER_SETTINGS = {
    "preferences": {
        "theme": "dark",
        "language": "en",
        "timezone": "UTC"
    },
    "notifications": {
        "email": {
            "training_complete": True,
            "prediction_alerts": False,
            "weekly_summary": True
        },
        "push": {
            "training_complete": True,
            "prediction_alerts": False
        }
    },
    "api": {
        "rate_limit": {
            "predictions_per_minute": 100,
            "uploads_per_hour": 10
        }
    },
    "dashboard": {
        "default_view": "predictions",
        "items_per_page": 20,
        "show_confidence_scores": True
    }
}


async def initialize_user_configs(user_id: ObjectId):
    """Initialize default YAML configurations for a new user"""
    try:
        # Save default configurations
        await yaml_manager.save_yaml(user_id, "model_config.yml", DEFAULT_MODEL_CONFIG)
        await yaml_manager.save_yaml(user_id, "training_status.yml", DEFAULT_TRAINING_STATUS)
        await yaml_manager.save_yaml(user_id, "user_settings.yml", DEFAULT_USER_SETTINGS)
        
        logger.info(f"Default configurations initialized for user {user_id}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to initialize user configs: {str(e)}")
        return False


async def update_training_status(
    user_id: ObjectId, 
    status: str, 
    dataset_name: str = None,
    accuracy: float = None
):
    """Update training status in YAML config"""
    try:
        # Load current status
        current_status = await yaml_manager.load_yaml(user_id, "training_status.yml")
        if not current_status:
            current_status = DEFAULT_TRAINING_STATUS.copy()
        
        # Update status
        current_status["current_model"]["status"] = status
        current_status["current_model"]["last_trained"] = datetime.utcnow().isoformat()
        
        if dataset_name:
            current_status["current_model"]["dataset_info"]["name"] = dataset_name
        
        if accuracy:
            current_status["current_model"]["accuracy"] = accuracy
        
        # Update active training info
        if status == "training":
            current_status["active_training"]["in_progress"] = True
            current_status["active_training"]["started_at"] = datetime.utcnow().isoformat()
            current_status["active_training"]["dataset_name"] = dataset_name
        elif status in ["completed", "failed"]:
            current_status["active_training"]["in_progress"] = False
            current_status["active_training"]["started_at"] = None
            current_status["active_training"]["dataset_name"] = None
        
        # Save updated status
        await yaml_manager.save_yaml(user_id, "training_status.yml", current_status)
        
        return True
        
    except Exception as e:
        logger.error(f"Failed to update training status: {str(e)}")
        return False
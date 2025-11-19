import pandas as pd
import numpy as np
import re
import string
from typing import List, Tuple, Optional, Dict, Any
import pickle
import joblib
from pathlib import Path
import logging
from datetime import datetime

# ML Libraries
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
from xgboost import XGBClassifier
from imblearn.combine import SMOTEENN

# NLTK for text preprocessing
import nltk
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt', quiet=True)

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)

from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

from app.core.config import settings

logger = logging.getLogger(__name__)


class TextPreprocessor:
    """Handle text preprocessing pipeline"""
    
    def __init__(self):
        self.stop_words = set(stopwords.words('english'))
    
    def clean_text(self, text: str) -> str:
        """Clean and preprocess text"""
        if not isinstance(text, str):
            return ""
        
        # Convert to lowercase
        text = text.lower()
        
        # Remove URLs
        text = re.sub(r'http\S+|www.\S+', '', text)
        
        # Remove email addresses
        text = re.sub(r'\S+@\S+', '', text)
        
        # Remove special characters and digits (optional - keep letters and spaces)
        text = re.sub(r'[^a-zA-Z\s]', '', text)
        
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        
        return text
    
    def tokenize_and_remove_stopwords(self, text: str) -> List[str]:
        """Tokenize text and remove stopwords"""
        try:
            tokens = word_tokenize(text)
            return [token for token in tokens if token.lower() not in self.stop_words and len(token) > 2]
        except:
            # Fallback to simple split if NLTK fails
            return [word for word in text.split() if word.lower() not in self.stop_words and len(word) > 2]
    
    def preprocess(self, texts: List[str]) -> List[str]:
        """Preprocess a list of texts"""
        processed_texts = []
        for text in texts:
            cleaned = self.clean_text(text)
            tokens = self.tokenize_and_remove_stopwords(cleaned)
            processed_texts.append(' '.join(tokens))
        return processed_texts


class TextClassifierModel:
    """Main text classifier using XGBoost"""
    
    def __init__(self, model_dir: str = None):
        self.model_dir = Path(model_dir) if model_dir else Path(settings.MODEL_PATH)
        self.model_dir.mkdir(parents=True, exist_ok=True)
        
        self.preprocessor = TextPreprocessor()
        self.vectorizer = None
        self.label_encoder = None
        self.model = None
        self.is_trained = False
        
        # Model hyperparameters
        self.model_params = {
            'n_estimators': 200,
            'max_depth': 6,
            'learning_rate': 0.1,
            'subsample': 0.8,
            'colsample_bytree': 0.8,
            'random_state': 42,
            'n_jobs': -1
        }
    
    def prepare_data(self, texts: List[str], labels: List[str]) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare data for training"""
        # Preprocess texts
        processed_texts = self.preprocessor.preprocess(texts)
        
        # Initialize or fit vectorizer
        if self.vectorizer is None:
            self.vectorizer = TfidfVectorizer(
                max_features=5000,
                ngram_range=(1, 2),
                min_df=2,
                max_df=0.95,
                stop_words='english'
            )
            X = self.vectorizer.fit_transform(processed_texts)
        else:
            X = self.vectorizer.transform(processed_texts)
        
        # Initialize or fit label encoder
        if self.label_encoder is None:
            self.label_encoder = LabelEncoder()
            y = self.label_encoder.fit_transform(labels)
        else:
            y = self.label_encoder.transform(labels)
        
        return X.toarray(), y
    
    def train(self, texts: List[str], labels: List[str]) -> Dict[str, Any]:
        """Train the model"""
        logger.info("Starting model training...")
        start_time = datetime.now()
        
        try:
            # Prepare data
            X, y = self.prepare_data(texts, labels)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42, stratify=y
            )
            
            # Handle class imbalance with SMOTEENN
            logger.info("Handling class imbalance...")
            smote_enn = SMOTEENN(random_state=42)
            X_train_balanced, y_train_balanced = smote_enn.fit_resample(X_train, y_train)
            
            # Train model
            logger.info("Training XGBoost model...")
            self.model = XGBClassifier(**self.model_params)
            self.model.fit(X_train_balanced, y_train_balanced)
            
            # Evaluate model
            y_pred = self.model.predict(X_test)
            
            # Calculate metrics
            accuracy = accuracy_score(y_test, y_pred)
            precision = precision_score(y_test, y_pred, average='weighted', zero_division=0)
            recall = recall_score(y_test, y_pred, average='weighted', zero_division=0)
            f1 = f1_score(y_test, y_pred, average='weighted', zero_division=0)
            
            # Cross-validation score
            cv_scores = cross_val_score(self.model, X_train, y_train, cv=5, scoring='accuracy')
            cv_mean = cv_scores.mean()
            cv_std = cv_scores.std()
            
            self.is_trained = True
            training_time = (datetime.now() - start_time).total_seconds()
            
            logger.info(f"Model training completed in {training_time:.2f} seconds")
            logger.info(f"Accuracy: {accuracy:.4f}")
            
            # Save model
            self.save_model()
            
            return {
                'accuracy': accuracy,
                'precision': precision,
                'recall': recall,
                'f1_score': f1,
                'cv_mean': cv_mean,
                'cv_std': cv_std,
                'training_time': training_time,
                'n_samples': len(texts),
                'n_features': X.shape[1],
                'n_classes': len(self.label_encoder.classes_)
            }
            
        except Exception as e:
            logger.error(f"Training failed: {str(e)}")
            raise
    
    def predict(self, texts: List[str]) -> List[Dict[str, Any]]:
        """Make predictions"""
        if not self.is_trained:
            self.load_model()
        
        if not self.is_trained:
            raise ValueError("Model is not trained")
        
        start_time = datetime.now()
        
        # Preprocess texts
        processed_texts = self.preprocessor.preprocess(texts)
        
        # Vectorize
        X = self.vectorizer.transform(processed_texts).toarray()
        
        # Predict
        predictions = self.model.predict(X)
        probabilities = self.model.predict_proba(X)
        
        # Convert to labels
        predicted_labels = self.label_encoder.inverse_transform(predictions)
        
        processing_time = (datetime.now() - start_time).total_seconds()
        
        results = []
        for i, (text, label, probs) in enumerate(zip(texts, predicted_labels, probabilities)):
            results.append({
                'text': text,
                'prediction': label,
                'confidence': float(np.max(probs)),
                'all_probabilities': {
                    self.label_encoder.classes_[j]: float(prob) 
                    for j, prob in enumerate(probs)
                },
                'processing_time': processing_time / len(texts)
            })
        
        return results
    
    def predict_single(self, text: str) -> Dict[str, Any]:
        """Predict single text"""
        results = self.predict([text])
        return results[0] if results else None
    
    def save_model(self):
        """Save model components"""
        try:
            # Save model
            model_path = self.model_dir / 'model.pkl'
            joblib.dump(self.model, model_path)
            
            # Save vectorizer
            vectorizer_path = self.model_dir / 'tfidf.pkl'
            joblib.dump(self.vectorizer, vectorizer_path)
            
            # Save label encoder
            label_encoder_path = self.model_dir / 'label_encoder.pkl'
            joblib.dump(self.label_encoder, label_encoder_path)
            
            logger.info("Model saved successfully")
            
        except Exception as e:
            logger.error(f"Failed to save model: {str(e)}")
            raise
    
    def load_model(self):
        """Load model components"""
        try:
            model_path = self.model_dir / 'model.pkl'
            vectorizer_path = self.model_dir / 'tfidf.pkl'
            label_encoder_path = self.model_dir / 'label_encoder.pkl'
            
            if all(path.exists() for path in [model_path, vectorizer_path, label_encoder_path]):
                self.model = joblib.load(model_path)
                self.vectorizer = joblib.load(vectorizer_path)
                self.label_encoder = joblib.load(label_encoder_path)
                self.is_trained = True
                
                logger.info("Model loaded successfully")
                return True
            else:
                logger.warning("Model files not found")
                return False
                
        except Exception as e:
            logger.error(f"Failed to load model: {str(e)}")
            return False
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get model information"""
        if not self.is_trained:
            return {"status": "not_trained"}
        
        return {
            "status": "trained",
            "classes": list(self.label_encoder.classes_) if self.label_encoder else [],
            "n_features": self.vectorizer.max_features if self.vectorizer else 0,
            "model_params": self.model_params
        }


# Global model instance
text_classifier = TextClassifierModel()
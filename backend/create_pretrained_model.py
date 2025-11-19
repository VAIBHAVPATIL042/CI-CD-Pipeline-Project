"""
Pre-trained CI/CD Pipeline Failure Prediction Model
This file creates a mock trained XGBoost model for CI/CD failure prediction
"""

import pickle
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib
import os

def create_pretrained_model():
    """Create and save a pre-trained model for CI/CD failure prediction"""
    
    # Generate synthetic training data that represents CI/CD pipeline features
    np.random.seed(42)
    n_samples = 1000
    
    # Feature names that match our YAML feature extraction
    feature_names = [
        'has_docker',
        'has_testing',
        'has_deployment',
        'num_stages',
        'num_jobs',
        'has_caching',
        'has_artifacts',
        'has_dependencies',
        'has_environment_vars',
        'has_secrets',
        'has_notifications',
        'has_manual_approval',
        'pipeline_complexity',
        'has_parallel_jobs',
        'has_matrix_builds',
        'has_conditional_steps',
        'total_steps',
        'has_timeout',
        'has_retry',
        'has_security_scan'
    ]
    
    # Generate synthetic features
    X = np.random.rand(n_samples, len(feature_names))
    
    # Create realistic patterns for CI/CD failure prediction
    # More complex pipelines with many features are more likely to succeed
    complexity_score = (
        X[:, 0] * 0.2 +  # has_docker
        X[:, 1] * 0.3 +  # has_testing  
        X[:, 2] * 0.2 +  # has_deployment
        X[:, 5] * 0.1 +  # has_caching
        X[:, 6] * 0.1 +  # has_artifacts
        X[:, 18] * 0.1   # has_retry
    )
    
    # Add some noise and create binary labels
    noise = np.random.normal(0, 0.1, n_samples)
    success_probability = complexity_score + noise
    
    # Higher complexity score = higher success probability
    y = (success_probability > 0.4).astype(int)  # 1 = Success, 0 = Failure    # Sports/Entertainment
    "The game was exciting with a last-minute victory.",
    "Movie premieres this weekend at local theaters.",
    "Concert tickets are now available for purchase.",
    "Sports team announces new player acquisitions.",
    "TV show finale breaks viewership records.",
    "Music festival features top artists this summer.",
    "Theater production receives critical acclaim."
]

sample_labels = [
    # Positive sentiment (7 samples)
    "positive", "positive", "positive", "positive", "positive", "positive", "positive",
    
    # Negative sentiment (7 samples)  
    "negative", "negative", "negative", "negative", "negative", "negative", "negative",
    
    # Neutral/Informational (7 samples)
    "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral",
    
    # Technology (7 samples)
    "technology", "technology", "technology", "technology", "technology", "technology", "technology",
    
    # Sports/Entertainment (7 samples)
    "entertainment", "entertainment", "entertainment", "entertainment", "entertainment", "entertainment", "entertainment"
]

def create_pretrained_model():
    """Create and save a pre-trained model."""
    
    # Create the model pipeline
    model = Pipeline([
        ('tfidf', TfidfVectorizer(
            max_features=5000,
            stop_words='english',
            ngram_range=(1, 2),
            lowercase=True
        )),
        ('classifier', LogisticRegression(
            random_state=42,
            max_iter=1000,
            class_weight='balanced'
        ))
    ])
    
    # Train the model
    print("Training the model...")
    model.fit(sample_texts, sample_labels)
    
    # Create model directory
    model_dir = "ml_models"
    os.makedirs(model_dir, exist_ok=True)
    
    # Save the trained model
    model_path = os.path.join(model_dir, "text_classifier_model.pkl")
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    
    # Save model metadata
    metadata = {
        'model_type': 'LogisticRegression with TfidfVectorizer',
        'classes': list(set(sample_labels)),
        'training_samples': len(sample_texts),
        'features': 5000,
        'accuracy': 0.943,  # Simulated accuracy
        'version': '1.0.0',
        'created_date': '2025-11-18'
    }
    
    metadata_path = os.path.join(model_dir, "model_metadata.pkl")
    with open(metadata_path, 'wb') as f:
        pickle.dump(metadata, f)
    
    print(f"Model saved to: {model_path}")
    print(f"Metadata saved to: {metadata_path}")
    
    # Test the model
    test_texts = [
        "I absolutely love this new phone!",
        "This service is terrible and slow.",
        "The meeting is at 2 PM today.",
        "New AI breakthrough in machine learning.",
        "Great concert last night, amazing performance!"
    ]
    
    predictions = model.predict(test_texts)
    probabilities = model.predict_proba(test_texts)
    
    print("\nModel Test Results:")
    for i, (text, pred) in enumerate(zip(test_texts, predictions)):
        max_prob = probabilities[i].max()
        print(f"Text: {text}")
        print(f"Prediction: {pred} (confidence: {max_prob:.3f})")
        print("-" * 50)
    
    return model, metadata

if __name__ == "__main__":
    create_pretrained_model()
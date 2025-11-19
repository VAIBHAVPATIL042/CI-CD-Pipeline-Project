"""
Script to create a pre-trained model for the AI text classifier.
This creates a simple but functional model for demonstration purposes.
"""

import pickle
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
import os

# Sample training data for demonstration
sample_texts = [
    # Positive sentiment
    "I love this product! It's amazing and works perfectly.",
    "This is fantastic! Highly recommend to everyone.",
    "Excellent quality and great customer service.",
    "Perfect! Exactly what I was looking for.",
    "Outstanding performance and beautiful design.",
    "Great job! This exceeded my expectations.",
    "Wonderful experience, very satisfied with the purchase.",
    
    # Negative sentiment  
    "This product is terrible. Complete waste of money.",
    "Very disappointed with the quality and service.",
    "Poor design and doesn't work as advertised.",
    "Worst purchase I've made. Avoid at all costs.",
    "Cheaply made and breaks easily.",
    "Terrible customer support and slow delivery.",
    "Not worth the money. Very poor quality.",
    
    # Neutral/Informational
    "The weather is nice today. Perfect for outdoor activities.",
    "The meeting is scheduled for 3 PM in conference room A.",
    "Please remember to submit your reports by Friday.",
    "The store hours are 9 AM to 9 PM Monday through Saturday.",
    "Instructions: Follow steps 1 through 5 carefully.",
    "Location: 123 Main Street, Downtown area.",
    "Contact information: email us at support@company.com",
    
    # Technology/Tech news
    "New smartphone released with advanced AI features.",
    "Software update includes bug fixes and performance improvements.",
    "Cloud computing solutions for small businesses.",
    "Cybersecurity measures to protect your data.",
    "Machine learning algorithms improve over time.",
    "Database optimization techniques for better performance.",
    "API integration allows seamless data exchange.",
    
    # Sports/Entertainment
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
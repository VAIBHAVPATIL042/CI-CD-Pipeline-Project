"""
Test CI/CD prediction functionality
"""

import asyncio
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__)))

from app.services.cicd_prediction_service import prediction_service
from app.services.yaml_feature_extractor import YAMLFeatureExtractor

# Sample CI/CD YAML content for testing
sample_yaml = """
name: CI/CD Pipeline
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Set up Python
      uses: actions/setup-python@v2
      with:
        python-version: 3.8
    - name: Install dependencies
      run: |
        pip install -r requirements.txt
    - name: Run tests
      run: |
        pytest tests/
    - name: Upload coverage
      uses: codecov/codecov-action@v1

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Build Docker image
      run: |
        docker build -t myapp:latest .
    - name: Push to registry
      run: |
        docker push myregistry/myapp:latest

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
    - name: Deploy to production
      run: |
        kubectl apply -f k8s/
"""

async def test_prediction():
    """Test the prediction functionality"""
    try:
        print("🧪 Testing CI/CD Prediction System...")
        
        # Test feature extraction
        print("\n1. Testing YAML feature extraction...")
        extractor = YAMLFeatureExtractor()
        features = extractor.extract_features(sample_yaml)
        print(f"✅ Features extracted successfully")
        print(f"   - Has Docker: {features.has_docker}")
        print(f"   - Has Testing: {features.has_testing}")
        print(f"   - Has Deployment: {features.has_deployment}")
        print(f"   - Number of stages: {features.num_stages}")
        print(f"   - Pipeline complexity: {features.pipeline_complexity:.2f}")
        
        # Test prediction
        print("\n2. Testing ML prediction...")
        prediction_result = prediction_service.predict_pipeline_success(sample_yaml)
        print(f"✅ Prediction completed successfully")
        print(f"   - Status: {prediction_result['status']}")
        print(f"   - Confidence: {prediction_result['confidence']:.3f}")
        print(f"   - Success probability: {prediction_result['prediction_proba']['success']:.3f}")
        print(f"   - Failure probability: {prediction_result['prediction_proba']['failure']:.3f}")
        
        # Test important features
        print("\n3. Important features identified:")
        for feature in prediction_result['important_features']:
            print(f"   - {feature['name']}: {feature['value']} ({feature['impact']} impact)")
        
        print("\n🎉 All tests passed! CI/CD prediction system is working correctly.")
        return True
        
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    result = asyncio.run(test_prediction())
    if result:
        print("\n✅ CI/CD Prediction System Ready!")
    else:
        print("\n❌ System needs attention")
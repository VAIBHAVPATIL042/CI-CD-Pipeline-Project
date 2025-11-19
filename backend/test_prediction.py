import requests
import json

# Test the CI/CD prediction endpoint
def test_prediction():
    # Read the test YAML file
    with open('test_cicd_yaml.yml', 'r') as f:
        yaml_content = f.read()
    
    # Test prediction endpoint
    url = 'http://localhost:8000/api/predict'
    
    # Create a test token (you'll need to signup/login first in production)
    headers = {
        'Authorization': 'Bearer test_token',
        'Content-Type': 'application/json'
    }
    
    data = {
        'yaml_content': yaml_content,
        'pipeline_name': 'Test CI/CD Pipeline'
    }
    
    try:
        response = requests.post(url, json=data, headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"\n✅ Prediction successful!")
            print(f"Success Probability: {result.get('success_probability', 'N/A')}")
            print(f"Confidence: {result.get('confidence', 'N/A')}")
            print(f"Risk Level: {result.get('risk_level', 'N/A')}")
        else:
            print(f"❌ Prediction failed: {response.text}")
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")

if __name__ == "__main__":
    test_prediction()
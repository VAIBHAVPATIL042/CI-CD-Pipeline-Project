#!/usr/bin/env python3
"""
Test signup and login via API endpoints
"""
import requests
import json
import time

API_BASE = "http://localhost:8000"

def test_api_signup():
    """Test signup via API"""
    print("🧪 Testing API signup endpoint...")
    
    # Test data
    signup_data = {
        "name": "API Test User",
        "email": "apitest@example.com",
        "password": "Test@123456"
    }
    
    try:
        # Test signup
        print(f"📤 Sending signup request to {API_BASE}/auth/signup")
        response = requests.post(
            f"{API_BASE}/auth/signup",
            json=signup_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"📥 Response status: {response.status_code}")
        print(f"📥 Response content: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Signup successful!")
            print(f"   🎫 Access token: {data.get('access_token', 'N/A')[:20]}...")
            print(f"   👤 User: {data.get('user', {})}")
            
            # Test login
            print("\n🧪 Testing login endpoint...")
            login_data = {
                "email": signup_data["email"],
                "password": signup_data["password"]
            }
            
            login_response = requests.post(
                f"{API_BASE}/auth/login",
                json=login_data,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"📥 Login response status: {login_response.status_code}")
            print(f"📥 Login response: {login_response.text}")
            
            if login_response.status_code == 200:
                print(" Login successful!")
                return True
            else:
                print(" Login failed!")
                return False
        else:
            print(f" Signup failed: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print(" Connection error - make sure the backend server is running on http://localhost:8000")
        return False
    except Exception as e:
        print(f" Error: {e}")
        return False

if __name__ == "__main__":
    print(" Testing CI/CD Text Classifier API Authentication")
    print("=" * 50)
    
    result = test_api_signup()
    
    print("\n" + "=" * 50)
    if result:
        print(" API Authentication test PASSED!")
        print(" Both signup and login are working correctly")
    else:
        print(" API Authentication test FAILED!")
        print("  Please check the backend server and try again")
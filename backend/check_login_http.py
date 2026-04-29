import httpx
import sys

def test_login_http():
    url = "http://localhost:8000/api/v1/auth/login"
    print(f"Testing login at: {url}")
    
    try:
        response = httpx.post(
            url,
            data={"username": "admin", "password": "admin123"},
            headers={"content-type": "application/x-www-form-urlencoded"}
        )
        
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print("✅ Login Successful!")
            print(f"Token: {response.json().get('access_token', '')[:20]}...")
        else:
            print(f"❌ Login Failed: {response.text}")
            
    except httpx.ConnectError:
        print("❌ Connection Failed! Ensure the backend server is running on localhost:8000")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_login_http()

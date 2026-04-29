from app.database import init_db
from app.models.user import User
from app.utils.security import verify_password, get_password_hash, create_access_token
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from fastapi.testclient import TestClient
from app.main import app

def test_auth_direct():
    print("Testing direct password verification...")
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.username == "admin").first()
        if not user:
            print("❌ Admin user not found!")
            return
        
        print(f"User found: {user.username}")
        # Test password
        matches = verify_password("admin123", user.hashed_password)
        if matches:
            print("✅ Password verification successful!")
        else:
            print(f"❌ Password verification FAILED. stored: {user.hashed_password}")
            
    finally:
        db.close()

def test_api_login():
    print("\nTesting API /token endpoint...")
    client = TestClient(app)
    response = client.post(
        "/api/v1/login/access-token",
        data={"username": "admin", "password": "admin123"},
        headers={"content-type": "application/x-www-form-urlencoded"}
    )
    
    if response.status_code == 200:
        print("✅ API Login successful!")
        print(f"Token: {response.json()['access_token'][:10]}...")
    else:
        print(f"❌ API Login FAILED: {response.status_code}")
        print(response.json())

if __name__ == "__main__":
    test_auth_direct()
    test_api_login()

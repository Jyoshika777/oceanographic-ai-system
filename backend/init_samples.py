from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.models.user import User
from app.models.oceanographic import OceanographicData
from app.models.fisheries import FisheriesData
from app.models.taxonomy import Taxonomy
from app.models.otolith import Otolith
from app.models.edna import EDna
from app.database import Base
from app.utils.security import get_password_hash
import os

# Ensure we are using SQLite
print(f"Using database: {settings.DATABASE_URL}")

if "sqlite" in settings.DATABASE_URL:
    engine = create_engine(
        settings.DATABASE_URL, connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(settings.DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db_with_samples():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created.")

    db = SessionLocal()
    try:
        # Check if users exist
        if db.query(User).count() > 0:
            print("Users already exist. Skipping sample data creation.")
            return

        print("Creating sample users...")
        
        users = [
            {
                "email": "admin@cmlre.gov.in",
                "username": "admin",
                "password": "admin123", # documented below
                "role": "admin",
                "full_name": "System Administrator",
                "organization": "CMLRE"
            },
            {
                "email": "scientist@cmlre.gov.in",
                "username": "scientist",
                "password": "scientist123",
                "role": "scientist",
                "full_name": "Senior Scientist",
                "organization": "CMLRE"
            },
            {
                "email": "researcher@university.edu",
                "username": "researcher",
                "password": "researcher123",
                "role": "researcher",
                "full_name": "John Doe",
                "organization": "Marine University"
            },
             {
                "email": "guest@public.com",
                "username": "guest",
                "password": "guest123",
                "role": "public",
                "full_name": "Guest User",
                "organization": "Public"
            }
        ]

        for user_data in users:
            user = User(
                email=user_data["email"],
                username=user_data["username"],
                hashed_password=get_password_hash(user_data["password"]),
                role=user_data["role"],
                full_name=user_data["full_name"],
                organization=user_data["organization"]
            )
            db.add(user)
        
        db.commit()
        print("Sample users created successfully.")
        
        # Save credentials to a file for the user
        with open("CREDENTIALS.md", "w") as f:
            f.write("# User Credentials\n\n")
            f.write("| Role | Username | Password | Email |\n")
            f.write("|------|----------|----------|-------|\n")
            for user in users:
                f.write(f"| {user['role'].title()} | `{user['username']}` | `{user['password']}` | {user['email']} |\n")
        print("Credentials saved to backend/CREDENTIALS.md")

    except Exception as e:
        print(f"Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db_with_samples()

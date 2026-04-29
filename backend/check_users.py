from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "sqlite:///marine_platform.db"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def verify_users():
    db = SessionLocal()
    try:
        result = db.execute(text("SELECT id, email, username, role FROM users"))
        users = result.fetchall()
        print(f"Found {len(users)} users:")
        for user in users:
            print(f"ID: {user[0]}, Email: {user[1]}, Username: {user[2]}, Role: {user[3]}")
    except Exception as e:
        print(f"Error querying users: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    verify_users()

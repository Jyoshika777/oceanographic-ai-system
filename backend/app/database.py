from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

# PostgreSQL
if "sqlite" in settings.DATABASE_URL:
    engine = create_engine(
        settings.DATABASE_URL, connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """Dependency for getting PostgreSQL database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize PostgreSQL database tables"""
    from app.models.user import User
    from app.models.oceanographic import OceanographicData
    from app.models.fisheries import FisheriesData
    from app.models.taxonomy import Taxonomy
    from app.models.otolith import Otolith
    from app.models.edna import EDna
    
    Base.metadata.create_all(bind=engine)
    
    # Create default admin user
    db = SessionLocal()
    try:
        from app.utils.security import get_password_hash
        admin_user = db.query(User).filter(User.email == "admin@cmlre.gov.in").first()
        if not admin_user:
            admin_user = User(
                email="admin@cmlre.gov.in",
                username="admin",
                hashed_password=get_password_hash("admin123"),
                role="admin",
                full_name="System Administrator",
                organization="CMLRE"
            )
            db.add(admin_user)
            db.commit()
            print("Default admin user created: admin@cmlre.gov.in / admin123")
    except Exception as e:
        print(f"Error creating admin user: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    init_db()
    print("Database initialized successfully!")


from sqlalchemy import Column, Integer, String, Numeric, DateTime, ARRAY, JSON
from sqlalchemy.sql import func
from app.database import Base


class Otolith(Base):
    __tablename__ = "otolith"
    
    id = Column(Integer, primary_key=True, index=True)
    specimen_id = Column(String(100), nullable=False, index=True)
    species_name = Column(String(255), index=True)
    image_path = Column(String(500))
    
    # Morphometric features stored as JSON
    morphometric_features = Column(JSON)
    
    classification_result = Column(String(255))
    confidence_score = Column(Numeric(5, 4))  # 0.0000 to 1.0000
    uploaded_by = Column(String(100))
    created_at = Column(DateTime(timezone=True), server_default=func.now())


from sqlalchemy import Column, Integer, String, Text, DateTime, JSON
from sqlalchemy.sql import func
from app.database import Base


class Taxonomy(Base):
    __tablename__ = "taxonomy"
    
    id = Column(Integer, primary_key=True, index=True)
    species_name = Column(String(255), nullable=False, index=True)
    species_code = Column(String(50), index=True)
    kingdom = Column(String(100))
    phylum = Column(String(100))
    class_name = Column(String(100))  # 'class' is reserved in Python
    order = Column(String(100))
    family = Column(String(100))
    genus = Column(String(100))
    description = Column(Text)
    distribution = Column(JSON)  # Array of strings stored as JSON
    habitat = Column(String(255))
    conservation_status = Column(String(100))
    images = Column(JSON)  # Array of image paths stored as JSON
    data_metadata = Column("metadata", JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


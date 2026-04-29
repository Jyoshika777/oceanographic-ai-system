from sqlalchemy import Column, Integer, String, Numeric, Date, DateTime, JSON, ARRAY
from sqlalchemy.sql import func
from app.database import Base


class EDna(Base):
    __tablename__ = "edna"
    
    id = Column(Integer, primary_key=True, index=True)
    sample_id = Column(String(100), nullable=False, index=True)
    station_id = Column(String(100), index=True)
    latitude = Column(Numeric(10, 8))
    longitude = Column(Numeric(11, 8))
    sample_date = Column(Date, nullable=False, index=True)
    sequence_file_path = Column(String(500))
    sequence_type = Column(String(50))  # FASTA, FASTQ
    
    # Detected species stored as JSON array
    detected_species = Column(JSON)
    
    data_metadata = Column("metadata", JSON)
    uploaded_by = Column(String(100))
    created_at = Column(DateTime(timezone=True), server_default=func.now())


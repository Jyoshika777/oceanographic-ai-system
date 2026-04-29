from sqlalchemy import Column, Integer, String, Numeric, Date, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base


class FisheriesData(Base):
    __tablename__ = "fisheries_data"
    
    id = Column(Integer, primary_key=True, index=True)
    station_id = Column(String(100), index=True)
    latitude = Column(Numeric(10, 8), nullable=False)
    longitude = Column(Numeric(11, 8), nullable=False)
    species_name = Column(String(255), nullable=False, index=True)
    species_code = Column(String(50), index=True)
    abundance = Column(Integer)
    biomass_kg = Column(Numeric(10, 2))
    length_cm = Column(Numeric(6, 2))
    weight_g = Column(Numeric(8, 2))
    life_stage = Column(String(50))  # juvenile, adult, spawner
    sample_date = Column(Date, nullable=False, index=True)
    gear_type = Column(String(100))
    data_metadata = Column("metadata", JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    created_by = Column(Integer, ForeignKey("users.id"))
    
    creator = relationship("User", backref="fisheries_records")


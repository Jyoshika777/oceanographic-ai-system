from sqlalchemy import Column, Integer, String, Numeric, Date, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base


class OceanographicData(Base):
    __tablename__ = "oceanographic_data"
    
    id = Column(Integer, primary_key=True, index=True)
    station_id = Column(String(100), index=True)
    latitude = Column(Numeric(10, 8), nullable=False)
    longitude = Column(Numeric(11, 8), nullable=False)
    depth_m = Column(Numeric(10, 2))
    temperature_c = Column(Numeric(5, 2))
    salinity_psu = Column(Numeric(5, 2))
    dissolved_oxygen_mgl = Column(Numeric(6, 2))
    chlorophyll_a_mgl = Column(Numeric(8, 3))
    ph = Column(Numeric(4, 2))
    sample_date = Column(Date, nullable=False, index=True)
    data_metadata = Column("metadata", JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    created_by = Column(Integer, ForeignKey("users.id"))
    
    creator = relationship("User", backref="oceanographic_records")


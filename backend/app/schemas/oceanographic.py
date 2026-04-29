from pydantic import BaseModel, Field, computed_field
from typing import Optional, Dict, Any
from datetime import date, datetime
from decimal import Decimal


class OceanographicDataBase(BaseModel):
    station_id: Optional[str] = None
    latitude: Decimal = Field(..., ge=-90, le=90)
    longitude: Decimal = Field(..., ge=-180, le=180)
    depth_m: Optional[Decimal] = None
    temperature_c: Optional[Decimal] = None
    salinity_psu: Optional[Decimal] = None
    dissolved_oxygen_mgl: Optional[Decimal] = None
    chlorophyll_a_mgl: Optional[Decimal] = None
    ph: Optional[Decimal] = None
    sample_date: date
    metadata: Optional[Dict[str, Any]] = None


class OceanographicDataCreate(OceanographicDataBase):
    pass


class OceanographicDataUpdate(BaseModel):
    station_id: Optional[str] = None
    latitude: Optional[Decimal] = Field(None, ge=-90, le=90)
    longitude: Optional[Decimal] = Field(None, ge=-180, le=180)
    depth_m: Optional[Decimal] = None
    temperature_c: Optional[Decimal] = None
    salinity_psu: Optional[Decimal] = None
    dissolved_oxygen_mgl: Optional[Decimal] = None
    chlorophyll_a_mgl: Optional[Decimal] = None
    ph: Optional[Decimal] = None
    sample_date: Optional[date] = None
    metadata: Optional[Dict[str, Any]] = None


class OceanographicDataResponse(BaseModel):
    id: int
    station_id: Optional[str] = None
    latitude: Decimal
    longitude: Decimal
    depth_m: Optional[Decimal] = None
    temperature_c: Optional[Decimal] = None
    salinity_psu: Optional[Decimal] = None
    dissolved_oxygen_mgl: Optional[Decimal] = None
    chlorophyll_a_mgl: Optional[Decimal] = None
    ph: Optional[Decimal] = None
    sample_date: date
    metadata: Optional[Dict[str, Any]] = Field(None, alias="data_metadata")
    created_at: datetime
    created_by: Optional[int] = None
    
    class Config:
        from_attributes = True
        populate_by_name = True


from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import date, datetime
from decimal import Decimal


class FisheriesDataBase(BaseModel):
    station_id: Optional[str] = None
    latitude: Decimal = Field(..., ge=-90, le=90)
    longitude: Decimal = Field(..., ge=-180, le=180)
    species_name: str
    species_code: Optional[str] = None
    abundance: Optional[int] = None
    biomass_kg: Optional[Decimal] = None
    length_cm: Optional[Decimal] = None
    weight_g: Optional[Decimal] = None
    life_stage: Optional[str] = None
    sample_date: date
    gear_type: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class FisheriesDataCreate(FisheriesDataBase):
    pass


class FisheriesDataUpdate(BaseModel):
    station_id: Optional[str] = None
    latitude: Optional[Decimal] = Field(None, ge=-90, le=90)
    longitude: Optional[Decimal] = Field(None, ge=-180, le=180)
    species_name: Optional[str] = None
    species_code: Optional[str] = None
    abundance: Optional[int] = None
    biomass_kg: Optional[Decimal] = None
    length_cm: Optional[Decimal] = None
    weight_g: Optional[Decimal] = None
    life_stage: Optional[str] = None
    sample_date: Optional[date] = None
    gear_type: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class FisheriesDataResponse(BaseModel):
    id: int
    station_id: Optional[str] = None
    latitude: Decimal
    longitude: Decimal
    species_name: str
    species_code: Optional[str] = None
    abundance: Optional[int] = None
    biomass_kg: Optional[Decimal] = None
    length_cm: Optional[Decimal] = None
    weight_g: Optional[Decimal] = None
    life_stage: Optional[str] = None
    sample_date: date
    gear_type: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = Field(None, alias="data_metadata")
    created_at: datetime
    created_by: Optional[int] = None
    
    class Config:
        from_attributes = True
        populate_by_name = True


from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from decimal import Decimal


class MorphometricFeatures(BaseModel):
    length_mm: Optional[Decimal] = None
    width_mm: Optional[Decimal] = None
    area_mm2: Optional[Decimal] = None
    perimeter_mm: Optional[Decimal] = None
    circularity: Optional[Decimal] = None
    cnn_features: Optional[List[float]] = None


class OtolithBase(BaseModel):
    specimen_id: str
    species_name: Optional[str] = None
    morphometric_features: Optional[MorphometricFeatures] = None


class OtolithCreate(OtolithBase):
    pass


class OtolithResponse(BaseModel):
    id: int
    specimen_id: str
    species_name: Optional[str] = None
    image_path: Optional[str] = None
    morphometric_features: Optional[Dict[str, Any]] = None  # Keep as dict for flexibility
    classification_result: Optional[str] = None
    confidence_score: Optional[float] = Field(None, ge=0, le=1)
    uploaded_by: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True
        populate_by_name = True


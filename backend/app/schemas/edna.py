from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import date, datetime
from decimal import Decimal


class DetectedSpecies(BaseModel):
    species_name: str
    confidence: float = Field(..., ge=0, le=1)
    sequence_match: Optional[str] = None


class EDnaBase(BaseModel):
    sample_id: str
    station_id: Optional[str] = None
    latitude: Optional[Decimal] = Field(None, ge=-90, le=90)
    longitude: Optional[Decimal] = Field(None, ge=-180, le=180)
    sample_date: date
    sequence_type: Optional[str] = None  # FASTA, FASTQ
    detected_species: Optional[List[DetectedSpecies]] = None
    metadata: Optional[Dict[str, Any]] = None


class EDnaCreate(EDnaBase):
    pass


class EDnaResponse(BaseModel):
    id: int
    sample_id: str
    station_id: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    sample_date: date
    sequence_file_path: Optional[str] = None
    sequence_type: Optional[str] = None
    detected_species: Optional[List[Dict[str, Any]]] = None
    metadata: Optional[Dict[str, Any]] = None
    uploaded_by: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True
        populate_by_name = True


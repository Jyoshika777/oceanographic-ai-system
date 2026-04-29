from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class TaxonomyBase(BaseModel):
    species_name: str
    species_code: Optional[str] = None
    kingdom: Optional[str] = None
    phylum: Optional[str] = None
    class_name: Optional[str] = None  # 'class' is reserved in Python
    order: Optional[str] = None
    family: Optional[str] = None
    genus: Optional[str] = None
    description: Optional[str] = None
    distribution: Optional[List[str]] = None
    habitat: Optional[str] = None
    conservation_status: Optional[str] = None
    images: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None


class TaxonomyCreate(TaxonomyBase):
    pass


class TaxonomyResponse(BaseModel):
    id: int
    species_name: str
    species_code: Optional[str] = None
    kingdom: Optional[str] = None
    phylum: Optional[str] = None
    class_name: Optional[str] = None
    order: Optional[str] = None
    family: Optional[str] = None
    genus: Optional[str] = None
    description: Optional[str] = None
    distribution: Optional[List[str]] = None
    habitat: Optional[str] = None
    conservation_status: Optional[str] = None
    images: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None
    created_at: datetime
    
    class Config:
        from_attributes = True
        populate_by_name = True
        
    @classmethod
    def from_orm_with_mapping(cls, obj):
        """Create response from ORM object with field mapping"""
        data = {
            "id": obj.id,
            "species_name": obj.species_name,
            "species_code": obj.species_code,
            "kingdom": obj.kingdom,
            "phylum": obj.phylum,
            "class_name": obj.class_name,
            "order": obj.order,
            "family": obj.family,
            "genus": obj.genus,
            "description": obj.description,
            "distribution": obj.distribution if obj.distribution else [],
            "habitat": obj.habitat,
            "conservation_status": obj.conservation_status,
            "images": obj.images if obj.images else [],
            "metadata": obj.data_metadata,  # Map data_metadata to metadata
            "created_at": obj.created_at,
        }
        return cls(**data)


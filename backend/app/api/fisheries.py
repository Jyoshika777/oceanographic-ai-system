from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from datetime import date
from app.database import get_db
from app.models.user import User
from app.models.fisheries import FisheriesData
from app.schemas.fisheries import (
    FisheriesDataCreate,
    FisheriesDataUpdate,
    FisheriesDataResponse
)
from app.services.auth import get_current_active_user, require_role
from app.services.ingestion import ingest_fisheries_csv
from app.utils.validators import validate_coordinates
import tempfile
import os

router = APIRouter(prefix="/fisheries", tags=["Fisheries Data"])


@router.post("/", response_model=FisheriesDataResponse, status_code=status.HTTP_201_CREATED)
def create_fisheries_data(
    data: FisheriesDataCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist", "researcher"]))
):
    """Create a new fisheries data record"""
    if not validate_coordinates(float(data.latitude), float(data.longitude)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid latitude or longitude"
        )
    
    record = FisheriesData(**data.dict(), created_by=current_user.id)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/", response_model=List[FisheriesDataResponse])
def get_fisheries_data(
    skip: int = 0,
    limit: int = 100,
    station_id: Optional[str] = None,
    species_name: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    min_lat: Optional[float] = None,
    max_lat: Optional[float] = None,
    min_lon: Optional[float] = None,
    max_lon: Optional[float] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get fisheries data with filters"""
    query = db.query(FisheriesData)
    
    if station_id:
        query = query.filter(FisheriesData.station_id == station_id)
    if species_name:
        query = query.filter(FisheriesData.species_name.ilike(f"%{species_name}%"))
    if start_date:
        query = query.filter(FisheriesData.sample_date >= start_date)
    if end_date:
        query = query.filter(FisheriesData.sample_date <= end_date)
    if min_lat:
        query = query.filter(FisheriesData.latitude >= min_lat)
    if max_lat:
        query = query.filter(FisheriesData.latitude <= max_lat)
    if min_lon:
        query = query.filter(FisheriesData.longitude >= min_lon)
    if max_lon:
        query = query.filter(FisheriesData.longitude <= max_lon)
    
    records = query.order_by(FisheriesData.sample_date.desc()).offset(skip).limit(limit).all()
    return records


@router.get("/species", response_model=List[str])
def get_species_list(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get list of all unique species"""
    species = db.query(FisheriesData.species_name).distinct().all()
    return [s[0] for s in species]


@router.get("/{record_id}", response_model=FisheriesDataResponse)
def get_fisheries_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific fisheries data record"""
    record = db.query(FisheriesData).filter(FisheriesData.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    return record


@router.put("/{record_id}", response_model=FisheriesDataResponse)
def update_fisheries_record(
    record_id: int,
    data: FisheriesDataUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Update a fisheries data record"""
    record = db.query(FisheriesData).filter(FisheriesData.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    
    update_data = data.dict(exclude_unset=True)
    if "latitude" in update_data or "longitude" in update_data:
        lat = update_data.get("latitude", record.latitude)
        lon = update_data.get("longitude", record.longitude)
        if not validate_coordinates(float(lat), float(lon)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid coordinates"
            )
    
    for key, value in update_data.items():
        setattr(record, key, value)
    
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_fisheries_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Delete a fisheries data record"""
    record = db.query(FisheriesData).filter(FisheriesData.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    db.delete(record)
    db.commit()
    return None


@router.post("/upload-csv", status_code=status.HTTP_201_CREATED)
def upload_fisheries_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Upload fisheries data from CSV file"""
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be a CSV"
        )
    
    with tempfile.NamedTemporaryFile(mode='wb', delete=False, suffix='.csv') as tmp_file:
        content = file.file.read()
        tmp_file.write(content)
        tmp_path = tmp_file.name
    
    try:
        result = ingest_fisheries_csv(tmp_path, db, current_user.id)
        return result
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


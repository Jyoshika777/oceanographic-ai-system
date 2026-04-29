from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime, date
from decimal import Decimal
from app.database import get_db
from app.models.user import User
from app.models.edna import EDna
from app.schemas.edna import EDnaCreate, EDnaResponse, DetectedSpecies
from app.services.auth import get_current_active_user, require_role
from app.config import settings
from app.utils.validators import sanitize_filename
import os
import shutil
from pathlib import Path

router = APIRouter(prefix="/edna", tags=["Molecular Biology & eDNA"])


@router.post("/", response_model=EDnaResponse, status_code=status.HTTP_201_CREATED)
def create_edna_record(
    data: EDnaCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist", "researcher"]))
):
    """Create a new eDNA record"""
    edna_dict = data.dict()
    edna_dict["uploaded_by"] = current_user.username
    record = EDna(**edna_dict)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.post("/upload-sequence", response_model=EDnaResponse, status_code=status.HTTP_201_CREATED)
def upload_edna_sequence(
    sample_id: str = Form(...),
    station_id: Optional[str] = Form(None),
    latitude: Optional[str] = Form(None),
    longitude: Optional[str] = Form(None),
    sample_date: Optional[date] = Form(None),
    sequence_type: str = Form("FASTA"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist", "researcher"]))
):
    """Upload eDNA sequence file"""
    try:
        # Convert empty strings to None and parse floats
        latitude_float = None
        if latitude and latitude.strip():
            try:
                latitude_float = float(latitude)
            except (ValueError, TypeError):
                latitude_float = None
        
        longitude_float = None
        if longitude and longitude.strip():
            try:
                longitude_float = float(longitude)
            except (ValueError, TypeError):
                longitude_float = None
        
        # Handle empty station_id
        station_id_clean = station_id.strip() if station_id and station_id.strip() else None
        # Create upload directory
        upload_dir = Path(settings.UPLOAD_DIR) / "sequences"
        upload_dir.mkdir(parents=True, exist_ok=True)
        
        # Sanitize and save filename
        safe_filename = sanitize_filename(file.filename)
        file_path = upload_dir / f"{sample_id}_{safe_filename}"
        
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Determine sequence type from filename if not provided
        if not sequence_type or sequence_type == "FASTA":
            file_ext = Path(file.filename).suffix.lower()
            if file_ext == '.fastq':
                sequence_type = "FASTQ"
            elif file_ext == '.txt':
                sequence_type = "TXT"
            else:
                sequence_type = "FASTA"
        
        # Create eDNA record
        edna_record = EDna(
            sample_id=sample_id,
            station_id=station_id_clean,
            latitude=latitude_float,
            longitude=longitude_float,
            sample_date=sample_date or datetime.now().date(),
            sequence_file_path=str(file_path),
            sequence_type=sequence_type,
            detected_species=[],  # Would be populated by sequence analysis in production
            uploaded_by=current_user.username
        )
        
        db.add(edna_record)
        db.commit()
        db.refresh(edna_record)
        
        # Convert to response format
        response_data = {
            "id": edna_record.id,
            "sample_id": edna_record.sample_id,
            "station_id": edna_record.station_id,
            "latitude": float(edna_record.latitude) if edna_record.latitude else None,
            "longitude": float(edna_record.longitude) if edna_record.longitude else None,
            "sample_date": edna_record.sample_date,
            "sequence_file_path": edna_record.sequence_file_path,
            "sequence_type": edna_record.sequence_type,
            "detected_species": edna_record.detected_species or [],
            "metadata": edna_record.data_metadata,
            "uploaded_by": edna_record.uploaded_by,
            "created_at": edna_record.created_at,
        }
        return EDnaResponse(**response_data)
    
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Clean up file on error
        if 'file_path' in locals() and os.path.exists(file_path):
            try:
                os.remove(file_path)
            except:
                pass
        import traceback
        error_msg = str(e)
        print(f"Error uploading eDNA sequence: {error_msg}")
        print(traceback.format_exc())
        
        # Return user-friendly error message
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error uploading sequence: {error_msg}"
        )


@router.get("/", response_model=List[EDnaResponse])
def get_edna_records(
    skip: int = 0,
    limit: int = 100,
    sample_id: Optional[str] = None,
    station_id: Optional[str] = None,
    species_name: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get eDNA records with filters"""
    query = db.query(EDna)
    
    if sample_id:
        query = query.filter(EDna.sample_id.ilike(f"%{sample_id}%"))
    if station_id:
        query = query.filter(EDna.station_id == station_id)
    if species_name:
        # Search in detected_species JSON field
        query = query.filter(EDna.detected_species.contains([{"species_name": species_name}]))
    if start_date:
        query = query.filter(EDna.sample_date >= start_date)
    if end_date:
        query = query.filter(EDna.sample_date <= end_date)
    
    records = query.order_by(EDna.created_at.desc()).offset(skip).limit(limit).all()
    
    # Convert to response format
    result = []
    for record in records:
        response_data = {
            "id": record.id,
            "sample_id": record.sample_id,
            "station_id": record.station_id,
            "latitude": float(record.latitude) if record.latitude else None,
            "longitude": float(record.longitude) if record.longitude else None,
            "sample_date": record.sample_date,
            "sequence_file_path": record.sequence_file_path,
            "sequence_type": record.sequence_type,
            "detected_species": record.detected_species or [],
            "metadata": record.data_metadata,
            "uploaded_by": record.uploaded_by,
            "created_at": record.created_at,
        }
        result.append(EDnaResponse(**response_data))
    
    return result


@router.get("/{record_id}", response_model=EDnaResponse)
def get_edna_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific eDNA record"""
    record = db.query(EDna).filter(EDna.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    
    response_data = {
        "id": record.id,
        "sample_id": record.sample_id,
        "station_id": record.station_id,
        "latitude": float(record.latitude) if record.latitude else None,
        "longitude": float(record.longitude) if record.longitude else None,
        "sample_date": record.sample_date,
        "sequence_file_path": record.sequence_file_path,
        "sequence_type": record.sequence_type,
        "detected_species": record.detected_species or [],
        "metadata": record.data_metadata,
        "uploaded_by": record.uploaded_by,
        "created_at": record.created_at,
    }
    return EDnaResponse(**response_data)


@router.put("/{record_id}/detected-species", response_model=EDnaResponse)
def update_detected_species(
    record_id: int,
    detected_species: List[DetectedSpecies],
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Update detected species for an eDNA record"""
    record = db.query(EDna).filter(EDna.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    
    species_list = [ds.dict() for ds in detected_species]
    record.detected_species = species_list
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_edna_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Delete an eDNA record"""
    record = db.query(EDna).filter(EDna.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    
    # Delete sequence file
    file_path = record.sequence_file_path
    if file_path and os.path.exists(file_path):
        os.remove(file_path)
    
    db.delete(record)
    db.commit()
    return None

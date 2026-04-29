from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from datetime import datetime
from app.database import get_db
from app.models.user import User
from app.models.otolith import Otolith
from app.schemas.otolith import OtolithCreate, OtolithResponse
from app.services.auth import get_current_active_user, require_role
from app.services.otolith_cnn import process_otolith_image
from app.config import settings
from app.utils.validators import sanitize_filename
import os
import shutil
from pathlib import Path

router = APIRouter(prefix="/otolith", tags=["Otolith Morphology"])


@router.post("/upload", response_model=OtolithResponse, status_code=status.HTTP_201_CREATED)
def upload_otolith_image(
    specimen_id: str,
    species_name: Optional[str] = None,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist", "researcher"]))
):
    """Upload and process an otolith image"""
    # Validate file type
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image"
        )
    
    # Create upload directory
    upload_dir = Path(settings.UPLOAD_DIR) / "images"
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Sanitize and save filename
    safe_filename = sanitize_filename(file.filename)
    file_path = upload_dir / f"{specimen_id}_{safe_filename}"
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Process image (extract features and classify)
    try:
        processing_result = process_otolith_image(str(file_path))
        
        if "error" in processing_result:
            os.remove(file_path)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Image processing failed: {processing_result['error']}"
            )
        
        # Extract results
        morphometric = processing_result.get("morphometric_features", {})
        classification = processing_result.get("classification", {})
        
        # Create database record
        otolith_record = Otolith(
            specimen_id=specimen_id,
            species_name=species_name or classification.get("predicted_species"),
            image_path=str(file_path),
            morphometric_features=morphometric,
            classification_result=classification.get("predicted_species"),
            confidence_score=classification.get("confidence", 0.0),
            uploaded_by=current_user.username
        )
        
        db.add(otolith_record)
        db.commit()
        db.refresh(otolith_record)
        
        # Convert to response format
        response_data = {
            "id": otolith_record.id,
            "specimen_id": otolith_record.specimen_id,
            "species_name": otolith_record.species_name,
            "image_path": otolith_record.image_path,
            "morphometric_features": otolith_record.morphometric_features,
            "classification_result": otolith_record.classification_result,
            "confidence_score": float(otolith_record.confidence_score) if otolith_record.confidence_score else None,
            "uploaded_by": otolith_record.uploaded_by,
            "created_at": otolith_record.created_at,
        }
        return OtolithResponse(**response_data)
    
    except Exception as e:
        # Clean up file on error
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Processing error: {str(e)}"
        )


@router.get("/", response_model=List[OtolithResponse])
def get_otolith_records(
    skip: int = 0,
    limit: int = 100,
    specimen_id: Optional[str] = None,
    species_name: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get otolith records with filters"""
    try:
        query = db.query(Otolith)
        
        if specimen_id:
            query = query.filter(Otolith.specimen_id.ilike(f"%{specimen_id}%"))
        if species_name:
            query = query.filter(Otolith.species_name.ilike(f"%{species_name}%"))
        
        records = query.order_by(Otolith.created_at.desc()).offset(skip).limit(limit).all()
        
        # Convert to response format
        result = []
        for record in records:
            # Handle morphometric_features - convert from JSON dict to proper format
            morph_features = None
            if record.morphometric_features:
                if isinstance(record.morphometric_features, dict):
                    morph_features = record.morphometric_features
                else:
                    morph_features = record.morphometric_features
            
            response_data = {
                "id": record.id,
                "specimen_id": record.specimen_id,
                "species_name": record.species_name,
                "image_path": record.image_path,
                "morphometric_features": morph_features,
                "classification_result": record.classification_result,
                "confidence_score": float(record.confidence_score) if record.confidence_score else None,
                "uploaded_by": record.uploaded_by,
                "created_at": record.created_at,
            }
            result.append(OtolithResponse(**response_data))
        
        return result
    except Exception as e:
        import traceback
        print(f"Error in get_otolith_records: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching otolith records: {str(e)}"
        )


@router.get("/{record_id}", response_model=OtolithResponse)
def get_otolith_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific otolith record"""
    record = db.query(Otolith).filter(Otolith.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    
    # Convert to response format
    response_data = {
        "id": record.id,
        "specimen_id": record.specimen_id,
        "species_name": record.species_name,
        "image_path": record.image_path,
        "morphometric_features": record.morphometric_features,
        "classification_result": record.classification_result,
        "confidence_score": float(record.confidence_score) if record.confidence_score else None,
        "uploaded_by": record.uploaded_by,
        "created_at": record.created_at,
    }
    return OtolithResponse(**response_data)


@router.get("/{record_id}/image")
def get_otolith_image(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get otolith image file"""
    record = db.query(Otolith).filter(Otolith.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    
    image_path = record.image_path
    if not image_path or not os.path.exists(image_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Image file not found"
        )
    
    return FileResponse(image_path)


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_otolith_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Delete an otolith record"""
    record = db.query(Otolith).filter(Otolith.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    
    # Delete image file
    image_path = record.image_path
    if image_path and os.path.exists(image_path):
        os.remove(image_path)
    
    db.delete(record)
    db.commit()
    return None

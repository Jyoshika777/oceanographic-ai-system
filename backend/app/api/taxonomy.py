from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from datetime import datetime
from app.database import get_db
from app.models.user import User
from app.models.taxonomy import Taxonomy
from app.schemas.taxonomy import TaxonomyCreate, TaxonomyResponse
from app.services.auth import get_current_active_user, require_role
from app.services.ingestion import ingest_taxonomy_json
import tempfile
import os

router = APIRouter(prefix="/taxonomy", tags=["Taxonomy"])


@router.post("/", response_model=TaxonomyResponse, status_code=status.HTTP_201_CREATED)
def create_taxonomy_record(
    data: TaxonomyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist", "researcher"]))
):
    """Create a new taxonomy record"""
    try:
        taxonomy_dict = data.dict()
        # Map metadata to data_metadata if present
        if 'metadata' in taxonomy_dict:
            taxonomy_dict['data_metadata'] = taxonomy_dict.pop('metadata')
        
        record = Taxonomy(**taxonomy_dict)
        db.add(record)
        db.commit()
        db.refresh(record)
        return TaxonomyResponse.from_orm_with_mapping(record)
    except Exception as e:
        db.rollback()
        import traceback
        print(f"Error creating taxonomy record: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error creating record: {str(e)}"
        )


@router.get("/", response_model=List[TaxonomyResponse])
def get_taxonomy_records(
    skip: int = 0,
    limit: int = 100,
    species_name: Optional[str] = None,
    family: Optional[str] = None,
    class_name: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get taxonomy records with filters"""
    try:
        query = db.query(Taxonomy)
        
        if species_name:
            query = query.filter(Taxonomy.species_name.ilike(f"%{species_name}%"))
        if family:
            query = query.filter(Taxonomy.family.ilike(f"%{family}%"))
        if class_name:
            query = query.filter(Taxonomy.class_name.ilike(f"%{class_name}%"))
        
        records = query.order_by(Taxonomy.species_name).offset(skip).limit(limit).all()
        
        # Convert to response format using the helper method
        result = [TaxonomyResponse.from_orm_with_mapping(record) for record in records]
        return result
    except Exception as e:
        import traceback
        print(f"Error in get_taxonomy_records: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching taxonomy records: {str(e)}"
        )


@router.get("/{record_id}", response_model=TaxonomyResponse)
def get_taxonomy_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific taxonomy record"""
    record = db.query(Taxonomy).filter(Taxonomy.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    return TaxonomyResponse.from_orm_with_mapping(record)


@router.put("/{record_id}", response_model=TaxonomyResponse)
def update_taxonomy_record(
    record_id: int,
    data: TaxonomyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Update a taxonomy record"""
    record = db.query(Taxonomy).filter(Taxonomy.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    
    update_data = data.dict(exclude_unset=True)
    # Map metadata to data_metadata if present
    if 'metadata' in update_data:
        update_data['data_metadata'] = update_data.pop('metadata')
    
    for key, value in update_data.items():
        setattr(record, key, value)
    
    db.commit()
    db.refresh(record)
    return TaxonomyResponse.from_orm_with_mapping(record)


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_taxonomy_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Delete a taxonomy record"""
    record = db.query(Taxonomy).filter(Taxonomy.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found"
        )
    db.delete(record)
    db.commit()
    return None


@router.post("/upload-json", status_code=status.HTTP_201_CREATED)
def upload_taxonomy_json(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "scientist"]))
):
    """Upload taxonomy data from JSON file"""
    if not file.filename.endswith('.json'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be a JSON"
        )
    
    with tempfile.NamedTemporaryFile(mode='wb', delete=False, suffix='.json') as tmp_file:
        content = file.file.read()
        tmp_file.write(content)
        tmp_path = tmp_file.name
    
    try:
        result = ingest_taxonomy_json(tmp_path, db, current_user.id)
        return result
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)

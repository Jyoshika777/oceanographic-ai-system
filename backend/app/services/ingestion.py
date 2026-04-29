import pandas as pd
import json
from typing import List, Dict, Any
from pathlib import Path
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.oceanographic import OceanographicData
from app.models.fisheries import FisheriesData
from app.utils.validators import validate_coordinates


def ingest_oceanographic_csv(file_path: str, db: Session, user_id: int) -> Dict[str, Any]:
    """Ingest oceanographic data from CSV file"""
    try:
        df = pd.read_csv(file_path)
        
        # Standardize column names (case-insensitive)
        df.columns = df.columns.str.lower().str.strip()
        
        # Map common column variations
        column_mapping = {
            'lat': 'latitude',
            'lon': 'longitude',
            'long': 'longitude',
            'temp': 'temperature_c',
            'temperature': 'temperature_c',
            'sal': 'salinity_psu',
            'salinity': 'salinity_psu',
            'do': 'dissolved_oxygen_mgl',
            'oxygen': 'dissolved_oxygen_mgl',
            'chl': 'chlorophyll_a_mgl',
            'chlorophyll': 'chlorophyll_a_mgl',
            'date': 'sample_date',
            'sampling_date': 'sample_date'
        }
        
        df = df.rename(columns=column_mapping)
        
        records_created = 0
        errors = []
        
        for _, row in df.iterrows():
            try:
                # Validate required fields
                if pd.isna(row.get('latitude')) or pd.isna(row.get('longitude')):
                    errors.append(f"Row {len(errors) + 1}: Missing coordinates")
                    continue
                
                if not validate_coordinates(float(row['latitude']), float(row['longitude'])):
                    errors.append(f"Row {len(errors) + 1}: Invalid coordinates")
                    continue
                
                # Parse date
                sample_date = pd.to_datetime(row.get('sample_date', datetime.now().date())).date()
                
                # Create record
                record = OceanographicData(
                    station_id=str(row.get('station_id', '')) if pd.notna(row.get('station_id')) else None,
                    latitude=float(row['latitude']),
                    longitude=float(row['longitude']),
                    depth_m=float(row['depth_m']) if pd.notna(row.get('depth_m')) else None,
                    temperature_c=float(row['temperature_c']) if pd.notna(row.get('temperature_c')) else None,
                    salinity_psu=float(row['salinity_psu']) if pd.notna(row.get('salinity_psu')) else None,
                    dissolved_oxygen_mgl=float(row['dissolved_oxygen_mgl']) if pd.notna(row.get('dissolved_oxygen_mgl')) else None,
                    chlorophyll_a_mgl=float(row['chlorophyll_a_mgl']) if pd.notna(row.get('chlorophyll_a_mgl')) else None,
                    ph=float(row['ph']) if pd.notna(row.get('ph')) else None,
                    sample_date=sample_date,
                    created_by=user_id
                )
                
                db.add(record)
                records_created += 1
            except Exception as e:
                errors.append(f"Row {len(errors) + 1}: {str(e)}")
        
        db.commit()
        
        return {
            "status": "success",
            "records_created": records_created,
            "errors": errors
        }
    except Exception as e:
        db.rollback()
        return {
            "status": "error",
            "message": str(e),
            "records_created": 0,
            "errors": [str(e)]
        }


def ingest_fisheries_csv(file_path: str, db: Session, user_id: int) -> Dict[str, Any]:
    """Ingest fisheries data from CSV file"""
    try:
        df = pd.read_csv(file_path)
        df.columns = df.columns.str.lower().str.strip()
        
        column_mapping = {
            'lat': 'latitude',
            'lon': 'longitude',
            'long': 'longitude',
            'species': 'species_name',
            'scientific_name': 'species_name',
            'abund': 'abundance',
            'biomass': 'biomass_kg',
            'length': 'length_cm',
            'weight': 'weight_g',
            'date': 'sample_date',
            'sampling_date': 'sample_date'
        }
        
        df = df.rename(columns=column_mapping)
        
        records_created = 0
        errors = []
        
        for _, row in df.iterrows():
            try:
                if pd.isna(row.get('latitude')) or pd.isna(row.get('longitude')):
                    errors.append(f"Row {len(errors) + 1}: Missing coordinates")
                    continue
                
                if pd.isna(row.get('species_name')):
                    errors.append(f"Row {len(errors) + 1}: Missing species name")
                    continue
                
                if not validate_coordinates(float(row['latitude']), float(row['longitude'])):
                    errors.append(f"Row {len(errors) + 1}: Invalid coordinates")
                    continue
                
                sample_date = pd.to_datetime(row.get('sample_date', datetime.now().date())).date()
                
                record = FisheriesData(
                    station_id=str(row.get('station_id', '')) if pd.notna(row.get('station_id')) else None,
                    latitude=float(row['latitude']),
                    longitude=float(row['longitude']),
                    species_name=str(row['species_name']),
                    species_code=str(row['species_code']) if pd.notna(row.get('species_code')) else None,
                    abundance=int(row['abundance']) if pd.notna(row.get('abundance')) else None,
                    biomass_kg=float(row['biomass_kg']) if pd.notna(row.get('biomass_kg')) else None,
                    length_cm=float(row['length_cm']) if pd.notna(row.get('length_cm')) else None,
                    weight_g=float(row['weight_g']) if pd.notna(row.get('weight_g')) else None,
                    life_stage=str(row['life_stage']) if pd.notna(row.get('life_stage')) else None,
                    sample_date=sample_date,
                    gear_type=str(row['gear_type']) if pd.notna(row.get('gear_type')) else None,
                    created_by=user_id
                )
                
                db.add(record)
                records_created += 1
            except Exception as e:
                errors.append(f"Row {len(errors) + 1}: {str(e)}")
        
        db.commit()
        
        return {
            "status": "success",
            "records_created": records_created,
            "errors": errors
        }
    except Exception as e:
        db.rollback()
        return {
            "status": "error",
            "message": str(e),
            "records_created": 0,
            "errors": [str(e)]
        }


def ingest_taxonomy_json(file_path: str, db, user_id: int) -> Dict[str, Any]:
    """Ingest taxonomy data from JSON file"""
    try:
        import json
        from app.models.taxonomy import Taxonomy
        
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # Handle both single object and array
        if isinstance(data, dict):
            data = [data]
        
        records_created = 0
        errors = []
        
        for item in data:
            try:
                # Map 'class' to 'class_name' if present
                if 'class' in item:
                    item['class_name'] = item.pop('class')
                
                # Map 'metadata' to 'data_metadata' if present
                if 'metadata' in item:
                    item['data_metadata'] = item.pop('metadata')
                
                # Ensure distribution and images are properly formatted
                if 'distribution' in item and isinstance(item['distribution'], list):
                    item['distribution'] = item['distribution']  # Keep as list, will be stored as JSON
                if 'images' in item and isinstance(item['images'], list):
                    item['images'] = item['images']  # Keep as list, will be stored as JSON
                
                # Create record - only include fields that exist in the model
                record_data = {
                    'species_name': item.get('species_name'),
                    'species_code': item.get('species_code'),
                    'kingdom': item.get('kingdom'),
                    'phylum': item.get('phylum'),
                    'class_name': item.get('class_name'),
                    'order': item.get('order'),
                    'family': item.get('family'),
                    'genus': item.get('genus'),
                    'description': item.get('description'),
                    'distribution': item.get('distribution'),
                    'habitat': item.get('habitat'),
                    'conservation_status': item.get('conservation_status'),
                    'images': item.get('images'),
                    'data_metadata': item.get('data_metadata'),
                }
                
                # Remove None values
                record_data = {k: v for k, v in record_data.items() if v is not None}
                
                record = Taxonomy(**record_data)
                db.add(record)
                records_created += 1
            except Exception as e:
                import traceback
                error_msg = f"Record {len(errors) + 1}: {str(e)}"
                errors.append(error_msg)
                print(f"Error creating taxonomy record: {error_msg}")
                print(traceback.format_exc())
        
        db.commit()
        
        return {
            "status": "success",
            "records_created": records_created,
            "errors": errors
        }
    except Exception as e:
        db.rollback()
        return {
            "status": "error",
            "message": str(e),
            "records_created": 0,
            "errors": [str(e)]
        }


from typing import Optional
from fastapi import APIRouter, Depends, Query
from datetime import date
from decimal import Decimal
from app.database import get_db
from app.models.user import User
from app.services.auth import get_current_active_user
from app.services.correlation import calculate_correlation_matrix
from app.services.clustering import cluster_species_by_environment
from app.services.predictions import predict_biodiversity_risk

router = APIRouter(prefix="/analytics", tags=["AI Analytics"])


@router.get("/correlation")
async def get_correlation_analysis(
    start_date: Optional[date] = Query(None, description="Start date for analysis"),
    end_date: Optional[date] = Query(None, description="End date for analysis"),
    min_lat: Optional[float] = Query(None, ge=-90, le=90, description="Minimum latitude"),
    max_lat: Optional[float] = Query(None, ge=-90, le=90, description="Maximum latitude"),
    min_lon: Optional[float] = Query(None, ge=-180, le=180, description="Minimum longitude"),
    max_lon: Optional[float] = Query(None, ge=-180, le=180, description="Maximum longitude"),
    db = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Calculate correlations between oceanographic parameters and fisheries metrics
    Returns Pearson and Spearman correlation coefficients with p-values
    """
    start_date_str = start_date.isoformat() if start_date else None
    end_date_str = end_date.isoformat() if end_date else None
    
    result = calculate_correlation_matrix(
        db,
        start_date=start_date_str,
        end_date=end_date_str,
        min_lat=min_lat,
        max_lat=max_lat,
        min_lon=min_lon,
        max_lon=max_lon
    )
    
    return result


@router.get("/clustering")
async def get_species_clustering(
    n_clusters: int = Query(5, ge=2, le=20, description="Number of clusters"),
    start_date: Optional[date] = Query(None, description="Start date for analysis"),
    end_date: Optional[date] = Query(None, description="End date for analysis"),
    db = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Cluster species based on their preferred oceanographic conditions
    Uses K-means clustering on multi-dimensional environmental features
    """
    start_date_str = start_date.isoformat() if start_date else None
    end_date_str = end_date.isoformat() if end_date else None
    
    result = cluster_species_by_environment(
        db,
        n_clusters=n_clusters,
        start_date=start_date_str,
        end_date=end_date_str
    )
    
    return result


@router.get("/biodiversity-risk")
async def get_biodiversity_risk_prediction(
    latitude: float = Query(..., ge=-90, le=90, description="Latitude"),
    longitude: float = Query(..., ge=-180, le=180, description="Longitude"),
    depth: Optional[float] = Query(None, description="Depth in meters"),
    db = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Predict biodiversity risk for a specific location
    Based on oceanographic conditions and historical patterns
    """
    result = predict_biodiversity_risk(
        db,
        latitude=latitude,
        longitude=longitude,
        depth=depth
    )
    
    return result


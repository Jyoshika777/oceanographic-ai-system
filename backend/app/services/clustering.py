import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Dict, List, Any, Optional
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from app.models.oceanographic import OceanographicData
from app.models.fisheries import FisheriesData


def cluster_species_by_environment(
    db: Session,
    n_clusters: int = 5,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
) -> Dict[str, Any]:
    """
    Cluster species based on their preferred oceanographic conditions
    """
    try:
        # Query fisheries data with oceanographic conditions
        fish_query = db.query(FisheriesData).join(
            OceanographicData,
            (FisheriesData.latitude == OceanographicData.latitude) &
            (FisheriesData.longitude == OceanographicData.longitude) &
            (FisheriesData.sample_date == OceanographicData.sample_date)
        )
        
        if start_date:
            fish_query = fish_query.filter(FisheriesData.sample_date >= start_date)
        if end_date:
            fish_query = fish_query.filter(FisheriesData.sample_date <= end_date)
        
        # Aggregate by species
        species_data = {}
        
        # Get species with oceanographic data
        # For intermediate level, use a simplified approach with pandas
        query = text("""
            SELECT 
                f.species_name,
                AVG(CAST(o.temperature_c AS FLOAT)) as avg_temp,
                AVG(CAST(o.salinity_psu AS FLOAT)) as avg_salinity,
                AVG(CAST(o.dissolved_oxygen_mgl AS FLOAT)) as avg_oxygen,
                AVG(CAST(o.chlorophyll_a_mgl AS FLOAT)) as avg_chlorophyll,
                AVG(CAST(f.latitude AS FLOAT)) as avg_lat,
                AVG(CAST(f.longitude AS FLOAT)) as avg_lon,
                COUNT(*) as observation_count
            FROM fisheries_data f
            INNER JOIN oceanographic_data o 
                ON ABS(CAST(f.latitude AS FLOAT) - CAST(o.latitude AS FLOAT)) < 0.1 
                AND ABS(CAST(f.longitude AS FLOAT) - CAST(o.longitude AS FLOAT)) < 0.1
                AND f.sample_date = o.sample_date
            WHERE f.abundance IS NOT NULL AND f.abundance > 0
            GROUP BY f.species_name
            HAVING COUNT(*) >= 3
        """)
        
        results = db.execute(query).fetchall()
        
        if len(results) < n_clusters:
            return {
                "status": "error",
                "message": f"Insufficient species with sufficient observations. Found {len(results)} species, but need at least {n_clusters} species. Each species needs at least 3 observations with matching oceanographic data. Please upload more fisheries and oceanographic data with overlapping locations and dates."
            }
        
        # Prepare data for clustering
        feature_data = []
        species_names = []
        
        for row in results:
            features = [
                float(row.avg_temp) if row.avg_temp else 0,
                float(row.avg_salinity) if row.avg_salinity else 0,
                float(row.avg_oxygen) if row.avg_oxygen else 0,
                float(row.avg_chlorophyll) if row.avg_chlorophyll else 0,
                float(row.avg_lat),
                float(row.avg_lon),
                0  # depth placeholder
            ]
            feature_data.append(features)
            species_names.append(row.species_name)
        
        X = np.array(feature_data)
        
        # Standardize features
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        # Perform K-means clustering
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        cluster_labels = kmeans.fit_predict(X_scaled)
        
        # Calculate cluster centers in original scale
        cluster_centers_scaled = kmeans.cluster_centers_
        cluster_centers = scaler.inverse_transform(cluster_centers_scaled)
        
        # Organize results by cluster
        clusters = {}
        for i in range(n_clusters):
            cluster_species = [species_names[j] for j in range(len(species_names)) if cluster_labels[j] == i]
            clusters[i] = {
                "species": cluster_species,
                "species_count": len(cluster_species),
                "center": {
                    "temperature_c": float(cluster_centers[i][0]),
                    "salinity_psu": float(cluster_centers[i][1]),
                    "oxygen_mgl": float(cluster_centers[i][2]),
                    "chlorophyll_mgl": float(cluster_centers[i][3]),
                    "latitude": float(cluster_centers[i][4]),
                    "longitude": float(cluster_centers[i][5]),
                    "depth_m": 0
                }
            }
        
        # PCA for visualization (2D)
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X_scaled)
        
        # Add PCA coordinates to species data
        species_cluster_data = []
        for j, species in enumerate(species_names):
            species_cluster_data.append({
                "species_name": species,
                "cluster": int(cluster_labels[j]),
                "pca_x": float(X_pca[j][0]),
                "pca_y": float(X_pca[j][1])
            })
        
        return {
            "status": "success",
            "n_clusters": n_clusters,
            "n_species": len(species_names),
            "clusters": clusters,
            "species_data": species_cluster_data,
            "pca_variance_explained": {
                "pc1": float(pca.explained_variance_ratio_[0]),
                "pc2": float(pca.explained_variance_ratio_[1])
            }
        }
    except Exception as e:
        import traceback
        print(f"Error in clustering analysis: {str(e)}")
        print(traceback.format_exc())
        return {
            "status": "error",
            "message": f"Error during clustering: {str(e)}"
        }


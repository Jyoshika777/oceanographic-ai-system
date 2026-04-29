import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from typing import Dict, List, Any, Optional
from scipy.stats import pearsonr, spearmanr
from app.models.oceanographic import OceanographicData
from app.models.fisheries import FisheriesData


def calculate_correlation_matrix(
    db: Session,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    min_lat: Optional[float] = None,
    max_lat: Optional[float] = None,
    min_lon: Optional[float] = None,
    max_lon: Optional[float] = None
) -> Dict[str, Any]:
    """
    Calculate correlation between oceanographic parameters and fisheries metrics
    """
    try:
        # Query oceanographic data
        ocean_query = db.query(OceanographicData)
        if start_date:
            ocean_query = ocean_query.filter(OceanographicData.sample_date >= start_date)
        if end_date:
            ocean_query = ocean_query.filter(OceanographicData.sample_date <= end_date)
        
        ocean_data = ocean_query.all()
        
        # Query fisheries data
        fish_query = db.query(FisheriesData)
        if start_date:
            fish_query = fish_query.filter(FisheriesData.sample_date >= start_date)
        if end_date:
            fish_query = fish_query.filter(FisheriesData.sample_date <= end_date)
        
        fisheries_data = fish_query.all()
        
        # Check if we have data
        if len(ocean_data) == 0:
            return {
                "status": "error",
                "error": "No oceanographic data found",
                "message": "No oceanographic data found in the database. Please upload oceanographic data first.",
                "data_points": 0
            }
        
        if len(fisheries_data) == 0:
            return {
                "status": "error",
                "error": "No fisheries data found",
                "message": "No fisheries data found in the database. Please upload fisheries data first.",
                "data_points": 0
            }
        
        # Convert to DataFrames with error handling
        try:
            ocean_df = pd.DataFrame([{
                'latitude': float(r.latitude) if r.latitude is not None else None,
                'longitude': float(r.longitude) if r.longitude is not None else None,
                'sample_date': r.sample_date,
                'temperature': float(r.temperature_c) if r.temperature_c is not None else None,
                'salinity': float(r.salinity_psu) if r.salinity_psu is not None else None,
                'oxygen': float(r.dissolved_oxygen_mgl) if r.dissolved_oxygen_mgl is not None else None,
                'chlorophyll': float(r.chlorophyll_a_mgl) if r.chlorophyll_a_mgl is not None else None
            } for r in ocean_data])
            
            fish_df = pd.DataFrame([{
                'latitude': float(r.latitude) if r.latitude is not None else None,
                'longitude': float(r.longitude) if r.longitude is not None else None,
                'sample_date': r.sample_date,
                'species_name': r.species_name if r.species_name else None,
                'abundance': int(r.abundance) if r.abundance is not None else None,
                'biomass': float(r.biomass_kg) if r.biomass_kg is not None else None
            } for r in fisheries_data])
        except Exception as e:
            return {
                "status": "error",
                "error": f"Error converting data to DataFrame: {str(e)}",
                "message": f"Error processing data: {str(e)}. Please check that your data has valid numeric values.",
                "data_points": 0
            }
        
        # Check if DataFrames are empty
        if ocean_df.empty:
            return {
                "status": "error",
                "error": "Empty oceanographic DataFrame",
                "message": "No valid oceanographic data to analyze.",
                "data_points": 0
            }
        
        if fish_df.empty:
            return {
                "status": "error",
                "error": "Empty fisheries DataFrame",
                "message": "No valid fisheries data to analyze.",
                "data_points": 0
            }
        
        # Filter by spatial bounds if provided
        if min_lat:
            ocean_df = ocean_df[ocean_df['latitude'] >= min_lat]
            fish_df = fish_df[fish_df['latitude'] >= min_lat]
        if max_lat:
            ocean_df = ocean_df[ocean_df['latitude'] <= max_lat]
            fish_df = fish_df[fish_df['latitude'] <= max_lat]
        if min_lon:
            ocean_df = ocean_df[ocean_df['longitude'] >= min_lon]
            fish_df = fish_df[fish_df['longitude'] >= min_lon]
        if max_lon:
            ocean_df = ocean_df[ocean_df['longitude'] <= max_lon]
            fish_df = fish_df[fish_df['longitude'] <= max_lon]
        
        # Ensure dates are in datetime format for comparison
        ocean_df['sample_date'] = pd.to_datetime(ocean_df['sample_date'])
        fish_df['sample_date'] = pd.to_datetime(fish_df['sample_date'])
        
        # Remove rows with missing critical fields
        ocean_df = ocean_df.dropna(subset=['latitude', 'longitude', 'sample_date'])
        fish_df = fish_df.dropna(subset=['latitude', 'longitude', 'sample_date', 'species_name'])
        
        if ocean_df.empty or fish_df.empty:
            return {
                "status": "error",
                "error": "No valid data after filtering",
                "message": "No valid data found after filtering missing values. Please ensure your data has complete latitude, longitude, and date information.",
                "data_points": 0
            }
        
        # Spatial-temporal aggregation (within 0.1 degree and same date)
        merged_data = []
        try:
            for idx, ocean_row in ocean_df.iterrows():
                # Find nearby fisheries data (within 0.1 degree and same date)
                lat_diff = abs(fish_df['latitude'] - ocean_row['latitude'])
                lon_diff = abs(fish_df['longitude'] - ocean_row['longitude'])
                date_match = fish_df['sample_date'] == ocean_row['sample_date']
                
                nearby_fish = fish_df[(lat_diff < 0.1) & (lon_diff < 0.1) & date_match]
                
                if len(nearby_fish) > 0:
                    # Calculate aggregated metrics with proper null handling
                    abundance_series = nearby_fish['abundance']
                    biomass_series = nearby_fish['biomass']
                    
                    total_abundance = abundance_series.sum() if abundance_series.notna().any() else None
                    total_biomass = biomass_series.sum() if biomass_series.notna().any() else None
                    species_count = nearby_fish['species_name'].nunique() if nearby_fish['species_name'].notna().any() else 0
                    
                    # Only add if we have at least some valid data
                    merged_data.append({
                        'temperature': float(ocean_row['temperature']) if pd.notna(ocean_row['temperature']) else None,
                        'salinity': float(ocean_row['salinity']) if pd.notna(ocean_row['salinity']) else None,
                        'oxygen': float(ocean_row['oxygen']) if pd.notna(ocean_row['oxygen']) else None,
                        'chlorophyll': float(ocean_row['chlorophyll']) if pd.notna(ocean_row['chlorophyll']) else None,
                        'abundance': float(total_abundance) if total_abundance is not None and not pd.isna(total_abundance) else None,
                        'biomass': float(total_biomass) if total_biomass is not None and not pd.isna(total_biomass) else None,
                        'species_count': int(species_count) if species_count is not None and not pd.isna(species_count) else None
                    })
        except Exception as e:
            import traceback
            error_trace = traceback.format_exc()
            print(f"Error during data merging: {str(e)}")
            print(error_trace)
            return {
                "status": "error",
                "error": f"Error during data merging: {str(e)}",
                "message": f"Error merging oceanographic and fisheries data: {str(e)}. Please check that your data has matching locations and dates.",
                "data_points": len(merged_data)
            }
        
        if len(merged_data) < 10:
            return {
                "status": "error",
                "error": "Insufficient data points for correlation analysis",
                "message": f"Need at least 10 matching data points, but only found {len(merged_data)}. Please upload more oceanographic and fisheries data with overlapping locations and dates.",
                "data_points": len(merged_data)
            }
        
        if len(merged_data) == 0:
            return {
                "status": "error",
                "error": "No matching data points found",
                "message": "No data points found where oceanographic and fisheries data match in location (within 0.1 degree) and date. Please ensure your uploaded data has overlapping locations and dates.",
                "data_points": 0
            }
        
        merged_df = pd.DataFrame(merged_data)
        
        # Drop rows where all key values are missing
        merged_df = merged_df.dropna(how='all')
        
        if len(merged_df) < 10:
            return {
                "status": "error",
                "error": "Insufficient complete data points after removing NaN",
                "message": f"Need at least 10 complete data points, but only found {len(merged_df)} after removing missing values. Ensure your data has complete measurements for temperature, salinity, oxygen, and fisheries metrics.",
                "data_points": len(merged_df)
            }
        
        # Calculate correlations
        ocean_params = ['temperature', 'salinity', 'oxygen', 'chlorophyll']
        fish_metrics = ['abundance', 'biomass', 'species_count']
        
        correlation_matrix = {}
        
        for param in ocean_params:
            if param not in merged_df.columns:
                continue
            correlation_matrix[param] = {}
            for metric in fish_metrics:
                if metric not in merged_df.columns:
                    continue
                
                # Check if we have enough non-null values for correlation
                param_values = merged_df[param].dropna()
                metric_values = merged_df[metric].dropna()
                
                # Get indices where both are not null
                valid_indices = param_values.index.intersection(metric_values.index)
                if len(valid_indices) < 3:  # Need at least 3 points for correlation
                    correlation_matrix[param][metric] = {
                        'error': f'Insufficient valid data points (need at least 3, found {len(valid_indices)})'
                    }
                    continue
                
                # Get aligned values
                param_aligned = merged_df.loc[valid_indices, param]
                metric_aligned = merged_df.loc[valid_indices, metric]
                
                # Pearson correlation
                try:
                    pearson_corr, pearson_p = pearsonr(param_aligned, metric_aligned)
                    spearman_corr, spearman_p = spearmanr(param_aligned, metric_aligned)
                    
                    correlation_matrix[param][metric] = {
                        'pearson': {
                            'correlation': float(pearson_corr) if not np.isnan(pearson_corr) else None,
                            'p_value': float(pearson_p) if not np.isnan(pearson_p) else None,
                            'significant': pearson_p < 0.05 if not np.isnan(pearson_p) else False
                        },
                        'spearman': {
                            'correlation': float(spearman_corr) if not np.isnan(spearman_corr) else None,
                            'p_value': float(spearman_p) if not np.isnan(spearman_p) else None,
                            'significant': spearman_p < 0.05 if not np.isnan(spearman_p) else False
                        }
                    }
                except Exception as e:
                    correlation_matrix[param][metric] = {'error': f'Correlation calculation failed: {str(e)}'}
        
        return {
            "status": "success",
            "data_points": len(merged_df),
            "correlation_matrix": correlation_matrix,
            "summary": {
                "oceanographic_parameters": ocean_params,
                "fisheries_metrics": fish_metrics
            }
        }
    except Exception as e:
        import traceback
        print(f"Error in correlation analysis: {str(e)}")
        print(traceback.format_exc())
        return {
            "status": "error",
            "error": str(e),
            "message": f"Error during correlation analysis: {str(e)}"
        }


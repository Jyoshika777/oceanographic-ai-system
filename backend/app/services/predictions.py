import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from typing import Dict, List, Any, Optional
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from app.models.oceanographic import OceanographicData


def predict_biodiversity_risk(
    db: Session,
    latitude: float,
    longitude: float,
    depth: Optional[float] = None
) -> Dict[str, Any]:
    """
    Predict biodiversity risk for a location based on oceanographic conditions
    Risk factors: temperature anomalies, oxygen depletion, etc.
    """
    try:
        # Query oceanographic data for the region
        region_query = db.query(OceanographicData).filter(
            (OceanographicData.latitude >= latitude - 1) &
            (OceanographicData.latitude <= latitude + 1) &
            (OceanographicData.longitude >= longitude - 1) &
            (OceanographicData.longitude <= longitude + 1)
        )
        
        ocean_data = region_query.all()
        
        if len(ocean_data) < 5:
            return {
                "status": "error",
                "message": f"Not enough historical data for this region. Found {len(ocean_data)} data points, but need at least 5 data points within ±1 degree of the specified location. Please upload oceanographic data for this region or try a different location."
            }
        
        # Convert to DataFrame
        df = pd.DataFrame([{
            'temperature': float(r.temperature_c) if r.temperature_c else None,
            'salinity': float(r.salinity_psu) if r.salinity_psu else None,
            'oxygen': float(r.dissolved_oxygen_mgl) if r.dissolved_oxygen_mgl else None,
            'chlorophyll': float(r.chlorophyll_a_mgl) if r.chlorophyll_a_mgl else None,
            'ph': float(r.ph) if r.ph else None,
            'depth': float(r.depth_m) if r.depth_m else None
        } for r in ocean_data])
        
        df = df.dropna()
        
        if len(df) < 5:
            return {
                "status": "error",
                "message": f"Not enough complete data points. Found {len(df)} complete records, but need at least 5. Ensure your oceanographic data has complete measurements for temperature, oxygen, and other parameters."
            }
        
        # Calculate risk factors (rule-based for intermediate level)
        # In production, use trained ML model
        
        avg_temp = df['temperature'].mean()
        avg_oxygen = df['oxygen'].mean()
        avg_ph = df['ph'].mean() if 'ph' in df.columns and df['ph'].notna().any() else 8.0
        
        risk_factors = []
        risk_score = 0.0
        
        # Temperature anomaly risk
        if avg_temp > 30:  # High temperature threshold
            risk_factors.append("High temperature stress")
            risk_score += 0.3
        elif avg_temp < 20:
            risk_factors.append("Low temperature stress")
            risk_score += 0.2
        
        # Oxygen depletion risk
        if avg_oxygen < 2.0:  # Hypoxic conditions
            risk_factors.append("Oxygen depletion (hypoxia)")
            risk_score += 0.4
        elif avg_oxygen < 4.0:
            risk_factors.append("Low oxygen conditions")
            risk_score += 0.2
        
        # pH (ocean acidification) risk
        if avg_ph < 7.8:
            risk_factors.append("Ocean acidification")
            risk_score += 0.3
        elif avg_ph < 8.0:
            risk_factors.append("Low pH conditions")
            risk_score += 0.1
        
        # Normalize risk score to 0-1
        risk_score = min(risk_score, 1.0)
        
        # Determine risk level
        if risk_score >= 0.7:
            risk_level = "High"
        elif risk_score >= 0.4:
            risk_level = "Medium"
        else:
            risk_level = "Low"
        
        return {
            "status": "success",
            "location": {
                "latitude": latitude,
                "longitude": longitude,
                "depth": depth
            },
            "risk_score": round(risk_score, 3),
            "risk_level": risk_level,
            "risk_factors": risk_factors,
            "current_conditions": {
                "average_temperature_c": round(float(avg_temp), 2),
                "average_oxygen_mgl": round(float(avg_oxygen), 2),
                "average_ph": round(float(avg_ph), 2),
                "data_points_analyzed": len(df)
            },
            "recommendations": _get_recommendations(risk_level, risk_factors)
        }
    except Exception as e:
        import traceback
        print(f"Error in risk prediction: {str(e)}")
        print(traceback.format_exc())
        return {
            "status": "error",
            "message": f"Error during risk prediction: {str(e)}"
        }


def _get_recommendations(risk_level: str, risk_factors: List[str]) -> List[str]:
    """Generate recommendations based on risk assessment"""
    recommendations = []
    
    if risk_level == "High":
        recommendations.append("Urgent monitoring required")
        recommendations.append("Consider conservation measures")
    
    if "Oxygen depletion" in " ".join(risk_factors):
        recommendations.append("Investigate sources of oxygen depletion")
        recommendations.append("Monitor water circulation patterns")
    
    if "High temperature" in " ".join(risk_factors):
        recommendations.append("Monitor for thermal stress impacts on species")
        recommendations.append("Consider temperature-resistant species monitoring")
    
    if "Ocean acidification" in " ".join(risk_factors):
        recommendations.append("Long-term monitoring of pH trends required")
        recommendations.append("Assess impact on calcifying organisms")
    
    if not recommendations:
        recommendations.append("Continue regular monitoring")
        recommendations.append("Maintain baseline data collection")
    
    return recommendations


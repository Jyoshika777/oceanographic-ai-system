from typing import Any
import re


def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))


def validate_latitude(lat: float) -> bool:
    """Validate latitude (-90 to 90)"""
    return -90.0 <= lat <= 90.0


def validate_longitude(lon: float) -> bool:
    """Validate longitude (-180 to 180)"""
    return -180.0 <= lon <= 180.0


def validate_coordinates(lat: float, lon: float) -> bool:
    """Validate both latitude and longitude"""
    return validate_latitude(lat) and validate_longitude(lon)


def sanitize_filename(filename: str) -> str:
    """Sanitize filename for safe storage"""
    # Remove path components and keep only filename
    filename = filename.split('/')[-1].split('\\')[-1]
    # Remove special characters except dots, hyphens, underscores
    filename = re.sub(r'[^a-zA-Z0-9._-]', '_', filename)
    return filename


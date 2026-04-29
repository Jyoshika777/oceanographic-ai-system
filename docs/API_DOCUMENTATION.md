# API Documentation

## Base URL
```
http://localhost:8000/api/v1
```

## Authentication

All endpoints (except `/auth/login` and `/auth/register`) require JWT authentication.

### Login
```http
POST /api/v1/auth/login
Content-Type: application/x-www-form-urlencoded

username=admin&password=admin123
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### Register
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "user",
  "password": "password123",
  "role": "researcher",
  "full_name": "User Name",
  "organization": "Organization"
}
```

### Using Token
Include token in Authorization header:
```http
Authorization: Bearer <access_token>
```

## Oceanographic Data

### Get All Records
```http
GET /api/v1/oceanographic/?skip=0&limit=100
```

**Query Parameters:**
- `skip`: Number of records to skip (default: 0)
- `limit`: Maximum records to return (default: 100)
- `station_id`: Filter by station ID
- `start_date`: Filter by start date (YYYY-MM-DD)
- `end_date`: Filter by end date (YYYY-MM-DD)
- `min_lat`, `max_lat`: Latitude range
- `min_lon`, `max_lon`: Longitude range

### Create Record
```http
POST /api/v1/oceanographic/
Content-Type: application/json

{
  "station_id": "ST001",
  "latitude": 10.1234,
  "longitude": 76.2345,
  "depth_m": 50,
  "temperature_c": 28.5,
  "salinity_psu": 35.2,
  "dissolved_oxygen_mgl": 5.2,
  "chlorophyll_a_mgl": 0.45,
  "ph": 8.1,
  "sample_date": "2023-01-15"
}
```

### Upload CSV
```http
POST /api/v1/oceanographic/upload-csv
Content-Type: multipart/form-data

file: <csv_file>
```

## Fisheries Data

### Get All Records
```http
GET /api/v1/fisheries/?skip=0&limit=100
```

**Query Parameters:** Same as oceanographic + `species_name`

### Get Species List
```http
GET /api/v1/fisheries/species
```

### Create Record
```http
POST /api/v1/fisheries/
Content-Type: application/json

{
  "station_id": "ST001",
  "latitude": 10.1234,
  "longitude": 76.2345,
  "species_name": "Sardinella longiceps",
  "species_code": "SL001",
  "abundance": 150,
  "biomass_kg": 25.5,
  "length_cm": 12.5,
  "weight_g": 170,
  "life_stage": "adult",
  "sample_date": "2023-01-15",
  "gear_type": "cast_net"
}
```

## Taxonomy

### Get All Records
```http
GET /api/v1/taxonomy/?skip=0&limit=100&species_name=search
```

### Create Record
```http
POST /api/v1/taxonomy/
Content-Type: application/json

{
  "species_name": "Sardinella longiceps",
  "species_code": "SL001",
  "kingdom": "Animalia",
  "phylum": "Chordata",
  "class": "Actinopterygii",
  "order": "Clupeiformes",
  "family": "Clupeidae",
  "genus": "Sardinella",
  "description": "Description here",
  "distribution": ["Indian Ocean"],
  "habitat": "Coastal pelagic waters",
  "conservation_status": "Least Concern"
}
```

## Otolith Morphology

### Get All Records
```http
GET /api/v1/otolith/?skip=0&limit=100
```

### Upload Image
```http
POST /api/v1/otolith/upload
Content-Type: multipart/form-data

specimen_id: SPEC001
species_name: Sardinella longiceps (optional)
file: <image_file>
```

### Get Image
```http
GET /api/v1/otolith/{record_id}/image
```

## eDNA

### Get All Records
```http
GET /api/v1/edna/?skip=0&limit=100
```

### Upload Sequence
```http
POST /api/v1/edna/upload-sequence
Content-Type: multipart/form-data

sample_id: SAMPLE001
station_id: ST001 (optional)
latitude: 10.1234 (optional)
longitude: 76.2345 (optional)
sample_date: 2023-01-15 (optional)
sequence_type: FASTA (optional)
file: <sequence_file>
```

### Update Detected Species
```http
PUT /api/v1/edna/{record_id}/detected-species
Content-Type: application/json

[
  {
    "species_name": "Sardinella longiceps",
    "confidence": 0.95,
    "sequence_match": "ATGC..."
  }
]
```

## Analytics

### Correlation Analysis
```http
GET /api/v1/analytics/correlation?start_date=2023-01-01&end_date=2023-12-31
```

**Response:**
```json
{
  "status": "success",
  "data_points": 150,
  "correlation_matrix": {
    "temperature": {
      "abundance": {
        "pearson": {"correlation": 0.65, "p_value": 0.001, "significant": true},
        "spearman": {"correlation": 0.68, "p_value": 0.001, "significant": true}
      }
    }
  }
}
```

### Species Clustering
```http
GET /api/v1/analytics/clustering?n_clusters=5&start_date=2023-01-01
```

### Biodiversity Risk Prediction
```http
GET /api/v1/analytics/biodiversity-risk?latitude=10.1234&longitude=76.2345&depth=50
```

## Error Responses

All endpoints return standard HTTP status codes:

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

Error response format:
```json
{
  "detail": "Error message here"
}
```

## Rate Limiting

Currently no rate limiting is implemented. For production, consider adding rate limiting middleware.

## Interactive Documentation

Full interactive API documentation is available at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc


# AI Driven Unified Data Platform for Oceanographic, Fisheries, and Molecular Biodiversity Insights

## Problem Understanding & Solution Overview

### Problem Statement
CMLRE (Centre for Marine Living Resources and Ecology) manages diverse marine datasets across multiple domains:
- **Physical, Chemical, Biological Oceanography**: Temperature, salinity, oxygen, chlorophyll levels
- **Fisheries Data**: Species abundance, distribution, diversity, life history
- **Taxonomy & Otolith Morphology**: Species classification and morphological analysis
- **Molecular Biology & eDNA**: Environmental DNA sequences for species detection

These datasets exist in silos, preventing cross-domain analysis and integrated decision-making for marine ecosystem management.

### Solution Overview
This platform provides:
1. **Unified Data Integration**: Single platform for heterogeneous marine data
2. **AI-Powered Analytics**: Correlation analysis, clustering, and predictive insights
3. **Interactive Visualizations**: Maps, charts, and dashboards for data exploration
4. **Cross-Domain Intelligence**: Connect oceanographic parameters with biodiversity patterns
5. **Scalable Architecture**: Cloud-ready, modular design for future expansion

---

## System Architecture

### Architecture Diagram
```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND LAYER                           │
│  React (TypeScript) + Tailwind CSS + Chart.js + Leaflet     │
│  - Unified Dashboard                                         │
│  - Data Visualization Modules                                │
│  - Interactive Maps & Charts                                 │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST API
┌──────────────────────┴──────────────────────────────────────┐
│                    BACKEND API LAYER                         │
│  FastAPI (Python) + JWT Authentication                       │
│  - RESTful APIs                                              │
│  - Role-Based Access Control                                 │
│  - Request Validation & Error Handling                       │
└──────────┬──────────────────────┬───────────────────────────┘
           │                      │
    ┌──────┴──────┐      ┌────────┴─────────┐
    │   AI/ML     │      │   DATA ACCESS    │
    │   LAYER     │      │     LAYER        │
    │             │      │                  │
    │ - Correlation│     │ - PostgreSQL     │
    │ - Clustering │     │ - MongoDB        │
    │ - CNN Model  │     │ - File Storage   │
    │ - NLP/Tagging│     │                  │
    └──────────────┘      └──────────────────┘
```

### Component Responsibilities

**Frontend (React)**
- User interface and data visualization
- Dashboard with unified view
- Interactive charts, maps, and filters
- Image viewers for otolith morphology
- Role-based UI rendering

**Backend API (FastAPI)**
- RESTful API endpoints
- JWT-based authentication
- Role-based authorization (Admin, Scientist, Researcher, Policy Viewer)
- Request validation and business logic
- API documentation (Swagger/OpenAPI)

**Data Ingestion Layer**
- Automated pipelines for CSV, JSON, images
- Metadata extraction and tagging
- Data validation and standardization
- Schema mapping to international formats

**Database Layer**
- **PostgreSQL**: Structured oceanographic and fisheries data
- **MongoDB**: Semi-structured taxonomy, biodiversity, and eDNA data
- **File Storage**: Otolith images and molecular sequence files

**AI/ML Layer**
- Correlation analysis (ocean params ↔ biodiversity)
- Species clustering (multi-modal data)
- CNN for otolith feature extraction
- Predictive insights (biodiversity risk zones)
- Metadata tagging with embeddings

---

## Technology Stack

### Frontend
- **React 18** with TypeScript: Type-safe, component-based UI
- **Tailwind CSS**: Utility-first styling for rapid development
- **Chart.js**: Interactive charts for time-series and trends
- **Leaflet**: Interactive maps for spatial visualization
- **Axios**: HTTP client for API calls
- **React Router**: Navigation and routing

### Backend
- **Python 3.10+**: Core language
- **FastAPI**: Modern, fast web framework with automatic API docs
- **SQLAlchemy**: ORM for PostgreSQL
- **Motor**: Async MongoDB driver
- **Pydantic**: Data validation
- **JWT**: Authentication tokens
- **python-jose**: JWT encoding/decoding
- **bcrypt**: Password hashing
- **Pillow**: Image processing
- **pandas/numpy**: Data manipulation

### Databases
- **PostgreSQL 14+**: Structured scientific data (oceanography, fisheries)
- **MongoDB 5+**: Semi-structured data (taxonomy, biodiversity, eDNA)

### AI/ML
- **scikit-learn**: Clustering, correlation analysis
- **TensorFlow/Keras**: CNN for otolith image classification
- **pandas/numpy**: Data preprocessing
- **sentence-transformers**: Metadata embeddings (optional)

### Development Tools
- **Docker** (optional): Containerization
- **Git**: Version control
- **pip/requirements.txt**: Dependency management

---

## Database Design

### PostgreSQL Schema

#### Users Table
```sql
users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- admin, scientist, researcher, policy_viewer
    full_name VARCHAR(255),
    organization VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
)
```

#### Oceanographic Data Table
```sql
oceanographic_data (
    id SERIAL PRIMARY KEY,
    station_id VARCHAR(100),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    depth_m DECIMAL(10, 2),
    temperature_c DECIMAL(5, 2),
    salinity_psu DECIMAL(5, 2),
    dissolved_oxygen_mgl DECIMAL(6, 2),
    chlorophyll_a_mgl DECIMAL(8, 3),
    ph DECIMAL(4, 2),
    sample_date DATE NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id)
)
```

#### Fisheries Data Table
```sql
fisheries_data (
    id SERIAL PRIMARY KEY,
    station_id VARCHAR(100),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    species_name VARCHAR(255) NOT NULL,
    species_code VARCHAR(50),
    abundance INTEGER,
    biomass_kg DECIMAL(10, 2),
    length_cm DECIMAL(6, 2),
    weight_g DECIMAL(8, 2),
    life_stage VARCHAR(50), -- juvenile, adult, spawner
    sample_date DATE NOT NULL,
    gear_type VARCHAR(100),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id)
)
```

### MongoDB Collections

#### Taxonomy Collection
```javascript
{
  _id: ObjectId,
  species_name: String,
  species_code: String,
  kingdom: String,
  phylum: String,
  class: String,
  order: String,
  family: String,
  genus: String,
  description: String,
  distribution: [String],
  habitat: String,
  conservation_status: String,
  images: [String],
  created_at: Date,
  metadata: {}
}
```

#### Otolith Morphology Collection
```javascript
{
  _id: ObjectId,
  specimen_id: String,
  species_name: String,
  image_path: String,
  morphometric_features: {
    length_mm: Number,
    width_mm: Number,
    area_mm2: Number,
    perimeter_mm: Number,
    circularity: Number,
    cnn_features: [Number] // Extracted CNN features
  },
  classification_result: String,
  confidence_score: Number,
  uploaded_by: String,
  created_at: Date
}
```

#### eDNA Collection
```javascript
{
  _id: ObjectId,
  sample_id: String,
  station_id: String,
  latitude: Number,
  longitude: Number,
  sample_date: Date,
  sequence_file_path: String,
  sequence_type: String, // "FASTA", "FASTQ"
  detected_species: [{
    species_name: String,
    confidence: Number,
    sequence_match: String
  }],
  metadata: {},
  created_at: Date,
  uploaded_by: String
}
```

---

## AI/ML Models Explanation

### 1. Correlation Analysis
**Purpose**: Understand relationships between oceanographic parameters and biodiversity metrics

**Method**: 
- Pearson/Spearman correlation coefficients
- Time-series correlation with lag analysis
- Spatial correlation across regions

**Output**: Correlation matrices, heatmaps, statistical significance

### 2. Species Clustering
**Purpose**: Group species based on similar oceanographic preferences and distribution patterns

**Method**:
- K-means clustering on multi-dimensional features (temperature range, depth, salinity, etc.)
- Hierarchical clustering for taxonomy relationships
- Feature engineering from fisheries + oceanography data

**Output**: Cluster assignments, visualizations, cluster characteristics

### 3. CNN for Otolith Classification
**Purpose**: Automated species identification from otolith images

**Method**:
- Transfer learning with pre-trained CNN (VGG16/ResNet)
- Fine-tuning on otolith dataset
- Feature extraction for morphometric analysis
- Classification head for species prediction

**Output**: Species predictions, confidence scores, extracted features

### 4. Biodiversity Risk Prediction
**Purpose**: Identify areas/conditions at risk for biodiversity decline

**Method**:
- Logistic regression or Random Forest classifier
- Features: temperature anomalies, oxygen depletion, pollution indicators
- Risk scoring based on multiple oceanographic thresholds

**Output**: Risk scores, risk zone maps, explanatory factors

### 5. Metadata Tagging with Embeddings
**Purpose**: Auto-tag and search molecular/eDNA data

**Method**:
- Text embeddings for species descriptions
- Semantic search for similar species/metadata
- Keyword extraction from scientific literature

**Output**: Auto-generated tags, similarity scores

---

## Project Structure

```
ai-marine-platform/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI application entry
│   │   ├── config.py               # Configuration settings
│   │   ├── database.py             # Database connections
│   │   ├── models/                 # SQLAlchemy models
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── oceanographic.py
│   │   │   └── fisheries.py
│   │   ├── schemas/                # Pydantic schemas
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── oceanographic.py
│   │   │   ├── fisheries.py
│   │   │   ├── taxonomy.py
│   │   │   ├── otolith.py
│   │   │   └── edna.py
│   │   ├── api/                    # API routes
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── oceanographic.py
│   │   │   ├── fisheries.py
│   │   │   ├── taxonomy.py
│   │   │   ├── otolith.py
│   │   │   ├── edna.py
│   │   │   └── analytics.py
│   │   ├── services/               # Business logic
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── ingestion.py
│   │   │   ├── ml_models.py
│   │   │   ├── correlation.py
│   │   │   ├── clustering.py
│   │   │   └── otolith_cnn.py
│   │   ├── utils/                  # Utilities
│   │   │   ├── __init__.py
│   │   │   ├── security.py
│   │   │   └── validators.py
│   │   └── storage/                # File storage simulation
│   │       ├── images/
│   │       └── sequences/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/
│   │   │   ├── Oceanographic/
│   │   │   ├── Fisheries/
│   │   │   ├── Taxonomy/
│   │   │   ├── Otolith/
│   │   │   ├── eDNA/
│   │   │   ├── Analytics/
│   │   │   └── common/
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx
│   │   ├── App.tsx
│   │   ├── index.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   └── tailwind.config.js
│
├── data/
│   ├── sample/
│   │   ├── oceanographic.csv
│   │   ├── fisheries.csv
│   │   ├── taxonomy.json
│   │   └── edna_samples.txt
│   └── uploads/                    # User uploads directory
│
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── USER_MANUAL.md
│   └── SETUP_GUIDE.md
│
└── README.md
```

---

## Execution Steps

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+
- MongoDB 5+

### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Create virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

5. **Initialize databases**
```bash
# PostgreSQL: Create database 'marine_platform'
# MongoDB: No initialization needed, will create on first use
```

6. **Run migrations** (if using Alembic)
```bash
# Or run database initialization script
python -m app.database init_db
```

7. **Start backend server**
```bash
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```bash
VITE_API_URL=http://localhost:8000
```

4. **Start development server**
```bash
npm run dev
```

### Access Points
- Frontend: http://localhost:5173 (or Vite default port)
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs
- Alternative API docs: http://localhost:8000/redoc

---

## Future Scope & Enhancements

1. **Real-time Data Streaming**: Integration with IoT sensors and buoys
2. **Advanced ML Models**: Deep learning for time-series forecasting
3. **Blockchain for Data Provenance**: Immutable data lineage tracking
4. **Mobile Application**: React Native app for field data collection
5. **Cloud Deployment**: AWS/GCP/Azure deployment with auto-scaling
6. **Advanced Visualizations**: 3D ocean models, AR/VR interfaces
7. **Collaborative Features**: Multi-user annotations, data sharing
8. **Export & Reporting**: PDF report generation, data export in multiple formats
9. **Integration with External APIs**: Oceanographic databases, species registries
10. **Performance Optimization**: Caching, CDN, database indexing

---

## Team & Contribution

Built for Smart India Hackathon 2024
Problem Statement: AI Driven Unified Data Platform for Oceanographic, Fisheries, and Molecular Biodiversity Insights
Organization: CMLRE, Kochi (Ministry of Earth Sciences, Government of India)

---

## License

This project is built for academic/competition purposes.


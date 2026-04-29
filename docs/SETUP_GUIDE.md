# Setup Guide

## Prerequisites

### Required Software
1. **Python 3.10+** - [Download](https://www.python.org/downloads/)
2. **Node.js 18+** - [Download](https://nodejs.org/)
3. **PostgreSQL 14+** - [Download](https://www.postgresql.org/download/)
4. **MongoDB 5+** - [Download](https://www.mongodb.com/try/download/community)

### Optional
- Git (for version control)
- VS Code or any IDE
- Postman (for API testing)

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create Virtual Environment
**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Linux/Mac:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables
Create a `.env` file in the `backend` directory:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/marine_platform
MONGODB_URL=mongodb://localhost:27017/
MONGODB_DB_NAME=marine_platform
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
DEBUG=True
API_PREFIX=/api/v1
UPLOAD_DIR=../data/uploads
MAX_UPLOAD_SIZE=10485760
```

**Important:** Replace `password` with your PostgreSQL password.

### 5. Setup PostgreSQL Database
```sql
CREATE DATABASE marine_platform;
```

### 6. Initialize Database
```bash
python -m app.database
```

This will create tables and a default admin user:
- Email: `admin@cmlre.gov.in`
- Username: `admin`
- Password: `admin123`

### 7. Start Backend Server
```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at:
- API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Alternative Docs: http://localhost:8000/redoc

## Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:8000
```

### 4. Start Development Server
```bash
npm run dev
```

The frontend will be available at: http://localhost:5173

## Loading Sample Data

### 1. Using API (Recommended)
1. Login as admin at http://localhost:5173/login
2. Navigate to Oceanographic or Fisheries module
3. Use the "Upload CSV" feature
4. Upload files from `data/sample/` directory:
   - `oceanographic.csv`
   - `fisheries.csv`

### 2. Using API Endpoints Directly
```bash
# Using curl or Postman
POST http://localhost:8000/api/v1/oceanographic/upload-csv
# With file upload in body

POST http://localhost:8000/api/v1/fisheries/upload-csv
# With file upload in body
```

## Verification

### Check Backend
1. Visit http://localhost:8000/docs
2. Test the `/health` endpoint
3. Try login endpoint with admin credentials

### Check Frontend
1. Visit http://localhost:5173
2. Login with admin/admin123
3. Navigate through modules
4. Check dashboard for data

## Troubleshooting

### Backend Issues
- **Database connection error**: Check PostgreSQL is running and credentials are correct
- **MongoDB error**: Ensure MongoDB is running
- **Import errors**: Verify virtual environment is activated

### Frontend Issues
- **API connection error**: Check backend is running and CORS is configured
- **Build errors**: Try deleting `node_modules` and reinstalling
- **Port already in use**: Change port in `vite.config.ts`

## Common Commands

### Backend
```bash
# Start server
uvicorn app.main:app --reload

# Run database init
python -m app.database

# Run tests (if available)
pytest
```

### Frontend
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Next Steps

1. Load sample data
2. Explore API documentation at `/docs`
3. Test all modules in frontend
4. Review code structure
5. Customize as needed

## Production Deployment

For production deployment:
1. Set `DEBUG=False` in backend `.env`
2. Use secure `SECRET_KEY`
3. Configure proper CORS origins
4. Use production database credentials
5. Build frontend: `npm run build`
6. Serve frontend with nginx or similar
7. Use process manager like PM2 for backend


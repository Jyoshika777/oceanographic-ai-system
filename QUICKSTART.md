# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+
- MongoDB 5+

### Step 2: Setup Backend (Terminal 1)

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
```

Create `.env` file:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/marine_platform
MONGODB_URL=mongodb://localhost:27017/
MONGODB_DB_NAME=marine_platform
SECRET_KEY=your-secret-key
```

Setup database:
```bash
# Create PostgreSQL database
createdb marine_platform

# Initialize tables
python -m app.database
```

Start backend:
```bash
uvicorn app.main:app --reload --port 8000
```

### Step 3: Setup Frontend (Terminal 2)

```bash
cd frontend
npm install
```

Create `.env` file:
```env
VITE_API_URL=http://localhost:8000
```

Start frontend:
```bash
npm run dev
```

### Step 4: Access Application

1. Open browser: http://localhost:5173
2. Login with:
   - Username: `admin`
   - Password: `admin123`
3. Explore the platform!

### Step 5: Load Sample Data

1. Go to Oceanographic module
2. Click "Upload CSV"
3. Upload `data/sample/oceanographic.csv`
4. Repeat for `data/sample/fisheries.csv`

## ✅ You're Done!

- **Frontend:** http://localhost:5173
- **API Docs:** http://localhost:8000/docs
- **Sample Data:** `data/sample/`

## 📚 Next Steps

- Read [SETUP_GUIDE.md](docs/SETUP_GUIDE.md) for detailed setup
- Check [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for API details
- Review [USER_MANUAL.md](docs/USER_MANUAL.md) for usage guide

## 🆘 Troubleshooting

**Backend won't start?**
- Check PostgreSQL is running
- Verify MongoDB is running
- Check `.env` file exists

**Frontend won't load?**
- Check backend is running
- Verify `VITE_API_URL` in `.env`
- Clear browser cache

**Can't login?**
- Default: admin/admin123
- Check backend logs for errors


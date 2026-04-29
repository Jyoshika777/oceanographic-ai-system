from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db
from app.api import (
    auth,
    oceanographic,
    fisheries,
    taxonomy,
    otolith,
    edna,
    analytics,
    users
)

# Initialize FastAPI app
app = FastAPI(
    title="AI Driven Unified Marine Data Platform",
    description="Unified platform for Oceanographic, Fisheries, and Molecular Biodiversity Insights",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware - Allow frontend to connect dynamically
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",  # Alternative React dev server
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"  # Allow all in development (restrict in production)
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix=settings.API_PREFIX)
app.include_router(oceanographic.router, prefix=settings.API_PREFIX)
app.include_router(fisheries.router, prefix=settings.API_PREFIX)
app.include_router(taxonomy.router, prefix=settings.API_PREFIX)
app.include_router(otolith.router, prefix=settings.API_PREFIX)
app.include_router(edna.router, prefix=settings.API_PREFIX)
app.include_router(analytics.router, prefix=settings.API_PREFIX)
app.include_router(users.router, prefix=settings.API_PREFIX)


@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    init_db()
    print("Application started successfully!")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "AI Driven Unified Marine Data Platform API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=settings.DEBUG)


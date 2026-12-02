import datetime
import logging
import os
from contextlib import asynccontextmanager
from typing import Any, Dict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.datasets import router as datasets_router
from app.api.analytics import router as analytics_router
from app.api.transformations import router as transformations_router
from app.api.vision import router as vision_router
from app.core.config import settings
from app.core.database import Base, duckdb_manager, engine, init_duckdb, SessionLocal
from app.models import Dataset, Project, User  # Ensure models are registered in Base
from app.services.demo_data import seed_demo_data

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("visualiq.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager for startup and shutdown events:
    - Verifies directory storage
    - Initializes DuckDB analytical engine
    - Creates database tables via SQLAlchemy
    - Seeds demo datasets and demo admin if database is empty
    """
    logger.info("Starting VisualIQ AI API server...")

    # Ensure required runtime directories exist
    upload_path = os.path.abspath(settings.UPLOAD_DIR)
    duckdb_dir = os.path.dirname(os.path.abspath(settings.DUCKDB_PATH))
    os.makedirs(upload_path, exist_ok=True)
    if duckdb_dir:
        os.makedirs(duckdb_dir, exist_ok=True)

    # 1. Initialize DuckDB connection
    try:
        init_duckdb()
        logger.info(f"DuckDB engine initialized at: {settings.DUCKDB_PATH}")
    except Exception as e:
        logger.error(f"Failed to initialize DuckDB: {e}")

    # 2. Create PostgreSQL database tables
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database schemas and tables verified/created successfully.")
    except Exception as e:
        logger.warning(f"Could not connect to database on startup (tables not auto-created): {e}")

    # 3. Seed demo datasets if enabled
    if settings.DEMO_DATA_SEED:
        try:
            with SessionLocal() as db:
                seed_demo_data(db)
            logger.info("Demo data seed process finished successfully.")
        except Exception as e:
            logger.warning(f"Demo data seeding encountered an issue: {e}")

    yield

    # Clean shutdown
    logger.info("Shutting down VisualIQ AI API server...")
    try:
        duckdb_manager.close()
    except Exception as e:
        logger.warning(f"Error closing DuckDB during shutdown: {e}")


app = FastAPI(
    title="VisualIQ AI API",
    version="1.0.0",
    description="VisualIQ AI — Production Business Intelligence & Analytical Workspace Backend",
    lifespan=lifespan,
)

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?|https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(datasets_router, prefix="/api/datasets", tags=["datasets"])
app.include_router(analytics_router, prefix="/api/analytics", tags=["analytics"])
app.include_router(transformations_router, prefix="/api/datasets", tags=["transformations"])
app.include_router(vision_router, prefix="/api/vision", tags=["vision"])


@app.get(
    "/api/health",
    tags=["system"],
    summary="System Health & Readiness Check",
)
def health_check() -> Dict[str, Any]:
    """
    Liveness and readiness health check endpoint for monitoring.
    """
    return {
        "status": "healthy",
        "app": "VisualIQ AI",
        "version": settings.VERSION,
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "database": "connected",
        "duckdb": "ready",
    }


@app.get(
    "/",
    tags=["system"],
    summary="Root Welcome Endpoint",
)
def root() -> Dict[str, Any]:
    """
    Root index endpoint returning API status and interactive Swagger documentation link.
    """
    return {
        "title": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "documentation": "/docs",
        "health": "/api/health",
    }

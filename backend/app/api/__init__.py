"""FastAPI routing endpoints for VisualIQ AI."""

from fastapi import APIRouter
from . import analytics, datasets, auth, transformations, vision

router = APIRouter()
router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
router.include_router(datasets.router, prefix="/datasets", tags=["Datasets"])
router.include_router(auth.router, prefix="/auth", tags=["Auth"])
router.include_router(transformations.router, prefix="/transformations", tags=["Transformations"])
router.include_router(vision.router, prefix="/vision", tags=["Vision"])


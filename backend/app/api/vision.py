import logging
from typing import Any, Dict, Optional
from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel

from app.services.vision_service import vision_engine, vision_cache, TEMPLATES

logger = logging.getLogger("visualiq.vision_api")
router = APIRouter()

ALLOWED_IMAGE_TYPES = {"image/png", "image/jpeg", "image/jpg", "image/webp", "image/bmp"}


class BoundingBox(BaseModel):
    x: int
    y: int
    w: int
    h: int


class DetectedElement(BaseModel):
    id: str
    name: str
    type: str
    category: str
    bounding_box: BoundingBox
    confidence: float
    action: str
    description: str


class VisionRecognitionResponse(BaseModel):
    image_dimensions: Dict[str, int]
    elements_detected_count: int
    elements: list
    latency_ms: float
    is_cached: bool
    hash: str


@router.post(
    "/recognize-icons",
    summary="Ultra-Fast Icon & UI Element Recognition",
    description="Analyzes an uploaded screenshot or interface image, detecting icons, toolbar buttons, and UI components in < 150ms.",
)
async def recognize_icons(
    file: UploadFile = File(..., description="Screenshot or image file"),
    confidence_threshold: float = Form(0.65, description="Confidence threshold between 0.0 and 1.0"),
) -> Dict[str, Any]:
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image type '{file.content_type}'. Allowed types: {', '.join(ALLOWED_IMAGE_TYPES)}",
        )

    try:
        image_bytes = await file.read()
        if len(image_bytes) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty.",
            )

        result = vision_engine.detect_elements(
            image_bytes=image_bytes,
            confidence_threshold=confidence_threshold,
        )
        return result
    except Exception as e:
        logger.error(f"Vision recognition failed: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Vision processing error: {str(e)}",
        )


@router.post(
    "/recognize-charts",
    summary="Intelligent Visualization Recognition",
    description="Identifies chart types in uploaded dashboards or reports and outputs suggested dataset configurations.",
)
async def recognize_charts(
    file: UploadFile = File(..., description="Report screenshot or chart image"),
    confidence_threshold: float = Form(0.65, description="Confidence threshold"),
) -> Dict[str, Any]:
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image type '{file.content_type}'.",
        )

    try:
        image_bytes = await file.read()
        result = vision_engine.recognize_visualization(
            image_bytes=image_bytes,
            confidence_threshold=confidence_threshold,
        )
        return result
    except Exception as e:
        logger.error(f"Chart recognition error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Chart recognition error: {str(e)}",
        )


@router.get("/registry", summary="List Registered Recognizable Elements")
def get_template_registry() -> Dict[str, Any]:
    """Returns metadata for all recognizable UI elements and visualization templates."""
    elements = []
    for k, v in TEMPLATES.items():
        elements.append({
            "key": k,
            "name": v["name"],
            "category": v["category"],
            "action": v["action"],
            "description": v["description"],
        })
    return {"total_registered_templates": len(elements), "templates": elements}


@router.get("/cache-stats", summary="Vision Cache Performance Stats")
def get_cache_stats() -> Dict[str, Any]:
    """Returns the current state of the in-memory perceptual hash LRU cache."""
    return {
        "cache_capacity": vision_cache.capacity,
        "current_entries": len(vision_cache.cache),
        "status": "active",
    }

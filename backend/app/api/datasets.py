import os
import shutil
import uuid
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_current_active_user, get_db
from app.core.config import settings
from app.core.database import duckdb_manager
from app.models.dataset import Dataset
from app.models.user import User
from app.schemas.dataset import (
    ColumnProfile,
    DatasetListResponse,
    DatasetPreviewResponse,
    DatasetProfileResponse,
    DatasetResponse,
)
from app.services.data_service import data_service

router = APIRouter()

ALLOWED_EXTENSIONS = {"csv", "xlsx", "xls", "json", "parquet", "tsv", "txt"}


@router.post(
    "/upload",
    response_model=DatasetResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload and ingest a dataset file",
)
async def upload_dataset(
    file: UploadFile = File(..., description="Data file (CSV, Excel, Parquet, JSON, TSV, TXT)"),
    name: Optional[str] = Form(None, description="Optional custom name for dataset"),
    description: Optional[str] = Form(None, description="Optional dataset description"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
) -> DatasetResponse:
    """
    Upload and parse a dataset file.
    Validates file format, extracts schema and summary stats, converts to Parquet,
    and registers an analytical table inside DuckDB.
    """
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file must have a valid filename.",
        )

    # 1. Validate file extension
    file_ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{file_ext}'. Allowed formats: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    dataset_id = str(uuid.uuid4())
    upload_dir = os.path.join(os.path.abspath(settings.UPLOAD_DIR), dataset_id)
    os.makedirs(upload_dir, exist_ok=True)

    safe_filename = os.path.basename(file.filename)
    saved_file_path = os.path.join(upload_dir, safe_filename)

    # 2. Save file stream and track size limit
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    total_bytes = 0

    try:
        with open(saved_file_path, "wb") as buffer:
            while True:
                chunk = await file.read(1024 * 1024)  # 1MB chunks
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > max_bytes:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail=f"File exceeds maximum allowed upload size of {settings.MAX_UPLOAD_SIZE_MB}MB.",
                    )
                buffer.write(chunk)
    except Exception as e:
        if os.path.exists(upload_dir):
            shutil.rmtree(upload_dir, ignore_errors=True)
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save uploaded file: {str(e)}",
        )

    # 3. Parse with pandas to detect schema
    try:
        df = data_service.parse_file(saved_file_path, file_ext)
    except Exception as e:
        if os.path.exists(upload_dir):
            shutil.rmtree(upload_dir, ignore_errors=True)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Unable to parse dataset file: {str(e)}",
        )

    # 4. Generate column metadata with basic stats
    columns_metadata = data_service.detect_column_types(df)

    # 5. Convert to Parquet and register in DuckDB
    base_name = os.path.splitext(safe_filename)[0]
    parquet_path = os.path.join(upload_dir, f"{base_name}.parquet")
    data_service.save_as_parquet(df, parquet_path)

    duckdb_table = f"ds_{dataset_id.replace('-', '_')}"
    data_service.register_in_duckdb(parquet_path, duckdb_table)

    # 6. Save metadata record to database
    dataset_name = name.strip() if name and name.strip() else base_name.replace("_", " ").title()
    dataset = Dataset(
        id=dataset_id,
        name=dataset_name,
        description=description.strip() if description else None,
        source_type="file_upload",
        file_path=saved_file_path,
        file_name=safe_filename,
        file_size=total_bytes,
        mime_type=file.content_type,
        row_count=len(df),
        column_count=len(df.columns),
        status="ready",
        columns_metadata=columns_metadata,
        duckdb_table_name=duckdb_table,
        created_by=current_user.id,
    )
    db.add(dataset)
    db.commit()
    db.refresh(dataset)

    return DatasetResponse.model_validate(dataset)


@router.get(
    "/",
    response_model=DatasetListResponse,
    summary="List all accessible datasets",
)
def list_datasets(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
) -> DatasetListResponse:
    """
    List datasets owned by current user or seeded demo datasets.
    """
    demo_user = db.query(User).filter(User.email == "demo@visualiq.ai").first()
    demo_user_id = demo_user.id if demo_user else None

    if current_user.role == "admin":
        datasets = db.query(Dataset).order_by(Dataset.created_at.desc()).all()
    else:
        filters = [Dataset.created_by == current_user.id]
        if demo_user_id:
            filters.append(Dataset.created_by == demo_user_id)
        datasets = db.query(Dataset).filter(or_(*filters)).order_by(Dataset.created_at.desc()).all()

    items = [DatasetResponse.model_validate(d) for d in datasets]
    return DatasetListResponse(items=items, total=len(items))


@router.get(
    "/{dataset_id}",
    response_model=DatasetResponse,
    summary="Get dataset details by ID",
)
def get_dataset(
    dataset_id: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
) -> DatasetResponse:
    """
    Retrieve full metadata and schema specification of a dataset by ID.
    """
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dataset with ID '{dataset_id}' not found.",
        )

    # Permission check: owner, admin, or demo dataset
    demo_user = db.query(User).filter(User.email == "demo@visualiq.ai").first()
    is_demo = demo_user and dataset.created_by == demo_user.id
    if dataset.created_by != current_user.id and current_user.role != "admin" and not is_demo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this dataset.",
        )

    return DatasetResponse.model_validate(dataset)


@router.get(
    "/{dataset_id}/preview",
    response_model=DatasetPreviewResponse,
    summary="Get tabular preview of dataset",
)
def preview_dataset(
    dataset_id: str,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
) -> DatasetPreviewResponse:
    """
    Fetch the first 100 rows and column definitions directly via DuckDB.
    """
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dataset with ID '{dataset_id}' not found.",
        )

    table_name = dataset.duckdb_table_name or f"ds_{dataset.id.replace('-', '_')}"

    try:
        preview = data_service.get_preview(table_name, limit=min(limit, 500))
    except Exception:
        # Re-register table if DuckDB connection or state was restarted
        parquet_path = None
        if dataset.file_path:
            candidate_parquet = os.path.splitext(dataset.file_path)[0] + ".parquet"
            if os.path.exists(candidate_parquet):
                parquet_path = candidate_parquet
            elif dataset.file_path.endswith(".parquet") and os.path.exists(dataset.file_path):
                parquet_path = dataset.file_path

        if parquet_path:
            try:
                data_service.register_in_duckdb(parquet_path, table_name)
                preview = data_service.get_preview(table_name, limit=min(limit, 500))
            except Exception as reg_err:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=f"Failed to query dataset preview: {str(reg_err)}",
                )
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Analytical table for this dataset is unavailable.",
            )

    return DatasetPreviewResponse(
        columns=preview["columns"],
        rows=preview["rows"],
        total_rows=preview.get("total_rows", dataset.row_count or 0),
    )


@router.get(
    "/{dataset_id}/profile",
    response_model=DatasetProfileResponse,
    summary="Generate statistical profile of dataset columns",
)
def profile_dataset(
    dataset_id: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
) -> DatasetProfileResponse:
    """
    Calculate comprehensive column-level profiling metrics: distributions, missing counts,
    cardinality, and top values.
    """
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dataset with ID '{dataset_id}' not found.",
        )

    # Locate source file
    source_file = dataset.file_path
    if not source_file or not os.path.exists(source_file):
        # Check parquet equivalent
        if dataset.file_path:
            candidate_parquet = os.path.splitext(dataset.file_path)[0] + ".parquet"
            if os.path.exists(candidate_parquet):
                source_file = candidate_parquet

    if not source_file or not os.path.exists(source_file):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Source data file for profiling cannot be located on disk.",
        )

    file_ext = source_file.rsplit(".", 1)[-1].lower()
    try:
        df = data_service.parse_file(source_file, file_ext)
        profiles = data_service.generate_profile(df)
        column_models = [ColumnProfile(**p) for p in profiles]
        return DatasetProfileResponse(
            dataset_id=dataset.id,
            row_count=len(df),
            column_count=len(df.columns),
            columns=column_models,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error profiling dataset: {str(e)}",
        )


@router.delete(
    "/{dataset_id}",
    summary="Delete a dataset",
)
def delete_dataset(
    dataset_id: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """
    Permanently delete a dataset record, remove parquet/data files, and drop DuckDB table.
    """
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dataset with ID '{dataset_id}' not found.",
        )

    if dataset.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this dataset.",
        )

    table_name = dataset.duckdb_table_name or f"ds_{dataset.id.replace('-', '_')}"

    # Drop DuckDB table
    try:
        clean_table = data_service.sanitize_table_name(table_name)
        duckdb_manager.execute_query(f"DROP TABLE IF EXISTS {clean_table};")
    except Exception:
        pass

    # Remove files on disk
    if dataset.file_path and os.path.exists(dataset.file_path):
        dataset_dir = os.path.dirname(os.path.abspath(dataset.file_path))
        # Ensure we don't accidentally remove the shared demo dir
        if not dataset_dir.endswith("demo"):
            shutil.rmtree(dataset_dir, ignore_errors=True)
        else:
            try:
                os.remove(dataset.file_path)
                parquet_f = os.path.splitext(dataset.file_path)[0] + ".parquet"
                if os.path.exists(parquet_f):
                    os.remove(parquet_f)
            except OSError:
                pass

    db.delete(dataset)
    db.commit()

    return {
        "status": "success",
        "message": f"Dataset '{dataset.name}' (ID: {dataset_id}) has been permanently deleted.",
    }


# -------------------------------------------------------------
# Fast Semantic Field Profiling & Auto-Relationship Endpoints
# -------------------------------------------------------------
@router.get(
    "/smart-profile/{table_name}",
    summary="Fast Semantic Field & Aggregation Profiling",
    description="Detects semantic data types (currency, percentage, dates, geo), classifies measures vs dimensions, and suggests aggregations.",
)
def get_smart_field_profile(table_name: str = "demo_sales") -> Dict[str, Any]:
    try:
        return data_service.get_smart_semantic_profile(table_name)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to profile table '{table_name}': {str(e)}",
        )


@router.get(
    "/modeling/relationships",
    summary="Auto-Detect Table Entity Relationships",
    description="Detects primary/foreign key connections and cardinality across tables in the analytical model.",
)
def get_table_relationships() -> List[Dict[str, Any]]:
    return data_service.detect_table_relationships()

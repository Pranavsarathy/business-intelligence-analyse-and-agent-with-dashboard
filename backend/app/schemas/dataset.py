from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict


class ColumnProfile(BaseModel):
    """Detailed profile and summary statistics for a dataset column."""

    name: str
    dtype: str
    null_count: int
    distinct_count: int
    min: Optional[Any] = None
    max: Optional[Any] = None
    mean: Optional[float] = None
    median: Optional[float] = None
    std: Optional[float] = None
    top_values: Optional[List[Dict[str, Any]]] = None
    sample_values: Optional[List[Any]] = None


class DatasetResponse(BaseModel):
    """Complete representation of a dataset entity."""

    id: str
    name: str
    description: Optional[str] = None
    source_type: str
    file_path: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[int] = None
    mime_type: Optional[str] = None
    row_count: Optional[int] = None
    column_count: Optional[int] = None
    status: str
    columns_metadata: Optional[List[Dict[str, Any]]] = None
    duckdb_table_name: Optional[str] = None
    created_by: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DatasetListResponse(BaseModel):
    """List response wrapper for datasets."""

    items: List[DatasetResponse]
    total: int


class DatasetPreviewResponse(BaseModel):
    """Tabular preview containing column headers, rows, and total row count."""

    columns: List[str]
    rows: List[Dict[str, Any]]
    total_rows: int


class DatasetProfileResponse(BaseModel):
    """Statistical profile of a dataset."""

    dataset_id: str
    row_count: int
    column_count: int
    columns: List[ColumnProfile]

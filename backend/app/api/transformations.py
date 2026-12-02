import os
import re
import logging
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import get_optional_current_user, get_db
from app.core.database import duckdb_manager
from app.models.dataset import Dataset
from app.models.user import User
from app.services.data_service import data_service

logger = logging.getLogger("visualiq.transformations")
router = APIRouter()


class TransformStep(BaseModel):
    action: str  # filter, sort, rename, drop_column, change_type, text_transform, fill_na, calculated_column
    params: Dict[str, Any] = Field(default_factory=dict)


class TransformRequest(BaseModel):
    steps: List[TransformStep]


@router.post(
    "/{dataset_id}/preview-transformations",
    summary="Preview applied transformation pipeline without overwriting dataset",
)
def preview_transformations(
    dataset_id: str,
    payload: TransformRequest,
    limit: int = 50,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """
    Simulates a sequence of PowerQuery-style transformation steps on DuckDB table
    and returns transformed sample rows and updated column statistics.
    """
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    base_table = dataset.duckdb_table_name or f"ds_{dataset.id.replace('-', '_')}"

    # Build dynamic SQL query representing the transformation pipeline
    current_cte = f"SELECT * FROM {base_table}"

    for idx, step in enumerate(payload.steps):
        action = step.action
        p = step.params

        if action == "filter":
            col = re.sub(r"[^a-zA-Z0-9_]", "", str(p.get("column", "")))
            op = p.get("operator", "=")
            val = p.get("value")
            if col and op and val is not None:
                if op == "=":
                    clause = f"{col} = '{val}'" if isinstance(val, str) else f"{col} = {val}"
                elif op == "!=":
                    clause = f"{col} != '{val}'" if isinstance(val, str) else f"{col} != {val}"
                elif op in (">", "<", ">=", "<="):
                    clause = f"{col} {op} {val}"
                elif op == "contains":
                    clause = f"{col} LIKE '%{val}%'"
                else:
                    clause = "1=1"
                current_cte = f"SELECT * FROM ({current_cte}) AS step_{idx} WHERE {clause}"

        elif action == "sort":
            col = re.sub(r"[^a-zA-Z0-9_]", "", str(p.get("column", "")))
            direction = "DESC" if str(p.get("direction", "")).lower() == "desc" else "ASC"
            if col:
                current_cte = f"SELECT * FROM ({current_cte}) AS step_{idx} ORDER BY {col} {direction}"

        elif action == "drop_column":
            col = re.sub(r"[^a-zA-Z0-9_]", "", str(p.get("column", "")))
            if col:
                current_cte = f"SELECT * EXCLUDE ({col}) FROM ({current_cte}) AS step_{idx}"

        elif action == "rename":
            old_c = re.sub(r"[^a-zA-Z0-9_]", "", str(p.get("old_name", "")))
            new_c = re.sub(r"[^a-zA-Z0-9_]", "", str(p.get("new_name", "")))
            if old_c and new_c:
                current_cte = f"SELECT * RENAME ({old_c} AS {new_c}) FROM ({current_cte}) AS step_{idx}"

        elif action == "text_transform":
            col = re.sub(r"[^a-zA-Z0-9_]", "", str(p.get("column", "")))
            mode = p.get("mode", "uppercase")
            if col:
                if mode == "uppercase":
                    expr = f"UPPER({col})"
                elif mode == "lowercase":
                    expr = f"LOWER({col})"
                else:
                    expr = f"TRIM({col})"
                current_cte = f"SELECT * REPLACE ({expr} AS {col}) FROM ({current_cte}) AS step_{idx}"

        elif action == "fill_na":
            col = re.sub(r"[^a-zA-Z0-9_]", "", str(p.get("column", "")))
            val = p.get("value", "")
            if col:
                val_expr = f"'{val}'" if isinstance(val, str) else str(val)
                current_cte = f"SELECT * REPLACE (COALESCE({col}, {val_expr}) AS {col}) FROM ({current_cte}) AS step_{idx}"

    # Get row count & preview rows
    try:
        count_res = duckdb_manager.execute_query(f"SELECT COUNT(*) as total FROM ({current_cte}) AS preview_cnt;")
        total_rows = count_res[0]["total"] if count_res else 0

        preview_rows = duckdb_manager.execute_query(f"SELECT * FROM ({current_cte}) AS preview_data LIMIT {limit};")
        columns = list(preview_rows[0].keys()) if preview_rows else []

        return {
            "dataset_id": dataset_id,
            "columns": columns,
            "rows": preview_rows,
            "total_rows": total_rows,
            "applied_steps_count": len(payload.steps),
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Transformation execution error: {str(e)}")

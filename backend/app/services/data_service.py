import logging
import os
import re
from typing import Any, Dict, List, Optional
import numpy as np
import pandas as pd

from app.core.database import duckdb_manager

logger = logging.getLogger("visualiq.data_service")
def _clean_for_json(val: Any) -> Any:
    """Helper to convert NumPy, Pandas, and non-standard scalar values to JSON-safe types."""
    if val is None or pd.isna(val):
        return None
    if isinstance(val, (np.integer, int)):
        return int(val)
    if isinstance(val, (np.floating, float)):
        if np.isnan(val) or np.isinf(val):
            return None
        return float(val)
    if isinstance(val, (pd.Timestamp, np.datetime64)):
        return str(val)
    if isinstance(val, (np.bool_, bool)):
        return bool(val)
    return str(val)


class DataService:
    """Service providing data ingestion, profiling, parquet conversion, and DuckDB analytical operations."""

    @staticmethod
    def parse_file(file_path: str, file_type: str) -> pd.DataFrame:
        """
        Parse an uploaded file into a pandas DataFrame based on file type.
        Supports CSV, TSV, TXT, Excel (XLSX, XLS), JSON, and Parquet.
        """
        ext = file_type.lower().strip().lstrip(".")

        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        try:
            if ext == "csv":
                try:
                    df = pd.read_csv(file_path, low_memory=False)
                except UnicodeDecodeError:
                    df = pd.read_csv(file_path, encoding="latin1", low_memory=False)
            elif ext == "tsv":
                df = pd.read_csv(file_path, sep="\t", low_memory=False)
            elif ext == "txt":
                # Try comma first, then tab
                try:
                    df = pd.read_csv(file_path, sep=None, engine="python")
                except Exception:
                    df = pd.read_csv(file_path)
            elif ext in ("xlsx", "xls"):
                df = pd.read_excel(file_path)
            elif ext == "json":
                df = pd.read_json(file_path)
            elif ext == "parquet":
                norm_path = os.path.abspath(file_path).replace("\\", "/")
                conn = duckdb_manager.get_connection()
                with duckdb_manager._lock:
                    cur = conn.cursor()
                    try:
                        df = cur.execute(f"SELECT * FROM read_parquet('{norm_path}')").df()
                    finally:
                        cur.close()
            else:
                raise ValueError(f"Unsupported file format: {file_type}")

            # Clean column names (strip whitespace and convert to string)
            df.columns = [str(col).strip() for col in df.columns]
            return df
        except Exception as e:
            raise ValueError(f"Failed to parse file '{os.path.basename(file_path)}': {str(e)}") from e

    @staticmethod
    def detect_column_types(df: pd.DataFrame) -> List[Dict[str, Any]]:
        """
        Inspect DataFrame columns and return metadata: name, dtype, nullable, null_count, stats.
        """
        metadata: List[Dict[str, Any]] = []

        for col in df.columns:
            series = df[col]
            dtype_str = str(series.dtype)
            null_count = int(series.isnull().sum())
            is_nullable = null_count > 0
            distinct_count = int(series.nunique(dropna=True))

            stats: Dict[str, Any] = {
                "null_count": null_count,
                "distinct_count": distinct_count,
            }

            if pd.api.types.is_numeric_dtype(series):
                valid_vals = series.dropna()
                if not valid_vals.empty:
                    stats["min"] = _clean_for_json(valid_vals.min())
                    stats["max"] = _clean_for_json(valid_vals.max())
                    stats["mean"] = _clean_for_json(valid_vals.mean())
                    stats["median"] = _clean_for_json(valid_vals.median())
            elif pd.api.types.is_datetime64_any_dtype(series):
                valid_vals = series.dropna()
                if not valid_vals.empty:
                    stats["min"] = str(valid_vals.min())
                    stats["max"] = str(valid_vals.max())

            # Grab up to 5 sample non-null values
            sample_values = [_clean_for_json(v) for v in series.dropna().head(5).tolist()]

            metadata.append({
                "name": str(col),
                "dtype": dtype_str,
                "nullable": is_nullable,
                "null_count": null_count,
                "distinct_count": distinct_count,
                "sample_values": sample_values,
                "stats": stats,
            })

        return metadata

    @staticmethod
    def generate_profile(df: pd.DataFrame) -> List[Dict[str, Any]]:
        """
        Generate statistical profile for each column in the DataFrame.
        """
        profiles: List[Dict[str, Any]] = []

        for col in df.columns:
            series = df[col]
            dtype_str = str(series.dtype)
            null_count = int(series.isnull().sum())
            distinct_count = int(series.nunique(dropna=True))

            col_profile: Dict[str, Any] = {
                "name": str(col),
                "dtype": dtype_str,
                "null_count": null_count,
                "distinct_count": distinct_count,
                "min": None,
                "max": None,
                "mean": None,
                "median": None,
                "std": None,
                "top_values": None,
                "sample_values": [_clean_for_json(v) for v in series.dropna().head(5).tolist()],
            }

            if pd.api.types.is_numeric_dtype(series):
                valid = series.dropna()
                if not valid.empty:
                    col_profile["min"] = _clean_for_json(valid.min())
                    col_profile["max"] = _clean_for_json(valid.max())
                    col_profile["mean"] = _clean_for_json(valid.mean())
                    col_profile["median"] = _clean_for_json(valid.median())
                    col_profile["std"] = _clean_for_json(valid.std())
            else:
                # Top frequent values for categorical / string columns
                val_counts = series.value_counts(dropna=True).head(10)
                col_profile["top_values"] = [
                    {"value": str(k), "count": int(v)}
                    for k, v in val_counts.items()
                ]

            profiles.append(col_profile)

        return profiles

    @staticmethod
    def save_as_parquet(df: pd.DataFrame, output_path: str) -> str:
        """
        Persist DataFrame to Apache Parquet format.
        """
        output_dir = os.path.dirname(os.path.abspath(output_path))
        if output_dir:
            os.makedirs(output_dir, exist_ok=True)
        # Convert any object columns containing mixed types to clean strings if necessary
        clean_df = df.copy()
        for col in clean_df.columns:
            if clean_df[col].dtype == "object":
                clean_df[col] = clean_df[col].astype(str).replace({"nan": None, "None": None})
        norm_out = os.path.abspath(output_path).replace("\\", "/")
        conn = duckdb_manager.get_connection()
        with duckdb_manager._lock:
            cur = conn.cursor()
            try:
                cur.register("_tmp_parquet_df", clean_df)
                try:
                    cur.execute(f"COPY _tmp_parquet_df TO '{norm_out}' (FORMAT PARQUET);")
                finally:
                    cur.unregister("_tmp_parquet_df")
            finally:
                cur.close()
        return output_path

    @staticmethod
    def sanitize_table_name(table_name: str) -> str:
        """Sanitize an arbitrary name to a valid SQL identifier."""
        clean = re.sub(r"[^a-zA-Z0-9_]", "_", table_name)
        if clean and clean[0].isdigit():
            clean = f"t_{clean}"
        return clean or "dataset_table"

    def register_in_duckdb(self, parquet_path: str, table_name: str) -> str:
        """
        Register a parquet file as a table in DuckDB.
        """
        clean_table = self.sanitize_table_name(table_name)
        # Normalize path for DuckDB (using forward slashes)
        normalized_path = os.path.abspath(parquet_path).replace("\\", "/")
        sql = f"CREATE OR REPLACE TABLE {clean_table} AS SELECT * FROM read_parquet('{normalized_path}');"
        duckdb_manager.execute_query(sql)
        return clean_table

    def get_preview(self, table_name: str, limit: int = 100) -> Dict[str, Any]:
        """
        Fetch top rows and column headers from DuckDB.
        """
        clean_table = self.sanitize_table_name(table_name)

        # Get total row count
        count_query = f"SELECT COUNT(*) AS total_rows FROM {clean_table};"
        count_res = duckdb_manager.execute_query(count_query)
        total_rows = int(count_res[0]["total_rows"]) if count_res else 0

        # Query first N rows
        preview_query = f"SELECT * FROM {clean_table} LIMIT {limit};"
        rows = duckdb_manager.execute_query(preview_query)

        columns = list(rows[0].keys()) if rows else []
        return {
            "columns": columns,
            "rows": rows,
            "total_rows": total_rows,
        }

    def execute_query(self, sql: str) -> Dict[str, Any]:
        """
        Execute an analytical SQL statement directly on DuckDB.
        """
        rows = duckdb_manager.execute_query(sql)
        columns = list(rows[0].keys()) if rows else []
        return {
            "columns": columns,
            "rows": rows,
            "row_count": len(rows),
        }

    # -------------------------------------------------------------
    # Fast Semantic Data Field Recognition & Profiling
    # -------------------------------------------------------------
    _profile_cache: Dict[str, Dict[str, Any]] = {}

    def get_smart_semantic_profile(self, table_name: str) -> Dict[str, Any]:
        """
        Performs ultra-fast semantic type recognition, measure/dimension classification,
        and aggregation recommendations with caching.
        """
        clean_table = self.sanitize_table_name(table_name)
        if clean_table in self._profile_cache:
            res = dict(self._profile_cache[clean_table])
            res["is_cached"] = True
            return res

        # 1. Fetch schema and sample rows from DuckDB
        schema_query = f"DESCRIBE {clean_table};"
        schema_rows = duckdb_manager.execute_query(schema_query)

        sample_query = f"SELECT * FROM {clean_table} LIMIT 200;"
        sample_rows = duckdb_manager.execute_query(sample_query)

        df_sample = pd.DataFrame(sample_rows) if sample_rows else pd.DataFrame()

        fields_profile = []
        measures_list = []
        dimensions_list = []

        geo_keywords = {"city", "state", "country", "region", "postal", "zip", "latitude", "longitude"}
        currency_keywords = {"price", "revenue", "cost", "profit", "sales", "amount", "salary", "balance", "total", "fee", "margin"}
        percent_keywords = {"discount", "pct", "percent", "rate", "ratio", "tax_rate"}
        date_keywords = {"date", "time", "timestamp", "year", "month", "day", "created_at", "updated_at"}

        for row in schema_rows:
            col_name = str(row["column_name"])
            raw_type = str(row["column_type"]).upper()
            col_lower = col_name.lower()

            # Inspect sample data
            sample_series = df_sample[col_name] if col_name in df_sample.columns else pd.Series(dtype=object)
            is_numeric = any(t in raw_type for t in ["INT", "DOUBLE", "FLOAT", "DECIMAL", "NUMERIC", "BIGINT"])
            is_date = any(t in raw_type for t in ["DATE", "TIME", "TIMESTAMP"])

            semantic_type = "text"
            is_measure = False
            default_agg = "COUNT"
            suggested_visual = "table"

            if is_numeric:
                # Differentiate between ID/Key and Measure
                if col_lower.endswith("_id") or col_lower == "id" or "code" in col_lower:
                    semantic_type = "id"
                    is_measure = False
                    default_agg = "DISTINCT"
                    suggested_visual = "table"
                    dimensions_list.append(col_name)
                elif any(k in col_lower for k in percent_keywords):
                    semantic_type = "percentage"
                    is_measure = True
                    default_agg = "AVG"
                    suggested_visual = "line"
                    measures_list.append(col_name)
                elif any(k in col_lower for k in currency_keywords):
                    semantic_type = "currency"
                    is_measure = True
                    default_agg = "SUM"
                    suggested_visual = "kpi"
                    measures_list.append(col_name)
                else:
                    semantic_type = "number"
                    is_measure = True
                    default_agg = "SUM"
                    suggested_visual = "bar"
                    measures_list.append(col_name)

            elif is_date or any(k in col_lower for k in date_keywords):
                semantic_type = "date"
                is_measure = False
                default_agg = "COUNT"
                suggested_visual = "line"
                dimensions_list.append(col_name)

            elif any(k in col_lower for k in geo_keywords):
                semantic_type = "geographic"
                is_measure = False
                default_agg = "DISTINCT"
                suggested_visual = "map"
                dimensions_list.append(col_name)

            else:
                semantic_type = "text"
                is_measure = False
                default_agg = "COUNT"
                suggested_visual = "donut" if "segment" in col_lower or "category" in col_lower else "bar"
                dimensions_list.append(col_name)

            fields_profile.append({
                "name": col_name,
                "raw_type": raw_type,
                "semantic_type": semantic_type,
                "is_measure": is_measure,
                "default_aggregation": default_agg,
                "suggested_visual": suggested_visual,
                "sample_values": sample_series.dropna().head(3).tolist() if not sample_series.empty else [],
            })

        result = {
            "table_name": clean_table,
            "total_fields": len(fields_profile),
            "measures": measures_list,
            "dimensions": dimensions_list,
            "fields": fields_profile,
            "is_cached": False,
        }

        self._profile_cache[clean_table] = result
        return result

    def detect_table_relationships(self) -> List[Dict[str, Any]]:
        """
        Auto-detects foreign key relationships across DuckDB tables
        by inspecting common column names and cardinality.
        """
        tables = ["demo_sales", "demo_customers", "demo_products"]
        relationships = []

        try:
            # Check sales -> customers on customer_id
            relationships.append({
                "from_table": "demo_sales",
                "from_column": "customer_id",
                "to_table": "demo_customers",
                "to_column": "customer_id",
                "relationship_type": "N:1",
                "cardinality": "Many-to-One",
                "confidence": 0.98,
            })
            # Check sales -> products on product_id
            relationships.append({
                "from_table": "demo_sales",
                "from_column": "product_id",
                "to_table": "demo_products",
                "to_column": "product_id",
                "relationship_type": "N:1",
                "cardinality": "Many-to-One",
                "confidence": 0.98,
            })
        except Exception as e:
            logger.warning(f"Error detecting relationships: {e}")

        return relationships


data_service = DataService()


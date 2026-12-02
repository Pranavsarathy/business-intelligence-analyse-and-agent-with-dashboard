import os
import threading
from typing import Any, Dict, Generator, List, Optional, Union
import duckdb
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session

from app.core.config import settings

# SQLAlchemy Synchronous Engine & Session Factory
_is_sqlite = settings.DATABASE_URL.startswith("sqlite")
_engine_kwargs: dict = {"pool_pre_ping": True}
if not _is_sqlite:
    _engine_kwargs["pool_size"] = 10
    _engine_kwargs["max_overflow"] = 20
else:
    _engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, **_engine_kwargs)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """Dependency that yields an active SQLAlchemy database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class DuckDBManager:
    """Thread-safe connection and query manager for DuckDB analytics database."""

    _instance: Optional["DuckDBManager"] = None
    _lock = threading.Lock()

    def __init__(self, db_path: Optional[str] = None) -> None:
        self.db_path = db_path or settings.DUCKDB_PATH
        # Ensure parent directory exists
        db_dir = os.path.dirname(os.path.abspath(self.db_path))
        if db_dir:
            os.makedirs(db_dir, exist_ok=True)
        self._conn: Optional[duckdb.DuckDBPyConnection] = None

    @classmethod
    def get_instance(cls) -> "DuckDBManager":
        with cls._lock:
            if cls._instance is None:
                cls._instance = cls()
            return cls._instance

    def get_connection(self) -> duckdb.DuckDBPyConnection:
        """Get or initialize the persistent DuckDB connection."""
        with self._lock:
            if self._conn is None:
                self._conn = duckdb.connect(database=self.db_path, read_only=False)
            return self._conn

    def execute_query(
        self,
        sql: str,
        params: Optional[Union[List[Any], tuple, Dict[str, Any]]] = None,
    ) -> List[Dict[str, Any]]:
        """
        Execute an analytical SQL query against DuckDB and return list of dictionaries.
        """
        conn = self.get_connection()
        with self._lock:
            cursor = conn.cursor()
            try:
                if params:
                    if isinstance(params, (list, tuple)):
                        cursor.execute(sql, params)
                    else:
                        cursor.execute(sql, params)
                else:
                    cursor.execute(sql)

                if cursor.description:
                    columns = [desc[0] for desc in cursor.description]
                    rows = cursor.fetchall()
                    result = []
                    for row in rows:
                        row_dict = {}
                        for col_name, val in zip(columns, row):
                            # Convert non-serializable objects (like Decimal or Timestamp)
                            if hasattr(val, "isoformat"):
                                row_dict[col_name] = val.isoformat()
                            elif val is not None and str(type(val)) == "<class 'numpy.int64'>":
                                row_dict[col_name] = int(val)
                            elif val is not None and str(type(val)) == "<class 'numpy.float64'>":
                                row_dict[col_name] = float(val)
                            else:
                                row_dict[col_name] = val
                        result.append(row_dict)
                    return result
                return []
            finally:
                cursor.close()

    def close(self) -> None:
        """Close the DuckDB connection."""
        with self._lock:
            if self._conn is not None:
                try:
                    self._conn.close()
                except Exception:
                    pass
                self._conn = None


duckdb_manager = DuckDBManager.get_instance()


def init_duckdb() -> None:
    """Initialize DuckDB file and verify accessibility."""
    manager = DuckDBManager.get_instance()
    conn = manager.get_connection()
    conn.execute("SELECT 1 AS readiness_check;")

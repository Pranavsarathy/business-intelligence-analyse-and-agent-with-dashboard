import os
from typing import List, Optional
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

_IS_VERCEL = bool(os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV"))
_DEFAULT_DB_URL = "sqlite:////tmp/visualiq.db" if _IS_VERCEL else "sqlite:///./data/visualiq.db"
_DEFAULT_DUCKDB_PATH = "/tmp/visualiq.duckdb" if _IS_VERCEL else "./data/visualiq.duckdb"
_DEFAULT_UPLOAD_DIR = "/tmp/uploads" if _IS_VERCEL else "./uploads"


class Settings(BaseSettings):
    # Existing settings …
    # Add Groq API key (kept secret, not exposed to frontend)
    GROQ_API_KEY: Optional[str] = Field(None, env="GROQ_API_KEY")
    """Application settings loaded from environment variables and .env file."""

    PROJECT_NAME: str = "VisualIQ AI API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"

    # Database & Storage
    DATABASE_URL: str = Field(
        default=_DEFAULT_DB_URL,
        description="SQLAlchemy database connection URL (use postgresql:// for production)",
    )
    REDIS_URL: str = Field(
        default="redis://localhost:6379/0",
        description="Redis connection URL",
    )
    DUCKDB_PATH: str = Field(
        default=_DEFAULT_DUCKDB_PATH,
        description="Path to local DuckDB analytics database file",
    )
    UPLOAD_DIR: str = Field(
        default=_DEFAULT_UPLOAD_DIR,
        description="Local directory for file uploads",
    )
    MAX_UPLOAD_SIZE_MB: int = Field(
        default=500,
        description="Maximum file upload size in megabytes",
    )

    # Security & JWT
    SECRET_KEY: str = Field(
        default="change-me-in-production",
        description="Cryptographic secret key for signing JWT tokens",
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # AI Configuration
    AI_PROVIDER: str = "openai"
    AI_API_KEY: str = ""
    AI_MODEL: str = "gpt-4"

    # Demo Data Seeding
    DEMO_DATA_SEED: bool = True

    # CORS Configuration
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()

# Ensure directories exist
os.makedirs(os.path.abspath(settings.UPLOAD_DIR), exist_ok=True)
duckdb_dir = os.path.dirname(os.path.abspath(settings.DUCKDB_PATH))
if duckdb_dir:
    os.makedirs(duckdb_dir, exist_ok=True)

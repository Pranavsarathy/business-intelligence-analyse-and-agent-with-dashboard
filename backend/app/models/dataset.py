import uuid
from typing import TYPE_CHECKING
from sqlalchemy import BigInteger, Column, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class Dataset(Base, TimestampMixin):
    """Dataset entity representing uploaded files, connected DB tables, or analytical views."""

    __tablename__ = "datasets"
    __allow_unmapped__ = True

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )
    name = Column(
        String(255),
        nullable=False,
    )
    description = Column(
        Text,
        nullable=True,
    )
    source_type = Column(
        String(50),
        default="file_upload",
        nullable=False,
    )  # file_upload, database, api
    file_path = Column(
        String(1024),
        nullable=True,
    )
    file_name = Column(
        String(255),
        nullable=True,
    )
    file_size = Column(
        BigInteger,
        nullable=True,
    )
    mime_type = Column(
        String(100),
        nullable=True,
    )
    row_count = Column(
        Integer,
        nullable=True,
    )
    column_count = Column(
        Integer,
        nullable=True,
    )
    status = Column(
        String(50),
        default="ready",
        nullable=False,
    )  # uploading, processing, ready, error
    columns_metadata = Column(
        JSON,
        nullable=True,
    )  # list of {name, dtype, nullable, stats}
    duckdb_table_name = Column(
        String(255),
        nullable=True,
    )
    created_by = Column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Relationship
    creator = relationship(
        "User",
        back_populates="datasets",
    )

    def __repr__(self) -> str:
        return f"<Dataset id={self.id} name={self.name} rows={self.row_count}>"

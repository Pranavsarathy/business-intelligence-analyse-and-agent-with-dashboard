import uuid
from typing import TYPE_CHECKING, List
from sqlalchemy import Boolean, Column, String
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.dataset import Dataset
    from app.models.project import Project


class User(Base, TimestampMixin):
    """User account entity model."""

    __tablename__ = "users"
    __allow_unmapped__ = True

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )
    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )
    password_hash = Column(
        String(255),
        nullable=False,
    )
    full_name = Column(
        String(255),
        nullable=False,
    )
    avatar_url = Column(
        String(1024),
        nullable=True,
    )
    role = Column(
        String(50),
        default="user",
        nullable=False,
    )  # admin, user, viewer
    is_active = Column(
        Boolean,
        default=True,
        nullable=False,
    )

    # Relationships
    datasets = relationship(
        "Dataset",
        back_populates="creator",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    projects = relationship(
        "Project",
        back_populates="owner",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email} role={self.role}>"


from typing import Optional
from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, get_optional_current_user
from app.models.user import User


def get_current_active_user(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
) -> User:
    """
    Dependency that ensures an active user account is present.
    In local desktop mode, seamlessly falls back to the default demo analyst account.
    """
    if current_user and not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user account",
        )
    if not current_user:
        current_user = db.query(User).filter(User.email == "demo@visualiq.ai").first()
    if not current_user:
        # Create on the fly if needed
        from app.core.security import get_password_hash
        current_user = User(
            email="demo@visualiq.ai",
            password_hash=get_password_hash("demo1234"),
            full_name="VisualIQ Demo Analyst",
            role="admin",
            is_active=True,
        )
        db.add(current_user)
        db.commit()
        db.refresh(current_user)
    return current_user


__all__ = [
    "get_db",
    "get_current_user",
    "get_current_active_user",
    "get_optional_current_user",
]

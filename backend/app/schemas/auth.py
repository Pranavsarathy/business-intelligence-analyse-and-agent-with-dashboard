from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegisterRequest(BaseModel):
    """Schema for user registration."""

    email: EmailStr
    password: str = Field(min_length=8, description="Password must be at least 8 characters long")
    full_name: str = Field(min_length=1, max_length=255)


class LoginRequest(BaseModel):
    """Schema for user authentication."""

    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Public user profile schema."""

    id: str
    email: str
    full_name: str
    avatar_url: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    """Schema for authentication tokens response."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse

# backend/app/modules/system/users/schemas.py
from pydantic import BaseModel, EmailStr, field_validator
from uuid import UUID
from datetime import datetime
from typing import Optional, List


# ---------- Role Reference (for response) ----------
class RoleRef(BaseModel):
    id: UUID
    name: str

    class Config:
        from_attributes = True


# ---------- Base ----------
class UserBase(BaseModel):
    user_id: str
    first_name: str
    last_name: Optional[str] = None
    email: Optional[str] = None


# ---------- Create ----------
class UserCreate(UserBase):
    password: str
    is_active: Optional[bool] = True
    role_ids: Optional[List[UUID]] = []  # List of role IDs to assign

    @field_validator('user_id')
    @classmethod
    def validate_user_id(cls, v):
        if len(v) < 3:
            raise ValueError('user_id must be at least 3 characters')
        return v.strip()

    @field_validator('password')
    @classmethod
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('password must be at least 6 characters')
        return v


# ---------- Update ----------
class UserUpdate(BaseModel):
    user_id: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None  # If provided, will be hashed
    is_active: Optional[bool] = None
    role_ids: Optional[List[UUID]] = None  # List of role IDs to assign

    @field_validator('password')
    @classmethod
    def validate_password(cls, v):
        if v is not None and len(v) < 6:
            raise ValueError('password must be at least 6 characters')
        return v


# ---------- Response ----------
class UserResponse(BaseModel):
    id: UUID
    user_id: str
    first_name: str
    last_name: Optional[str] = None
    email: Optional[str] = None
    is_active: bool
    roles: List[RoleRef] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ---------- List Response (lighter) ----------
class UserListResponse(BaseModel):
    id: UUID
    user_id: str
    first_name: str
    last_name: Optional[str] = None
    email: Optional[str] = None
    is_active: bool
    roles: List[RoleRef] = []
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

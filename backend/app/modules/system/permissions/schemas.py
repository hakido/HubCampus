# app/modules/system/permissions/schemas.py
import uuid
from datetime import datetime
from pydantic import BaseModel, field_validator


def uuid_bytes_to_str(v):
    if isinstance(v, (bytes, bytearray)):
        return uuid.UUID(bytes=v).hex
    return v


# ============================================================
# BASE
# ============================================================
class PermissionBase(BaseModel):
    name: str
    description: str | None = None
    is_active: bool = True


# ============================================================
# CREATE
# ============================================================
class PermissionCreate(PermissionBase):
    pass


# ============================================================
# UPDATE
# ============================================================
class PermissionUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    is_active: bool | None = None


# ============================================================
# PERMISSION RESPONSE
# ============================================================
class PermissionOut(PermissionBase):
    id: str
    created_at: datetime
    updated_at: datetime

    # Convert binary UUID → hex string
    @field_validator("id", mode="before")
    def convert_uuid(cls, v):
        return uuid_bytes_to_str(v)

    class Config:
        orm_mode = True


# ============================================================
# LIST RESPONSE
# ============================================================
class PermissionListOut(BaseModel):
    id: str
    name: str
    description: str | None
    is_active: bool

    @field_validator("id", mode="before")
    def convert_uuid(cls, v):
        return uuid_bytes_to_str(v)

    class Config:
        orm_mode = True

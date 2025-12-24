# app/modules/system/field_security/schemas.py
import uuid
from datetime import datetime
from pydantic import BaseModel, field_validator, Field
from typing import Optional


def uuid_bytes_to_str(v):
    if isinstance(v, (bytes, bytearray)):
        return uuid.UUID(bytes=v).hex
    return v


# ============================================================
# ENTITY FIELD SCHEMAS
# ============================================================
class EntityFieldBase(BaseModel):
    module_key: str
    entity_key: str
    field_name: str
    field_label: str
    order_index: int = 0
    is_active: bool = True


class EntityFieldCreate(EntityFieldBase):
    pass


class EntityFieldUpdate(BaseModel):
    field_label: Optional[str] = None
    order_index: Optional[int] = None
    is_active: Optional[bool] = None


class EntityFieldOut(EntityFieldBase):
    id: str
    created_at: datetime
    updated_at: datetime

    @field_validator("id", mode="before")
    def convert_uuid(cls, v):
        return uuid_bytes_to_str(v)

    class Config:
        from_attributes = True


# ============================================================
# ROLE FIELD PERMISSION SCHEMAS
# ============================================================
class RoleFieldPermissionBase(BaseModel):
    can_view: bool = True
    can_create: bool = True
    can_edit: bool = True


class RoleFieldPermissionCreate(RoleFieldPermissionBase):
    role_id: str
    entity_field_id: str


class RoleFieldPermissionUpdate(BaseModel):
    can_view: Optional[bool] = None
    can_create: Optional[bool] = None
    can_edit: Optional[bool] = None


class RoleFieldPermissionOut(RoleFieldPermissionBase):
    id: str
    role_id: str
    entity_field_id: str
    created_at: datetime
    updated_at: datetime

    @field_validator("id", "role_id", "entity_field_id", mode="before")
    def convert_uuid(cls, v):
        return uuid_bytes_to_str(v)

    class Config:
        from_attributes = True


# ============================================================
# COMBINED FIELD PERMISSION (for UI)
# ============================================================
class FieldPermissionItem(BaseModel):
    """Single field with its permission state for a role"""
    field_id: str
    field_name: str
    field_label: str
    can_view: bool = True
    can_create: bool = True
    can_edit: bool = True

    @field_validator("field_id", mode="before")
    def convert_uuid(cls, v):
        return uuid_bytes_to_str(v)


class EntityFieldPermissions(BaseModel):
    """All fields and their permissions for a role+entity combo"""
    role_id: str
    module_key: str
    entity_key: str
    fields: list[FieldPermissionItem] = Field(default_factory=list)


# ============================================================
# BULK SYNC REQUEST
# ============================================================
class FieldPermissionSync(BaseModel):
    """Sync field permissions for a role+entity"""
    field_id: str
    can_view: bool = True
    can_create: bool = True
    can_edit: bool = True


class FieldPermissionSyncRequest(BaseModel):
    """Request to sync field permissions for a role+entity"""
    role_id: str
    module_key: str
    entity_key: str
    permissions: list[FieldPermissionSync]


# ============================================================
# BULK CREATE FIELDS REQUEST
# ============================================================
class BulkFieldCreate(BaseModel):
    """Create multiple fields for an entity at once"""
    module_key: str
    entity_key: str
    fields: list[dict]  # [{field_name, field_label, order_index}]

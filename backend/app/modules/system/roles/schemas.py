from pydantic import BaseModel, Field
from typing import List
from uuid import UUID


# ============================================================
# PERMISSION READ SCHEMA
# ============================================================
class PermissionRead(BaseModel):
    id: UUID
    name: str
    description: str | None = None

    class Config:
        from_attributes = True


# ============================================================
# ROLE READ SCHEMA
# ============================================================
class RoleRead(BaseModel):
    id: UUID
    name: str
    description: str | None
    is_active: bool
    permissions: List[PermissionRead] = Field(default_factory=list)

    class Config:
        from_attributes = True


# ============================================================
# ROLE CREATE
# ============================================================
class RoleCreate(BaseModel):
    name: str
    description: str | None = None


# ============================================================
# ROLE UPDATE
# ============================================================
class RoleUpdate(BaseModel):
    name: str
    description: str | None
    is_active: bool


# ============================================================
# BULK SYNC PERMISSIONS
# ============================================================
class RolePermissionSyncRequest(BaseModel):
    """
    UI sends FULL list of permission names (strings).
    Backend computes grant/revoke automatically.
    """
    permissions: List[str]

# app/modules/system/field_security/router.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.security.permission_guard import require_permission
from app.core.security.deps import get_current_user

from app.modules.system.field_security.schemas import (
    EntityFieldCreate,
    EntityFieldUpdate,
    EntityFieldOut,
    FieldPermissionSyncRequest,
    EntityFieldPermissions,
    BulkFieldCreate,
)
from app.modules.system.field_security.service import (
    EntityFieldService,
    RoleFieldPermissionService,
)

router = APIRouter()

# Permission keys
READ = Depends(require_permission("system.field_security:read"))
CREATE = Depends(require_permission("system.field_security:create"))
UPDATE = Depends(require_permission("system.field_security:update"))
DELETE = Depends(require_permission("system.field_security:delete"))
ASSIGN = Depends(require_permission("system.field_security:assign"))


# =====================================================================
# ENTITY FIELDS - List all
# =====================================================================
@router.get("/fields", response_model=List[EntityFieldOut], dependencies=[READ])
def list_all_fields(db: Session = Depends(get_db)):
    """List all entity fields"""
    return EntityFieldService.list_all(db)


# =====================================================================
# ENTITY FIELDS - List by entity
# =====================================================================
@router.get("/fields/{module_key}/{entity_key}", response_model=List[EntityFieldOut], dependencies=[READ])
def list_entity_fields(
    module_key: str,
    entity_key: str,
    db: Session = Depends(get_db)
):
    """List fields for a specific entity"""
    return EntityFieldService.list_by_entity(db, module_key, entity_key)


# =====================================================================
# ENTITY FIELDS - Get entities with fields
# =====================================================================
@router.get("/entities", dependencies=[READ])
def get_entities_with_fields(db: Session = Depends(get_db)):
    """Get all entities that have field definitions"""
    return EntityFieldService.get_entities_with_fields(db)


# =====================================================================
# ENTITY FIELDS - Create
# =====================================================================
@router.post("/fields", response_model=EntityFieldOut, dependencies=[CREATE])
def create_field(
    payload: EntityFieldCreate,
    db: Session = Depends(get_db)
):
    """Create a new entity field"""
    return EntityFieldService.create(db, payload)


# =====================================================================
# ENTITY FIELDS - Bulk Create
# =====================================================================
@router.post("/fields/bulk", dependencies=[CREATE])
def bulk_create_fields(
    payload: BulkFieldCreate,
    db: Session = Depends(get_db)
):
    """Create multiple fields for an entity"""
    created = EntityFieldService.bulk_create(db, payload)
    return {"success": True, "created_count": len(created)}


# =====================================================================
# ENTITY FIELDS - Update
# =====================================================================
@router.put("/fields/{field_id}", response_model=EntityFieldOut, dependencies=[UPDATE])
def update_field(
    field_id: str,
    payload: EntityFieldUpdate,
    db: Session = Depends(get_db)
):
    """Update entity field"""
    result = EntityFieldService.update(db, field_id, payload)
    if not result:
        raise HTTPException(status_code=404, detail="Field not found")
    return result


# =====================================================================
# ENTITY FIELDS - Delete
# =====================================================================
@router.delete("/fields/{field_id}", dependencies=[DELETE])
def delete_field(
    field_id: str,
    db: Session = Depends(get_db)
):
    """Delete entity field"""
    EntityFieldService.delete(db, field_id)
    return {"success": True}


# =====================================================================
# ROLE FIELD PERMISSIONS - Get for role+entity
# =====================================================================
@router.get(
    "/permissions/{role_id}/{module_key}/{entity_key}",
    response_model=EntityFieldPermissions,
    dependencies=[READ]
)
def get_role_field_permissions(
    role_id: str,
    module_key: str,
    entity_key: str,
    db: Session = Depends(get_db)
):
    """Get field permissions for a role+entity combination"""
    return RoleFieldPermissionService.get_permissions_for_role_entity(
        db, role_id, module_key, entity_key
    )


# =====================================================================
# ROLE FIELD PERMISSIONS - Sync
# =====================================================================
@router.post(
    "/permissions/sync",
    response_model=EntityFieldPermissions,
    dependencies=[ASSIGN]
)
def sync_field_permissions(
    payload: FieldPermissionSyncRequest,
    db: Session = Depends(get_db)
):
    """Sync field permissions for a role+entity"""
    return RoleFieldPermissionService.sync_permissions(db, payload)


# =====================================================================
# ROLE FIELD PERMISSIONS - Reset to default
# =====================================================================
@router.post(
    "/permissions/reset/{role_id}/{module_key}/{entity_key}",
    response_model=EntityFieldPermissions,
    dependencies=[ASSIGN]
)
def reset_field_permissions(
    role_id: str,
    module_key: str,
    entity_key: str,
    db: Session = Depends(get_db)
):
    """Reset field permissions for a role+entity to default (full access)"""
    return RoleFieldPermissionService.reset_to_default(
        db, role_id, module_key, entity_key
    )


# =====================================================================
# USER FIELD PERMISSIONS - Get for current user
# =====================================================================
@router.get("/user/{module_key}/{entity_key}", response_model=EntityFieldPermissions)
def get_user_field_permissions(
    module_key: str,
    entity_key: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Get combined field permissions for the current user.
    Used by frontend to determine field visibility/editability.
    """
    import uuid
    user_id = uuid.UUID(bytes=current_user.id).hex

    result = RoleFieldPermissionService.get_user_field_permissions(
        db, user_id, module_key, entity_key
    )

    if not result:
        raise HTTPException(status_code=404, detail="User not found")

    return result

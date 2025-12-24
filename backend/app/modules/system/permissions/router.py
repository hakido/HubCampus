from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.security.permission_guard import require_permission

from app.modules.system.permissions.schemas import (
    PermissionCreate,
    PermissionUpdate,
    PermissionOut,
)
from app.modules.system.permissions.service import (
    PermissionService,
)
from app.core.navigation.service import NavigationService
from app.core.security.permission_generator import generate_permissions_from_db

router = APIRouter()

# ------------------------------------------------------------
# Permission keys for this module
# ------------------------------------------------------------
READ    = Depends(require_permission("system.permissions:read"))
CREATE  = Depends(require_permission("system.permissions:create"))
UPDATE  = Depends(require_permission("system.permissions:update"))
DELETE  = Depends(require_permission("system.permissions:delete"))
ASSIGN  = Depends(require_permission("system.permissions:assign"))


# =====================================================================
# 🔵 NAVIGATION ENDPOINT (DB-DRIVEN)
# Used by RBACLoader for building navMap
# =====================================================================
@router.get("/navigation")
def get_navigation_schema(db: Session = Depends(get_db)):
    """
    Returns dynamic navigation tree:
        modules → submodules → paths → permissions
    Powered ENTIRELY by DB tables:
        - modules
        - submodules
    """
    return NavigationService.get_full_navigation(db)


# =====================================================================
# 🔵 LIST PERMISSIONS
# =====================================================================
@router.get("/", response_model=List[PermissionOut])
def list_permissions(
    db: Session = Depends(get_db),
    _: bool = READ,
):
    return PermissionService.list(db)


# =====================================================================
# 🔵 GET ENTITIES TREE (for permission assignment UI)
# =====================================================================
@router.get("/entities")
def get_entities_tree(
    db: Session = Depends(get_db),
    _: bool = READ,
):
    """
    Returns hierarchical structure of modules → entities → actions
    for the permission assignment UI.
    """
    return NavigationService.get_permission_entities_tree(db)


# =====================================================================
# 🔵 GET PERMISSION
# =====================================================================
@router.get("/{id}", response_model=PermissionOut)
def get_permission(
    id: str,
    db: Session = Depends(get_db),
    _: bool = READ,
):
    perm = PermissionService.get(db, id)
    if not perm:
        raise HTTPException(status_code=404, detail="Permission not found")
    return perm


# =====================================================================
# 🔵 CREATE PERMISSION
# =====================================================================
@router.post("/", response_model=PermissionOut)
def create_permission(
    payload: PermissionCreate,
    db: Session = Depends(get_db),
    _: bool = CREATE,
):
    return PermissionService.create(db, payload)


# =====================================================================
# 🔵 UPDATE PERMISSION
# =====================================================================
@router.put("/{id}", response_model=PermissionOut)
def update_permission(
    id: str,
    payload: PermissionUpdate,
    db: Session = Depends(get_db),
    _: bool = UPDATE,
):
    updated = PermissionService.update(db, id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Permission not found")
    return updated


# =====================================================================
# 🔵 DELETE PERMISSION
# =====================================================================
@router.delete("/{id}")
def delete_permission(
    id: str,
    db: Session = Depends(get_db),
    _: bool = DELETE,
):
    PermissionService.delete(db, id)
    return {"success": True}


# =====================================================================
# 🔵 GENERATE PERMISSIONS (DB-DRIVEN)
# Uses modules + submodules tables
# =====================================================================
@router.post("/generate")
def generate_permissions(
    db: Session = Depends(get_db),
    _: bool = ASSIGN,
):
    """
    Generates permissions based ONLY on database tables:
        modules.key
        submodules.key
    Creates:
        module:read
        module.submodule:read/create/update/delete
    """
    created = generate_permissions_from_db(db)

    return {
        "success": True,
        "message": "Permissions generated from DB successfully",
        "created_count": len(created),
        "created": created,
    }

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.security.permission_guard import require_permission

from app.modules.system.roles.schemas import (
    RoleCreate,
    RoleUpdate,
    RoleRead,
    RolePermissionSyncRequest,
)
from app.modules.system.roles.service import (
    RoleService,
    RolePermissionService,
)
from app.modules.system.permissions.schemas import PermissionOut


router = APIRouter()

# Permission keys
READ = Depends(require_permission("system.roles:read"))
CREATE = Depends(require_permission("system.roles:create"))
UPDATE = Depends(require_permission("system.roles:update"))
DELETE = Depends(require_permission("system.roles:delete"))
ASSIGN = Depends(require_permission("system.roles:assign"))


# ============================================================
# LIST ROLES
# ============================================================
@router.get("/", response_model=List[RoleRead], dependencies=[READ])
def list_roles(db: Session = Depends(get_db)):
    return RoleService.list(db)


# ============================================================
# GET ONE ROLE
# ============================================================
@router.get("/{id}", response_model=RoleRead, dependencies=[READ])
def get_role(id: str, db: Session = Depends(get_db)):
    result = RoleService.get(db, id)
    if not result:
        raise HTTPException(404, "Role not found")
    return result


# ============================================================
# CREATE ROLE
# ============================================================
@router.post("/", response_model=RoleRead, dependencies=[CREATE])
def create_role(payload: RoleCreate, db: Session = Depends(get_db)):
    return RoleService.create(db, payload)


# ============================================================
# UPDATE ROLE
# ============================================================
@router.put("/{id}", response_model=RoleRead, dependencies=[UPDATE])
def update_role(id: str, payload: RoleUpdate, db: Session = Depends(get_db)):
    result = RoleService.update(db, id, payload)
    if not result:
        raise HTTPException(404, "Role not found")
    return result


# ============================================================
# DELETE ROLE
# ============================================================
@router.delete("/{id}", dependencies=[DELETE])
def delete_role(id: str, db: Session = Depends(get_db)):
    RoleService.delete(db, id)
    return {"success": True}


# ============================================================
# SYNC PERMISSIONS FOR ROLE (ASSIGN)
# ============================================================
@router.post(
    "/{role_id}/permissions/sync",
    response_model=List[PermissionOut],
    dependencies=[ASSIGN]
)
def sync_role_permissions(
    role_id: str,
    payload: RolePermissionSyncRequest,
    db: Session = Depends(get_db)
):
    """
    Replaces the full permission set for a role.
    Permissions must be provided as permission names.
    """
    try:
        return RolePermissionService.sync_role_permissions(
            db=db,
            role_id=role_id,
            requested_permission_names=payload.permissions,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

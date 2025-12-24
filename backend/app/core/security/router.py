from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security.permission_generator import generate_permissions_from_db
from app.core.security.permission_utils import require_admin  # we'll define below

router = APIRouter()


@router.post("/security/permissions_sync")
def sync_permissions(
    db: Session = Depends(get_db),
    _admin=Depends(require_admin),   # ✔ Only admin can sync
):
    """
    Generates missing permissions using DB modules + submodules.
    """
    created = generate_permissions_from_db(db)
    return {
        "status": "success",
        "created_permissions": created,
        "count": len(created),
    }

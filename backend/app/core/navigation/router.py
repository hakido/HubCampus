from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.navigation.service import NavigationService

router = APIRouter()

@router.get("/navigation")
def get_navigation(db: Session = Depends(get_db)):
    """
    Returns the FULL DB-driven navigation tree:

      modules → submodules → entities → subentities → permissions

    Used by RBACLoader in the frontend.
    """
    return NavigationService.get_full_navigation(db)

# backend/app/modules/system/users/router.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.core.database import get_db
from app.core.auth import require_permission
from app.modules.system.users.schemas import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserListResponse,
)
from app.modules.system.users.service import UserService

router = APIRouter()

# RBAC Dependencies
READ = Depends(require_permission("system.users:read"))
CREATE = Depends(require_permission("system.users:create"))
UPDATE = Depends(require_permission("system.users:update"))
DELETE = Depends(require_permission("system.users:delete"))


@router.get("", response_model=List[UserListResponse], dependencies=[READ])
def list_users(
    status: str = Query("all", description="Filter: all, active, inactive"),
    db: Session = Depends(get_db),
):
    """List all users with optional status filter."""
    return UserService.list(db, status_filter=status)


@router.get("/{user_id}", response_model=UserResponse, dependencies=[READ])
def get_user(
    user_id: UUID,
    db: Session = Depends(get_db),
):
    """Get a single user by ID."""
    user = UserService.get(db, user_id)
    if not user:
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user


@router.post("", response_model=UserResponse, dependencies=[CREATE])
def create_user(
    data: UserCreate,
    db: Session = Depends(get_db),
):
    """Create a new user."""
    return UserService.create(db, data)


@router.put("/{user_id}", response_model=UserResponse, dependencies=[UPDATE])
def update_user(
    user_id: UUID,
    data: UserUpdate,
    db: Session = Depends(get_db),
):
    """Update an existing user."""
    return UserService.update(db, user_id, data)


@router.delete("/{user_id}", dependencies=[DELETE])
def deactivate_user(
    user_id: UUID,
    db: Session = Depends(get_db),
):
    """Deactivate (soft-delete) a user."""
    return UserService.deactivate(db, user_id)


@router.delete("/{user_id}/permanent", dependencies=[DELETE])
def delete_user(
    user_id: UUID,
    db: Session = Depends(get_db),
):
    """Permanently delete a user (use with caution)."""
    return UserService.delete(db, user_id)

# backend/app/modules/system/users/service.py
from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from sqlalchemy import and_
from fastapi import HTTPException, status

from app.modules.auth.models import User
from app.modules.system.roles.models import Role, UserRole
from app.modules.system.users.schemas import UserCreate, UserUpdate
from app.core.security.password_utils import hash_password


class UserService:
    """Service layer for user management."""

    @staticmethod
    def list(db: Session, status_filter: str = "all") -> List[User]:
        """
        List users with optional status filter.
        status_filter: "all", "active", "inactive"
        """
        query = db.query(User)

        if status_filter == "active":
            query = query.filter(User.is_active == True)
        elif status_filter == "inactive":
            query = query.filter(User.is_active == False)

        return query.order_by(User.first_name).all()

    @staticmethod
    def get(db: Session, user_id: UUID) -> Optional[User]:
        """Get a single user by ID."""
        return db.query(User).filter(User.id == user_id.bytes).first()

    @staticmethod
    def get_by_user_id(db: Session, user_id: str) -> Optional[User]:
        """Get a user by their login user_id."""
        return db.query(User).filter(User.user_id == user_id).first()

    @staticmethod
    def create(db: Session, data: UserCreate, current_user_id: bytes = None) -> User:
        """Create a new user."""
        # Check for duplicate user_id
        if db.query(User).filter(User.user_id == data.user_id).first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"User ID '{data.user_id}' already exists"
            )

        # Check for duplicate email if provided
        if data.email:
            if db.query(User).filter(User.email == data.email).first():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Email '{data.email}' already exists"
                )

        # Create user
        user = User(
            user_id=data.user_id,
            first_name=data.first_name,
            last_name=data.last_name,
            email=data.email,
            password=hash_password(data.password),
            is_active=data.is_active if data.is_active is not None else True,
        )

        db.add(user)
        db.flush()  # Get the user ID

        # Assign roles if provided
        if data.role_ids:
            UserService._assign_roles(db, user, data.role_ids)

        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def update(db: Session, user_id: UUID, data: UserUpdate, current_user_id: bytes = None) -> User:
        """Update an existing user."""
        user = db.query(User).filter(User.id == user_id.bytes).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )

        # Check for duplicate user_id if changing
        if data.user_id and data.user_id != user.user_id:
            if db.query(User).filter(
                and_(User.user_id == data.user_id, User.id != user_id.bytes)
            ).first():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"User ID '{data.user_id}' already exists"
                )
            user.user_id = data.user_id

        # Check for duplicate email if changing
        if data.email and data.email != user.email:
            if db.query(User).filter(
                and_(User.email == data.email, User.id != user_id.bytes)
            ).first():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Email '{data.email}' already exists"
                )
            user.email = data.email

        # Update fields if provided
        if data.first_name is not None:
            user.first_name = data.first_name
        if data.last_name is not None:
            user.last_name = data.last_name
        if data.is_active is not None:
            user.is_active = data.is_active
        if data.password:
            user.password = hash_password(data.password)

        # Update roles if provided
        if data.role_ids is not None:
            UserService._assign_roles(db, user, data.role_ids)

        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def deactivate(db: Session, user_id: UUID, current_user_id: bytes = None) -> dict:
        """Soft-delete (deactivate) a user."""
        user = db.query(User).filter(User.id == user_id.bytes).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )

        user.is_active = False
        db.commit()
        return {"detail": "User deactivated"}

    @staticmethod
    def delete(db: Session, user_id: UUID) -> dict:
        """Hard-delete a user (use with caution)."""
        user = db.query(User).filter(User.id == user_id.bytes).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )

        # Remove role assignments first
        db.query(UserRole).filter(UserRole.user_id == user_id.bytes).delete()

        # Delete user
        db.delete(user)
        db.commit()
        return {"detail": "User deleted"}

    @staticmethod
    def _assign_roles(db: Session, user: User, role_ids: List[UUID]):
        """Assign roles to a user (replaces existing roles)."""
        # Clear existing role assignments
        db.query(UserRole).filter(UserRole.user_id == user.id).delete()

        # Assign new roles
        for role_id in role_ids:
            role = db.query(Role).filter(Role.id == role_id.bytes).first()
            if role:
                user_role = UserRole(user_id=user.id, role_id=role.id)
                db.add(user_role)

        db.flush()

from __future__ import annotations
import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    String,
    Boolean,
    DateTime,
    ForeignKey,
)
from sqlalchemy.dialects.mysql import BINARY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


# ============================================================
# ROLE MODEL
# ============================================================
class Role(Base):
    __tablename__ = "roles"

    id: Mapped[bytes] = mapped_column(
        BINARY(16),
        primary_key=True,
        default=lambda: uuid.uuid4().bytes,
    )

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # ------------------------------------------------------------
    # MANY-TO-MANY: Role <-> Permission
    #
    # IMPORTANT FIX:
    #   - Use lambda: Permission.__table__
    #   - Import Permission after class definitions
    # ------------------------------------------------------------
    permissions: Mapped[list["Permission"]] = relationship(
        "Permission",
        secondary=lambda: RolePermission.__table__,
        back_populates="roles",
        lazy="selectin",
    )

    # ------------------------------------------------------------
    # MANY-TO-MANY: Role <-> User
    # ------------------------------------------------------------
    users: Mapped[list["User"]] = relationship(
        "User",
        secondary=lambda: UserRole.__table__,
        back_populates="roles",
        lazy="selectin",
    )


# ============================================================
# LINK TABLE: role_permissions
# ============================================================
class RolePermission(Base):
    __tablename__ = "role_permissions"

    role_id: Mapped[bytes] = mapped_column(
        BINARY(16),
        ForeignKey("roles.id", ondelete="CASCADE"),
        primary_key=True,
    )

    permission_id: Mapped[bytes] = mapped_column(
        BINARY(16),
        ForeignKey("permissions.id", ondelete="CASCADE"),
        primary_key=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )


# ============================================================
# LINK TABLE: user_roles
# ============================================================
class UserRole(Base):
    __tablename__ = "user_roles"

    user_id: Mapped[bytes] = mapped_column(
        BINARY(16),
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )

    role_id: Mapped[bytes] = mapped_column(
        BINARY(16),
        ForeignKey("roles.id", ondelete="CASCADE"),
        primary_key=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )


# ============================================================
# LATE IMPORTS TO AVOID CIRCULAR DEPENDENCY
# ============================================================
from app.modules.system.permissions.models import Permission  # noqa
from app.modules.auth.models import User  # noqa
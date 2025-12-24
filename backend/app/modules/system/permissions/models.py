from __future__ import annotations
import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    String,
    Boolean,
    DateTime,
)
from sqlalchemy.dialects.mysql import BINARY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


# ============================================================
# PERMISSION MODEL
# ============================================================
class Permission(Base):
    __tablename__ = "permissions"

    id: Mapped[bytes] = mapped_column(
        BINARY(16),
        primary_key=True,
        default=lambda: uuid.uuid4().bytes,
    )

    name: Mapped[str] = mapped_column(
        String(150),
        unique=True,
        nullable=False,
        index=True,
    )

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
    # MANY-TO-MANY: roles <-> permissions
    #
    # IMPORTANT FIX:
    #   - reference RolePermission.__table__ instead of "role_permissions"
    #   - import RolePermission *after* class definitions
    # ------------------------------------------------------------
    roles: Mapped[list["Role"]] = relationship(
        "Role",
        secondary=lambda: RolePermission.__table__,
        back_populates="permissions",
        lazy="selectin",
    )

    # ------------------------------------------------------------
    # NOTE: Field-level permissions moved to field_security module
    # See: app/modules/system/field_security/models.py
    # Tables: entity_fields, role_field_permissions
    # ------------------------------------------------------------


# ============================================================
# LAZY IMPORT TO AVOID CIRCULAR DEPENDENCY
# ============================================================
from app.modules.system.roles.models import RolePermission, Role  # noqa

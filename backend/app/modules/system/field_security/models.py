# app/modules/system/field_security/models.py
import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    String,
    Integer,
    Boolean,
    DateTime,
    ForeignKey,
    UniqueConstraint,
)
from sqlalchemy.dialects.mysql import BINARY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def gen_uuid():
    return uuid.uuid4().bytes


# =====================================================================
# ENTITY FIELDS
# Defines which fields exist for each entity (module.entity)
# =====================================================================
class EntityField(Base):
    """
    Defines a field for an entity.

    Example:
        module_key: "inventory"
        entity_key: "parts"
        field_name: "part_number"
        field_label: "Part Number"
    """
    __tablename__ = "entity_fields"

    __table_args__ = (
        UniqueConstraint("module_key", "entity_key", "field_name", name="uq_entity_field"),
    )

    id: Mapped[bytes] = mapped_column(
        BINARY(16), primary_key=True, default=gen_uuid
    )

    module_key: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    entity_key: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    field_name: Mapped[str] = mapped_column(String(100), nullable=False)
    field_label: Mapped[str] = mapped_column(String(150), nullable=False)

    order_index: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationship to role field permissions
    role_permissions: Mapped[list["RoleFieldPermission"]] = relationship(
        "RoleFieldPermission",
        back_populates="entity_field",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


# =====================================================================
# ROLE FIELD PERMISSIONS
# Stores role-specific field permissions
# =====================================================================
class RoleFieldPermission(Base):
    """
    Stores field-level permissions for a role.

    Note: By default (when no record exists), all fields have full access.
    Records are only created when permissions are restricted.
    """
    __tablename__ = "role_field_permissions"

    __table_args__ = (
        UniqueConstraint("role_id", "entity_field_id", name="uq_role_field_permission"),
    )

    id: Mapped[bytes] = mapped_column(
        BINARY(16), primary_key=True, default=gen_uuid
    )

    role_id: Mapped[bytes] = mapped_column(
        BINARY(16),
        ForeignKey("roles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    entity_field_id: Mapped[bytes] = mapped_column(
        BINARY(16),
        ForeignKey("entity_fields.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Permission flags - True = allowed, False = denied
    can_view: Mapped[bool] = mapped_column(Boolean, default=True)
    can_create: Mapped[bool] = mapped_column(Boolean, default=True)
    can_edit: Mapped[bool] = mapped_column(Boolean, default=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    entity_field: Mapped["EntityField"] = relationship(
        "EntityField",
        back_populates="role_permissions",
        lazy="selectin",
    )

    role: Mapped["Role"] = relationship(
        "Role",
        lazy="selectin",
    )


# Late import to avoid circular dependency
from app.modules.system.roles.models import Role  # noqa

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    String,
    Integer,
    Boolean,
    DateTime,
    ForeignKey,
)
from sqlalchemy.dialects.mysql import BINARY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def gen_uuid():
    return uuid.uuid4().bytes


# =====================================================================
# MODULES
# =====================================================================
class Module(Base):
    __tablename__ = "modules"

    id: Mapped[bytes] = mapped_column(
        BINARY(16), primary_key=True, default=gen_uuid
    )
    key: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    label: Mapped[str] = mapped_column(String(100), nullable=False)

    icon: Mapped[str | None] = mapped_column(String(50))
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

    submodules: Mapped[list["Submodule"]] = relationship(
        "Submodule",
        back_populates="module",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


# =====================================================================
# SUBMODULES
# =====================================================================
class Submodule(Base):
    __tablename__ = "submodules"

    id: Mapped[bytes] = mapped_column(
        BINARY(16), primary_key=True, default=gen_uuid
    )
    module_id: Mapped[bytes] = mapped_column(
        BINARY(16), ForeignKey("modules.id", ondelete="CASCADE")
    )

    key: Mapped[str] = mapped_column(String(100), nullable=False)
    label: Mapped[str] = mapped_column(String(150), nullable=False)
    icon: Mapped[str | None] = mapped_column(String(50))

    list_path: Mapped[str | None] = mapped_column(String(200))
    form_path: Mapped[str | None] = mapped_column(String(200))
    edit_path: Mapped[str | None] = mapped_column(String(200))

    list_component = mapped_column(String(255), nullable=True)
    form_component = mapped_column(String(255), nullable=True)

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

    module: Mapped["Module"] = relationship("Module", back_populates="submodules")

    # NEW — link to permission entities
    entities: Mapped[list["PermissionEntity"]] = relationship(
        "PermissionEntity",
        back_populates="submodule",
        cascade="all, delete-orphan",
        lazy="selectin"
    )


# =====================================================================
# PERMISSION ENTITIES
# =====================================================================
class PermissionEntity(Base):
    """
    Represents a single entity under a submodule.

    Example:
      submodule: inventory.items
      entity_key: "items"
      action: "read"
      permission_name: "inventory.items:read"
    """

    __tablename__ = "permission_entities"

    id: Mapped[bytes] = mapped_column(
        BINARY(16), primary_key=True, default=gen_uuid
    )

    module_id: Mapped[bytes] = mapped_column(
        BINARY(16), ForeignKey("modules.id", ondelete="CASCADE")
    )
    submodule_id: Mapped[bytes] = mapped_column(
        BINARY(16), ForeignKey("submodules.id", ondelete="CASCADE")
    )

    entity_key: Mapped[str] = mapped_column(String(100), nullable=False)
    label: Mapped[str] = mapped_column(String(150), nullable=False)
    action: Mapped[str] = mapped_column(String(50), nullable=False)

    permission_name: Mapped[str] = mapped_column(String(150), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, default=0)

    submodule: Mapped["Submodule"] = relationship("Submodule", back_populates="entities")

    subentities: Mapped[list["PermissionSubentity"]] = relationship(
        "PermissionSubentity",
        back_populates="entity",
        cascade="all, delete-orphan",
        lazy="selectin"
    )


# =====================================================================
# SUB-ENTITY PERMISSIONS (attachments, bins, photos, attributes…)
# =====================================================================
class PermissionSubentity(Base):
    __tablename__ = "permission_subentities"

    id: Mapped[bytes] = mapped_column(
        BINARY(16), primary_key=True, default=gen_uuid
    )

    permission_entity_id: Mapped[bytes] = mapped_column(
        BINARY(16), ForeignKey("permission_entities.id", ondelete="CASCADE")
    )

    subentity_key: Mapped[str] = mapped_column(String(100), nullable=False)
    label: Mapped[str] = mapped_column(String(150), nullable=False)
    action: Mapped[str] = mapped_column(String(50), nullable=False)

    permission_name: Mapped[str] = mapped_column(String(150), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, default=0)

    entity: Mapped["PermissionEntity"] = relationship(
        "PermissionEntity", back_populates="subentities"
    )

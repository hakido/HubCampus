# backend/app/modules/system/attachments/models.py
import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Boolean, BigInteger, Text, Index
from sqlalchemy.dialects.mysql import BINARY
from sqlalchemy.orm import Mapped, mapped_column
from typing import Optional
from app.core.database import Base


class Attachment(Base):
    """
    Polymorphic attachment model that can link to any entity.
    Uses entity_type + entity_id pattern for flexibility.

    Examples:
        - entity_type="vendors", entity_id=<vendor_uuid>
        - entity_type="parts", entity_id=<part_uuid>
        - entity_type="users", entity_id=<user_uuid>
    """
    __tablename__ = "attachments"

    id: Mapped[bytes] = mapped_column(BINARY(16), primary_key=True, default=lambda: uuid.uuid4().bytes)

    # Polymorphic association
    entity_type: Mapped[str] = mapped_column(String(50), nullable=False)  # e.g., "vendors", "parts", "users"
    entity_id: Mapped[bytes] = mapped_column(BINARY(16), nullable=False)   # UUID of the parent entity

    # File information
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)     # Original filename
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)     # Storage path (UUID-based)
    file_type: Mapped[Optional[str]] = mapped_column(String(100))           # MIME type
    file_size: Mapped[Optional[int]] = mapped_column(BigInteger)            # Size in bytes

    # Optional metadata
    description: Mapped[Optional[str]] = mapped_column(Text)
    category: Mapped[Optional[str]] = mapped_column(String(50))             # e.g., "document", "image", "contract"

    # Audit fields
    uploaded_by: Mapped[Optional[bytes]] = mapped_column(BINARY(16))        # User who uploaded
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Composite index for efficient lookups
    __table_args__ = (
        Index("idx_attachments_entity", "entity_type", "entity_id"),
    )

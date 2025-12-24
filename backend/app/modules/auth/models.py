from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.mysql import BINARY

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    # -------------------------------------------------------
    # PRIMARY KEY (UUID stored as BINARY(16))
    # -------------------------------------------------------
    id = Column(
        BINARY(16),
        primary_key=True,
        default=lambda: uuid.uuid4().bytes
    )

    # -------------------------------------------------------
    # USER INFORMATION
    # -------------------------------------------------------
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=True)

    # user_id is your login username (unique)
    user_id = Column(String(50), unique=True, nullable=False, index=True)

    email = Column(String(255), nullable=True)
    password = Column(String(255), nullable=False)

    is_active = Column(Boolean, default=True)

    # -------------------------------------------------------
    # AUDIT FIELDS
    # -------------------------------------------------------
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

    # -------------------------------------------------------
    # MANY-TO-MANY ➜ Roles
    # -------------------------------------------------------
    roles = relationship(
        "Role",
        secondary="user_roles",
        back_populates="users"
    )

    # -------------------------------------------------------
    # AGGREGATED PERMISSIONS (OBJECTS, NOT STRINGS)
    # -------------------------------------------------------
    @property
    def permissions(self):
        """
        Aggregate SQLAlchemy Permission objects from all roles.
        Remove duplicates using permission_id as key.
        """
        perms = {}  # dict avoids duplicates
        for role in self.roles:
            for perm in role.permissions:
                perms[perm.id] = perm
        return list(perms.values())

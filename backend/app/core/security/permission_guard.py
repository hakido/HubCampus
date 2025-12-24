from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.database import get_db
from app.modules.auth.models import User
from app.core.security.token_utils import get_current_user_id


def require_permission(permission_key: str):
    """
    RBAC Permission Checker for the new DB-driven permissions.
    Supports:
        - Exact match:        module.submodule:action
        - Module fallback:    module:read  (grants full submodule access)
    """

    def dependency(
        user_id: UUID = Depends(get_current_user_id),
        db: Session = Depends(get_db)
    ):
        # DEBUG: Log what we're looking for
        print(f"🔍 [RBAC] Looking for user_id: {user_id}")
        print(f"🔍 [RBAC] user_id type: {type(user_id)}")

        # Convert UUID to bytes for comparison with BINARY(16) column
        user_id_bytes = user_id.bytes

        # Load user from DB
        user = (
            db.query(User)
            .filter(User.id == user_id_bytes)
            .first()
        )

        print(f"🔍 [RBAC] User found: {user}")
        if user:
            print(f"🔍 [RBAC] User.id: {user.id}, User.is_active: {user.is_active}")

        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or inactive user"
            )

        # ADMIN → bypass all checks
        if any(r.name.lower() == "administrator" for r in user.roles):
            return True

        # Extract user permission names
        user_perms = {p.name for p in user.permissions}

        # ---------------------------------------------------
        # 1) DIRECT MATCH
        # ---------------------------------------------------
        if permission_key in user_perms:
            return True

        # ---------------------------------------------------
        # 2) MODULE-LEVEL FALLBACK
        #    Example:
        #       permission: "hr.profiles:update"
        #       module:      "hr"
        #       fallback:    "hr:read"
        #
        #  => if user has module:read, grant access
        # ---------------------------------------------------
        module_name = permission_key.split(":")[0].split(".")[0]
        module_fallback = f"{module_name}:read"

        if module_fallback in user_perms:
            return True

        # ---------------------------------------------------
        # 3) PERMISSION DENIED
        # ---------------------------------------------------
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Missing permission: {permission_key}"
        )

    return dependency

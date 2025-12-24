import os
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jose import jwt, JWTError
from app.core.database import get_db

SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")
ALGORITHM = os.getenv("ALGORITHM", "HS256")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def require_permission(permission_name: str):
    """
    TEMPORARY PLACEHOLDER:
    - Validates token
    - Extracts user_id
    - Skips permission logic until RBAC is implemented
    """

    def wrapper(
        token: str = Depends(oauth2_scheme),
        db: Session = Depends(get_db)
    ):
        # 🔐 1. Validate token only
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        except JWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token"
            )

        # 🔍 2. Extract user_id (but DO NOT convert or use it yet)
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token missing user ID"
            )

        # 🚫 3. SKIP permissions entirely (RBAC not built yet)
        #     Just allow the request to continue.

        return True  # allow route to run

    return wrapper

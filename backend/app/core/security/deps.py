from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.config import settings
from app.core.database import get_db
from app.modules.auth.models import User


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    """
    Decode JWT, validate, and return SQLAlchemy User instance.
    Permissions are *not* resolved here.
    """
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
    )

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )

        user_id_hex = payload.get("sub")
        if not user_id_hex:
            raise credentials_exc

        user_uuid = UUID(user_id_hex).bytes

    except JWTError:
        raise credentials_exc

    user = (
        db.query(User)
        .filter(User.id == user_uuid, User.is_active == True)
        .first()
    )

    if not user:
        raise credentials_exc

    return user


def get_current_user_id(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> bytes:
    """
    Get just the user ID as bytes (for audit trails).
    """
    user = get_current_user(token, db)
    return user.id

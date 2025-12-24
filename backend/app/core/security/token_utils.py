from fastapi import Depends, Header, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, APIKeyHeader
from jose import jwt, JWTError
from uuid import UUID

from app.core.config import settings

"""
HYBRID AUTH SYSTEM

- Swagger uses OAuth2 (tokenUrl=/auth/token)
- Frontend uses JWT in Authorization header
- Curl/Postman use Authorization: Bearer <token>

This dependency gracefully accepts ALL formats.
"""

# Swagger token support
oauth2_oauth = OAuth2PasswordBearer(tokenUrl="/auth/token", auto_error=False)

# Header-based token (frontend / curl)
oauth2_header = APIKeyHeader(name="Authorization", auto_error=False)


def extract_token(raw: str | None) -> str | None:
    """Extract JWT from 'Bearer <token>' OR raw token."""
    if not raw:
        return None

    raw = raw.strip()

    if raw.lower().startswith("bearer "):
        return raw[7:].strip()

    return raw


def get_current_user_id(
    swagger_token: str = Depends(oauth2_oauth),
    header_token: str = Depends(oauth2_header),
) -> UUID:
    """
    Unified token extractor.

    Priority:
    1. Swagger OAuth2 token
    2. Authorization header token

    Accepts:
      - "Bearer <token>"
      - "<token>"
    """

    # Resolve token source
    raw = swagger_token or header_token
    token = extract_token(raw)

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        sub = payload.get("sub")
        if not sub:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token",
            )

        return UUID(sub)

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token",
        )

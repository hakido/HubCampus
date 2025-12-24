from datetime import datetime, timedelta, timezone
from jose import jwt
from fastapi import HTTPException, status
from app.core.config import settings
from app.modules.auth.models import User
from app.core.security.password_utils import verify_password
from sqlalchemy.orm import Session

def authenticate_user(db: Session, user_id: str, password: str):
    user = db.query(User).filter(User.user_id == user_id, User.is_active == True).first()
    if not user or not verify_password(password, user.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    return user


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

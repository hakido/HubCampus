import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.auth import schemas, service
from app.modules.auth.models import User
from app.core.security.deps import get_current_user
from app.modules.system.roles.models import Role, UserRole

auth_router = APIRouter()


# ============================================================
#  OAUTH2 TOKEN  (Swagger only)
# ============================================================
@auth_router.post("/token")
def oauth2_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    """
    OAuth2 compliant token endpoint for Swagger (Try It Out).
    The frontend does NOT use this.
    """

    # Authenticate user
    user = service.authenticate_user(db, form_data.username, form_data.password)

    # Convert BINARY(16) UUID → string
    try:
        user_uuid = uuid.UUID(bytes=user.id)
        sub_value = str(user_uuid)
    except Exception:
        # Fallback (legacy or corrupted rows)
        sub_value = str(uuid.uuid4())

    # ALWAYS generate token outside try/except
    token = service.create_access_token({"sub": sub_value})

    return {
        "access_token": token,
        "token_type": "bearer",
    }


# ============================================================
#  FRONTEND LOGIN
# ============================================================
@auth_router.post("/login", response_model=schemas.UserLoginResponse)
def login_user(
    data: schemas.UserLoginRequest,
    db: Session = Depends(get_db),
):
    """Authenticate credentials & issue access token."""

    # Authenticate user
    user = service.authenticate_user(db, data.user_id, data.password)

    # Convert BINARY UUID → string
    try:
        user_uuid = str(uuid.UUID(bytes=user.id))
    except Exception:
        user_uuid = str(uuid.uuid4())

    # Issue JWT token
    token = service.create_access_token({"sub": user_uuid})

    # Load roles
    roles = (
        db.query(Role)
        .join(UserRole, UserRole.role_id == Role.id)
        .filter(UserRole.user_id == user.id)
        .all()
    )

    # Aggregate permissions from all roles
    permission_map = {}
    for role in roles:
        for perm in role.permissions:
            permission_map[perm.id] = perm

    # Build user object for frontend
    user_payload = {
        "id": user_uuid,
        "user_id": user.user_id,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "email": user.email,
        "is_active": user.is_active,

        "roles": [
            {
                "id": str(uuid.UUID(bytes=r.id)),
                "name": r.name,
            }
            for r in roles
        ],

        "permissions": [
            {
                "id": str(uuid.UUID(bytes=p.id)),
                "name": p.name,
                "description": p.description,
            }
            for p in permission_map.values()
        ],
    }

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user_payload,
    }


# ============================================================
#  CURRENT USER PROFILE (Frontend auto-load)
# ============================================================
@auth_router.get("/me", response_model=schemas.UserOut)
def get_current_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return the authenticated user with roles & permissions."""

    # Load roles
    roles = (
        db.query(Role)
        .join(UserRole, UserRole.role_id == Role.id)
        .filter(UserRole.user_id == current_user.id)
        .all()
    )

    # Aggregate permissions (remove duplicates)
    permission_map = {}
    for role in roles:
        for perm in role.permissions:
            permission_map[perm.id] = perm

    # Convert current_user.id back to string UUID
    try:
        user_uuid = str(uuid.UUID(bytes=current_user.id))
    except Exception:
        user_uuid = str(uuid.uuid4())

    return {
        "id": user_uuid,
        "user_id": current_user.user_id,
        "first_name": current_user.first_name,
        "last_name": current_user.last_name,
        "email": current_user.email,
        "is_active": current_user.is_active,

        "roles": [
            {
                "id": str(uuid.UUID(bytes=r.id)),
                "name": r.name,
            }
            for r in roles
        ],

        "permissions": [
            {
                "name": p.name,
                "description": p.description,
            }
            for p in permission_map.values()
        ],
    }

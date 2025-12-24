from pydantic import BaseModel, Field
from typing import Optional, List


# ======================================================
# PERMISSION OUT
# ======================================================
class PermissionOut(BaseModel):
    id: Optional[str] = None        # <-- ADD THIS (needed for /login)
    name: str
    description: Optional[str] = None

    class Config:
        orm_mode = True


# ======================================================
# ROLE OUT
# ======================================================
class RoleOut(BaseModel):
    id: str
    name: str

    class Config:
        orm_mode = True


# ======================================================
# USER OUT (for /me and /login)
# ======================================================
class UserOut(BaseModel):
    id: str
    user_id: str
    first_name: str
    last_name: Optional[str] = None
    email: Optional[str] = None
    is_active: bool = True

    roles: List[RoleOut] = Field(default_factory=list)
    permissions: List[PermissionOut] = Field(default_factory=list)

    class Config:
        orm_mode = True


# ======================================================
# LOGIN REQUEST
# ======================================================
class UserLoginRequest(BaseModel):
    user_id: str
    password: str


# ======================================================
# LOGIN RESPONSE
# ======================================================
class UserLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

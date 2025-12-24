import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from jose import JWTError

from app.core.config import settings
from app.core.database import Base, engine

# Routers - Core System Only
from app.modules.auth.router import auth_router
from app.modules.system.roles.router import router as roles_router
from app.modules.system.permissions.router import router as permissions_router
from app.core.navigation.router import router as navigation_router
from app.modules.system.users.router import router as users_router
from app.modules.system.field_security.router import router as field_security_router
from app.modules.system.attachments.router import router as attachments_router

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    root_path="/api"   # only if nginx proxy uses /api/
)

# ------------------------------------------------------------
# CORS
# ------------------------------------------------------------
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

if settings.FRONTEND_URL:
    allowed_origins.append(settings.FRONTEND_URL)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------------------------------------
# JWT ERROR HANDLER
# ------------------------------------------------------------
@app.exception_handler(JWTError)
async def jwt_error_handler(request: Request, exc: JWTError):
    return JSONResponse(
        status_code=401,
        content={"detail": "Invalid or expired authentication token"}
    )

# ------------------------------------------------------------
# ROUTERS - Core System Only
# ------------------------------------------------------------
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(roles_router, prefix="/system/roles", tags=["System - Roles"])
app.include_router(permissions_router, prefix="/system/permissions", tags=["System - Permissions"])
app.include_router(users_router, prefix="/system/users", tags=["System - Users"])
app.include_router(field_security_router, prefix="/system/field-security", tags=["System - Field Security"])
app.include_router(attachments_router, prefix="/attachments", tags=["Attachments"])
app.include_router(navigation_router, prefix="/core", tags=["Navigation"])

# ------------------------------------------------------------
# HEALTH
# ------------------------------------------------------------
@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok"}

# ------------------------------------------------------------
# DEBUG ROUTING
# ------------------------------------------------------------
print("==== FastAPI Routes ====")
for route in app.routes:
    print(route.path, [m for m in route.methods])
print("========================")

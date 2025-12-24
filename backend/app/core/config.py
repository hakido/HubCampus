from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # === Application Info ===
    APP_NAME: str = "The Hub Campus"
    APP_ENV: str = "development"  # development | staging | production

    # === Security ===
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    ALGORITHM: str = "HS256"

    # === Database ===
    DATABASE_URL: Optional[str] = None     # used in dev / test
    DB_SECRET_NAME: Optional[str] = None   # used in AWS prod (Secrets Manager)
    AWS_REGION: Optional[str] = None       # used when fetching secrets

    # === CORS / API ===
    FRONTEND_URL: Optional[str] = None     # optional CORS origin override

    # === File Uploads ===
    UPLOAD_DIR: str = "uploads"            # Base directory for file uploads
    MAX_UPLOAD_SIZE: int = 10485760        # 10MB default max file size

    # === Feature Flags (future use) ===
    ENABLE_LOGGING: bool = True
    ENABLE_AUDIT: bool = True

    class Config:
        env_file = ".env"


# Global settings instance
settings = Settings()

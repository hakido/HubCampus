"""
TheHubProject Database Configuration (Production-Safe, Serverless-Ready)

Handles database connectivity for all environments.

✅ Production:
   - Fetches credentials from AWS Secrets Manager using boto3.
   - Caches secrets for 15 minutes.
   - Auto-refreshes credentials if AWS rotates passwords.

✅ Development / Testing (AWS Dev Server):
   - Uses DATABASE_URL from .env (via docker-compose).
   - No dependency on AWS credentials.

✅ Resilient:
   - Uses pool_pre_ping to prevent stale connections.
   - Automatically rebuilds SQLAlchemy engine if credentials expire.
"""

import os
import json
import time
import boto3
from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# ---------------------------------------------------------------------------
# 🧱 Base ORM Class
# ---------------------------------------------------------------------------
Base = declarative_base()

# ---------------------------------------------------------------------------
# 🔍 Determine Connection Mode (AWS Secrets Manager vs Local)
# ---------------------------------------------------------------------------
_USE_AWS = bool(settings.DB_SECRET_NAME and settings.AWS_REGION)

# ---------------------------------------------------------------------------
# 🕒 Secret Cache Configuration
# ---------------------------------------------------------------------------
_secret_cache = None
_secret_cache_time = 0
_SECRET_TTL = 15 * 60  # 15 minutes


# ---------------------------------------------------------------------------
# 🔐 AWS Secrets Manager Fetch Logic
# ---------------------------------------------------------------------------
def fetch_secret(force_refresh: bool = False):
    """
    Retrieve DB credentials from AWS Secrets Manager.
    Cached for 15 minutes unless force_refresh=True.
    """
    global _secret_cache, _secret_cache_time

    if not _USE_AWS:
        raise RuntimeError("AWS Secrets Manager not configured for DB access.")

    if not force_refresh and _secret_cache and (time.time() - _secret_cache_time) < _SECRET_TTL:
        return _secret_cache

    client = boto3.client("secretsmanager", region_name=settings.AWS_REGION)
    response = client.get_secret_value(SecretId=settings.DB_SECRET_NAME)
    _secret_cache = json.loads(response["SecretString"])
    _secret_cache_time = time.time()

    return _secret_cache


# ---------------------------------------------------------------------------
# ⚙️ Engine Builder
# ---------------------------------------------------------------------------
def build_engine(force_refresh: bool = False):
    """
    Build SQLAlchemy engine.
    Uses AWS Secrets Manager if configured, otherwise DATABASE_URL.
    Supports both AWS-managed and custom secrets.
    """
    if _USE_AWS:
        secret = fetch_secret(force_refresh=force_refresh)

        username = secret.get("username")
        password = secret.get("password")
        host = secret.get("host")
        port = secret.get("port", 3306)
        dbname = secret.get("dbname")

        if not host or not dbname:
            print("[INFO] AWS-managed RDS secret detected — using fallback host/dbname.")
            host = host or os.getenv("DB_HOST")
            dbname = dbname or os.getenv("DB_NAME")

        db_url = f"mysql+mysqlconnector://{username}:{password}@{host}:{port}/{dbname}"
    else:
        db_url = settings.DATABASE_URL
        if not db_url:
            raise RuntimeError("DATABASE_URL must be set in .env for dev environment.")

    return create_engine(
        db_url,
        pool_pre_ping=True,  # checks connection before use
        pool_recycle=3600,   # recycle connections hourly
    )


# ---------------------------------------------------------------------------
# 🧩 Initialize Engine + Session
# ---------------------------------------------------------------------------
_engine = build_engine()
_SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_engine)


# ---------------------------------------------------------------------------
# 🔄 FastAPI Dependency
# ---------------------------------------------------------------------------
def get_db():
    """
    Provides a DB session for FastAPI routes.
    Refreshes credentials if AWS rotates them.
    """
    global _engine, _SessionLocal
    db = _SessionLocal()
    try:
        yield db
    except OperationalError as e:
        if "Access denied" in str(e) and _USE_AWS:
            print("[WARN] Access denied — refreshing DB credentials from AWS Secrets Manager...")
            _engine.dispose()
            _engine = build_engine(force_refresh=True)
            _SessionLocal.configure(bind=_engine)
            db = _SessionLocal()
            yield db
        else:
            raise
    finally:
        db.close()


# Exports for convenience
SessionLocal = _SessionLocal
engine = _engine

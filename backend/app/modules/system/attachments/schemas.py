# backend/app/modules/system/attachments/schemas.py
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AttachmentCreate(BaseModel):
    """Used internally when creating attachment record after file upload"""
    entity_type: str
    entity_id: str
    file_name: str
    file_path: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    description: Optional[str] = None
    category: Optional[str] = None


class AttachmentUpdate(BaseModel):
    """Update attachment metadata (not the file itself)"""
    description: Optional[str] = None
    category: Optional[str] = None


class AttachmentOut(BaseModel):
    id: str
    entity_type: str
    entity_id: str
    file_name: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    description: Optional[str] = None
    category: Optional[str] = None
    uploaded_by: Optional[str] = None
    uploaded_by_name: Optional[str] = None  # Joined from users table
    created_at: datetime

    class Config:
        from_attributes = True


class AttachmentUploadResponse(BaseModel):
    """Response after successful file upload"""
    id: str
    file_name: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    message: str = "File uploaded successfully"

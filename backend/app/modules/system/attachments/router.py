# backend/app/modules/system/attachments/router.py
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security.deps import get_current_user
from app.modules.auth.models import User

from app.modules.system.attachments.schemas import (
    AttachmentOut,
    AttachmentUpdate,
    AttachmentUploadResponse,
)
from app.modules.system.attachments.service import AttachmentService, bin_to_uuid


router = APIRouter()


# =====================================================================
# 🔵 UPLOAD ATTACHMENT
# =====================================================================
@router.post("/{entity_type}/{entity_id}", response_model=AttachmentUploadResponse)
async def upload_attachment(
    entity_type: str,
    entity_id: str,
    file: UploadFile = File(...),
    description: Optional[str] = Form(None),
    category: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a file attachment for any entity.

    Path params:
        - entity_type: e.g., "vendors", "parts", "users"
        - entity_id: UUID of the parent entity

    Form data:
        - file: The file to upload
        - description: Optional description
        - category: Optional category (e.g., "document", "image", "contract")
    """
    attachment = AttachmentService.upload(
        db=db,
        file=file,
        entity_type=entity_type,
        entity_id=entity_id,
        uploaded_by=bin_to_uuid(current_user.id),
        description=description,
        category=category,
    )

    return AttachmentUploadResponse(
        id=bin_to_uuid(attachment.id),
        file_name=attachment.file_name,
        file_type=attachment.file_type,
        file_size=attachment.file_size,
    )


# =====================================================================
# 🔵 LIST ATTACHMENTS FOR ENTITY
# =====================================================================
@router.get("/{entity_type}/{entity_id}", response_model=List[AttachmentOut])
def list_attachments(
    entity_type: str,
    entity_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get all attachments for a specific entity.
    """
    return AttachmentService.list_by_entity(db, entity_type, entity_id)


# =====================================================================
# 🔵 DOWNLOAD ATTACHMENT
# =====================================================================
@router.get("/download/{attachment_id}")
def download_attachment(
    attachment_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Download an attachment file.
    """
    attachment = AttachmentService.get(db, attachment_id)
    if not attachment:
        raise HTTPException(status_code=404, detail="Attachment not found")

    file_path = AttachmentService.get_file_path(attachment)

    import os
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found on server")

    return FileResponse(
        path=file_path,
        filename=attachment.file_name,
        media_type=attachment.file_type or "application/octet-stream",
    )


# =====================================================================
# 🔵 UPDATE ATTACHMENT METADATA
# =====================================================================
@router.put("/{attachment_id}", response_model=AttachmentOut)
def update_attachment(
    attachment_id: str,
    payload: AttachmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update attachment metadata (description, category).
    Does not modify the actual file.
    """
    attachment = AttachmentService.update(db, attachment_id, payload)
    if not attachment:
        raise HTTPException(status_code=404, detail="Attachment not found")

    # Return as dict with proper formatting
    return {
        "id": bin_to_uuid(attachment.id),
        "entity_type": attachment.entity_type,
        "entity_id": bin_to_uuid(attachment.entity_id),
        "file_name": attachment.file_name,
        "file_type": attachment.file_type,
        "file_size": attachment.file_size,
        "description": attachment.description,
        "category": attachment.category,
        "uploaded_by": bin_to_uuid(attachment.uploaded_by) if attachment.uploaded_by else None,
        "uploaded_by_name": None,  # Not joining user here
        "created_at": attachment.created_at,
    }


# =====================================================================
# 🔵 DELETE ATTACHMENT
# =====================================================================
@router.delete("/{attachment_id}")
def delete_attachment(
    attachment_id: str,
    hard_delete: bool = True,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Delete an attachment.

    Query params:
        - hard_delete: If true (default), permanently delete file and record.
                      If false, just mark as inactive (soft delete).
    """
    success = AttachmentService.delete(db, attachment_id, hard_delete=hard_delete)
    if not success:
        raise HTTPException(status_code=404, detail="Attachment not found")

    return {"success": True, "message": "Attachment deleted"}

# backend/app/modules/system/attachments/service.py
import os
import uuid
import shutil
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import UploadFile, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.core.config import settings
from app.modules.system.attachments.models import Attachment
from app.modules.system.attachments.schemas import AttachmentUpdate
from app.modules.auth.models import User


def uuid_to_bin(uuid_str: str) -> bytes:
    """Convert UUID string to binary(16)"""
    return uuid.UUID(uuid_str).bytes


def bin_to_uuid(binary: bytes) -> str:
    """Convert binary(16) to UUID string"""
    return str(uuid.UUID(bytes=binary))


class AttachmentService:
    """Service for managing file attachments"""

    # =========================================================================
    # SECURITY: File Type Validation
    # =========================================================================

    # Allowed file extensions (allowlist approach)
    ALLOWED_EXTENSIONS = {
        # Documents
        ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
        ".txt", ".csv", ".json", ".xml", ".rtf", ".odt", ".ods", ".odp",
        # Images
        ".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".svg", ".ico",
        # Archives
        ".zip", ".rar", ".7z", ".tar", ".gz",
    }

    # Dangerous extensions that should NEVER be allowed (blocklist as second layer)
    BLOCKED_EXTENSIONS = {
        # Executables
        ".exe", ".msi", ".dll", ".com", ".bat", ".cmd", ".ps1", ".vbs",
        ".vbe", ".js", ".jse", ".ws", ".wsf", ".wsc", ".wsh",
        # Scripts
        ".sh", ".bash", ".zsh", ".csh", ".fish", ".ksh",
        ".py", ".pyc", ".pyo", ".pyw", ".rb", ".pl", ".php", ".jsp",
        # System files
        ".sys", ".drv", ".scr", ".cpl", ".inf", ".reg",
        # Macros and templates
        ".docm", ".xlsm", ".pptm", ".dotm", ".xltm", ".potm",
        # Other dangerous
        ".jar", ".class", ".app", ".deb", ".rpm", ".dmg", ".pkg",
        ".apk", ".ipa", ".msp", ".msu", ".gadget", ".action",
        ".command", ".workflow", ".scpt", ".applescript",
        # Web shells and server-side
        ".asp", ".aspx", ".cer", ".csr", ".cgi", ".htaccess",
    }

    # MIME type validation mapping (extension -> allowed MIME types)
    MIME_TYPE_MAP = {
        # Documents
        ".pdf": ["application/pdf"],
        ".doc": ["application/msword"],
        ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
        ".xls": ["application/vnd.ms-excel"],
        ".xlsx": ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
        ".ppt": ["application/vnd.ms-powerpoint"],
        ".pptx": ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
        ".txt": ["text/plain"],
        ".csv": ["text/csv", "text/plain", "application/csv"],
        ".json": ["application/json", "text/plain"],
        ".xml": ["application/xml", "text/xml", "text/plain"],
        ".rtf": ["application/rtf", "text/rtf"],
        ".odt": ["application/vnd.oasis.opendocument.text"],
        ".ods": ["application/vnd.oasis.opendocument.spreadsheet"],
        ".odp": ["application/vnd.oasis.opendocument.presentation"],
        # Images
        ".jpg": ["image/jpeg"],
        ".jpeg": ["image/jpeg"],
        ".png": ["image/png"],
        ".gif": ["image/gif"],
        ".bmp": ["image/bmp", "image/x-ms-bmp"],
        ".webp": ["image/webp"],
        ".svg": ["image/svg+xml"],
        ".ico": ["image/x-icon", "image/vnd.microsoft.icon"],
        # Archives
        ".zip": ["application/zip", "application/x-zip-compressed"],
        ".rar": ["application/vnd.rar", "application/x-rar-compressed"],
        ".7z": ["application/x-7z-compressed"],
        ".tar": ["application/x-tar"],
        ".gz": ["application/gzip", "application/x-gzip"],
    }

    # Magic bytes (file signatures) for additional validation
    MAGIC_BYTES = {
        ".pdf": [b"%PDF"],
        ".jpg": [b"\xff\xd8\xff"],
        ".jpeg": [b"\xff\xd8\xff"],
        ".png": [b"\x89PNG\r\n\x1a\n"],
        ".gif": [b"GIF87a", b"GIF89a"],
        ".zip": [b"PK\x03\x04", b"PK\x05\x06", b"PK\x07\x08"],
        ".rar": [b"Rar!\x1a\x07"],
        ".7z": [b"7z\xbc\xaf\x27\x1c"],
        ".gz": [b"\x1f\x8b"],
        ".bmp": [b"BM"],
        ".doc": [b"\xd0\xcf\x11\xe0"],  # OLE compound document
        ".xls": [b"\xd0\xcf\x11\xe0"],
        ".ppt": [b"\xd0\xcf\x11\xe0"],
        ".docx": [b"PK\x03\x04"],  # OOXML is ZIP-based
        ".xlsx": [b"PK\x03\x04"],
        ".pptx": [b"PK\x03\x04"],
    }

    @classmethod
    def _get_upload_path(cls, entity_type: str) -> str:
        """Get the upload directory for an entity type"""
        base_dir = os.path.abspath(settings.UPLOAD_DIR)
        entity_dir = os.path.join(base_dir, entity_type)
        os.makedirs(entity_dir, exist_ok=True)
        return entity_dir

    @classmethod
    def _validate_file(cls, file: UploadFile) -> None:
        """
        Comprehensive file validation with multiple security layers:
        1. File size check
        2. Extension blocklist (dangerous files)
        3. Extension allowlist (permitted files)
        4. MIME type validation
        5. Magic bytes validation (file signature)
        6. Filename sanitization
        """
        filename = file.filename or "unnamed"

        # =================================================================
        # 1. SANITIZE FILENAME - Prevent path traversal
        # =================================================================
        # Remove any directory components
        safe_filename = os.path.basename(filename)
        # Check for null bytes (used in some attacks)
        if "\x00" in safe_filename:
            raise HTTPException(
                status_code=400,
                detail="Invalid filename"
            )

        # =================================================================
        # 2. CHECK FILE SIZE
        # =================================================================
        file.file.seek(0, 2)  # Seek to end
        size = file.file.tell()
        file.file.seek(0)  # Reset to beginning

        if size == 0:
            raise HTTPException(
                status_code=400,
                detail="Empty files are not allowed"
            )

        if size > settings.MAX_UPLOAD_SIZE:
            max_mb = settings.MAX_UPLOAD_SIZE / (1024 * 1024)
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size is {max_mb:.0f}MB"
            )

        # =================================================================
        # 3. CHECK EXTENSION - Blocklist first (security layer)
        # =================================================================
        ext = os.path.splitext(safe_filename)[1].lower()

        # Handle double extensions (e.g., file.pdf.exe)
        parts = safe_filename.lower().split(".")
        if len(parts) > 2:
            for part in parts[1:]:  # Skip the filename part
                check_ext = f".{part}"
                if check_ext in cls.BLOCKED_EXTENSIONS:
                    raise HTTPException(
                        status_code=400,
                        detail=f"File type '{check_ext}' is not allowed for security reasons"
                    )

        # Check primary extension against blocklist
        if ext in cls.BLOCKED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"File type '{ext}' is not allowed for security reasons"
            )

        # =================================================================
        # 4. CHECK EXTENSION - Allowlist (only permit known safe types)
        # =================================================================
        if ext not in cls.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"File type '{ext}' is not supported. Allowed types: documents, images, and archives"
            )

        # =================================================================
        # 5. VALIDATE MIME TYPE (if mapping exists)
        # =================================================================
        content_type = file.content_type or ""
        if ext in cls.MIME_TYPE_MAP:
            allowed_mimes = cls.MIME_TYPE_MAP[ext]
            # Also allow application/octet-stream as fallback (some browsers send this)
            if content_type and content_type != "application/octet-stream":
                if content_type not in allowed_mimes:
                    raise HTTPException(
                        status_code=400,
                        detail=f"File content type '{content_type}' does not match extension '{ext}'"
                    )

        # =================================================================
        # 6. VALIDATE MAGIC BYTES (file signature)
        # =================================================================
        if ext in cls.MAGIC_BYTES:
            expected_signatures = cls.MAGIC_BYTES[ext]
            # Read first 16 bytes for signature check
            header = file.file.read(16)
            file.file.seek(0)  # Reset to beginning

            signature_valid = False
            for sig in expected_signatures:
                if header.startswith(sig):
                    signature_valid = True
                    break

            if not signature_valid:
                raise HTTPException(
                    status_code=400,
                    detail=f"File content does not match expected format for '{ext}'"
                )

    @classmethod
    def upload(
        cls,
        db: Session,
        file: UploadFile,
        entity_type: str,
        entity_id: str,
        uploaded_by: Optional[str] = None,
        description: Optional[str] = None,
        category: Optional[str] = None,
    ) -> Attachment:
        """
        Upload a file and create attachment record.

        Args:
            db: Database session
            file: Uploaded file
            entity_type: Type of parent entity (e.g., "vendors", "parts")
            entity_id: UUID of parent entity
            uploaded_by: UUID of user uploading the file
            description: Optional description
            category: Optional category

        Returns:
            Created Attachment object
        """
        cls._validate_file(file)

        # Generate unique filename
        original_name = file.filename or "unnamed"
        ext = os.path.splitext(original_name)[1].lower()
        unique_name = f"{uuid.uuid4().hex}{ext}"

        # Save file to disk
        upload_dir = cls._get_upload_path(entity_type)
        file_path = os.path.join(upload_dir, unique_name)

        try:
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

        # Get file size
        file_size = os.path.getsize(file_path)

        # Create database record
        attachment = Attachment(
            entity_type=entity_type,
            entity_id=uuid_to_bin(entity_id),
            file_name=original_name,
            file_path=f"{entity_type}/{unique_name}",  # Relative path
            file_type=file.content_type,
            file_size=file_size,
            description=description,
            category=category,
            uploaded_by=uuid_to_bin(uploaded_by) if uploaded_by else None,
        )

        db.add(attachment)
        db.commit()
        db.refresh(attachment)

        return attachment

    @classmethod
    def list_by_entity(
        cls,
        db: Session,
        entity_type: str,
        entity_id: str,
        include_inactive: bool = False,
    ) -> List[dict]:
        """
        Get all attachments for an entity.

        Returns list of dicts with attachment info + uploader name.
        """
        entity_id_bin = uuid_to_bin(entity_id)

        # Simple query - get attachments first
        query = db.query(Attachment).filter(
            and_(
                Attachment.entity_type == entity_type,
                Attachment.entity_id == entity_id_bin,
            )
        )

        if not include_inactive:
            query = query.filter(Attachment.is_active == True)

        query = query.order_by(Attachment.created_at.desc())
        results = query.all()

        attachments = []
        for att in results:
            # Get uploader name separately if uploaded_by exists
            uploaded_by_name = None
            if att.uploaded_by:
                user = db.query(User).filter(User.id == att.uploaded_by).first()
                if user:
                    uploaded_by_name = f"{user.first_name} {user.last_name or ''}".strip()

            attachments.append({
                "id": bin_to_uuid(att.id),
                "entity_type": att.entity_type,
                "entity_id": bin_to_uuid(att.entity_id),
                "file_name": att.file_name,
                "file_type": att.file_type,
                "file_size": att.file_size,
                "description": att.description,
                "category": att.category,
                "uploaded_by": bin_to_uuid(att.uploaded_by) if att.uploaded_by else None,
                "uploaded_by_name": uploaded_by_name,
                "created_at": att.created_at,
            })

        return attachments

    @classmethod
    def get(cls, db: Session, attachment_id: str) -> Optional[Attachment]:
        """Get single attachment by ID"""
        return db.query(Attachment).filter(
            Attachment.id == uuid_to_bin(attachment_id)
        ).first()

    @classmethod
    def get_file_path(cls, attachment: Attachment) -> str:
        """Get absolute file path for an attachment"""
        base_dir = os.path.abspath(settings.UPLOAD_DIR)
        return os.path.join(base_dir, attachment.file_path)

    @classmethod
    def update(
        cls,
        db: Session,
        attachment_id: str,
        payload: AttachmentUpdate,
    ) -> Optional[Attachment]:
        """Update attachment metadata"""
        attachment = cls.get(db, attachment_id)
        if not attachment:
            return None

        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(attachment, key, value)

        attachment.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(attachment)
        return attachment

    @classmethod
    def delete(cls, db: Session, attachment_id: str, hard_delete: bool = False) -> bool:
        """
        Delete an attachment.

        Args:
            db: Database session
            attachment_id: UUID of attachment
            hard_delete: If True, delete file from disk and DB record.
                        If False, just mark as inactive (soft delete).
        """
        attachment = cls.get(db, attachment_id)
        if not attachment:
            return False

        if hard_delete:
            # Delete file from disk
            file_path = cls.get_file_path(attachment)
            if os.path.exists(file_path):
                try:
                    os.remove(file_path)
                except Exception:
                    pass  # Log error but continue with DB deletion

            db.delete(attachment)
        else:
            # Soft delete
            attachment.is_active = False
            attachment.updated_at = datetime.now(timezone.utc)

        db.commit()
        return True

    @classmethod
    def delete_all_for_entity(
        cls,
        db: Session,
        entity_type: str,
        entity_id: str,
        hard_delete: bool = True,
    ) -> int:
        """
        Delete all attachments for an entity (useful when parent is deleted).

        Returns count of deleted attachments.
        """
        entity_id_bin = uuid_to_bin(entity_id)

        attachments = db.query(Attachment).filter(
            and_(
                Attachment.entity_type == entity_type,
                Attachment.entity_id == entity_id_bin,
            )
        ).all()

        count = len(attachments)

        for att in attachments:
            if hard_delete:
                file_path = cls.get_file_path(att)
                if os.path.exists(file_path):
                    try:
                        os.remove(file_path)
                    except Exception:
                        pass
                db.delete(att)
            else:
                att.is_active = False

        db.commit()
        return count

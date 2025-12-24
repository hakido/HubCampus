# app/modules/system/field_security/service.py
import uuid
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.modules.system.field_security.models import EntityField, RoleFieldPermission
from app.modules.system.field_security.schemas import (
    EntityFieldCreate,
    EntityFieldUpdate,
    FieldPermissionSyncRequest,
    FieldPermissionItem,
    EntityFieldPermissions,
    BulkFieldCreate,
)
from app.modules.system.roles.models import Role


def str_to_uuid_bytes(hex_str: str) -> bytes:
    return uuid.UUID(hex_str).bytes


def uuid_bytes_to_str(b: bytes) -> str:
    return uuid.UUID(bytes=b).hex


# ============================================================
# ENTITY FIELD SERVICE
# ============================================================
class EntityFieldService:

    @staticmethod
    def list_all(db: Session):
        """List all entity fields"""
        return db.query(EntityField).order_by(
            EntityField.module_key,
            EntityField.entity_key,
            EntityField.order_index
        ).all()

    @staticmethod
    def list_by_entity(db: Session, module_key: str, entity_key: str):
        """List fields for a specific entity"""
        return db.query(EntityField).filter(
            EntityField.module_key == module_key,
            EntityField.entity_key == entity_key,
            EntityField.is_active == True
        ).order_by(EntityField.order_index).all()

    @staticmethod
    def get(db: Session, field_id: str):
        """Get single entity field by ID"""
        return db.query(EntityField).filter(
            EntityField.id == str_to_uuid_bytes(field_id)
        ).first()

    @staticmethod
    def create(db: Session, payload: EntityFieldCreate):
        """Create a new entity field"""
        field = EntityField(
            module_key=payload.module_key,
            entity_key=payload.entity_key,
            field_name=payload.field_name,
            field_label=payload.field_label,
            order_index=payload.order_index,
            is_active=payload.is_active,
        )
        db.add(field)
        db.commit()
        db.refresh(field)
        return field

    @staticmethod
    def bulk_create(db: Session, payload: BulkFieldCreate):
        """Create multiple fields for an entity at once"""
        created = []
        for idx, field_data in enumerate(payload.fields):
            # Check if field already exists
            existing = db.query(EntityField).filter(
                EntityField.module_key == payload.module_key,
                EntityField.entity_key == payload.entity_key,
                EntityField.field_name == field_data.get("field_name")
            ).first()

            if existing:
                continue

            field = EntityField(
                module_key=payload.module_key,
                entity_key=payload.entity_key,
                field_name=field_data.get("field_name"),
                field_label=field_data.get("field_label", field_data.get("field_name")),
                order_index=field_data.get("order_index", idx),
                is_active=True,
            )
            db.add(field)
            created.append(field)

        db.commit()
        return created

    @staticmethod
    def update(db: Session, field_id: str, payload: EntityFieldUpdate):
        """Update entity field"""
        field = db.query(EntityField).filter(
            EntityField.id == str_to_uuid_bytes(field_id)
        ).first()

        if not field:
            return None

        if payload.field_label is not None:
            field.field_label = payload.field_label
        if payload.order_index is not None:
            field.order_index = payload.order_index
        if payload.is_active is not None:
            field.is_active = payload.is_active

        db.commit()
        db.refresh(field)
        return field

    @staticmethod
    def delete(db: Session, field_id: str):
        """Delete entity field"""
        field = db.query(EntityField).filter(
            EntityField.id == str_to_uuid_bytes(field_id)
        ).first()

        if field:
            db.delete(field)
            db.commit()

    @staticmethod
    def get_entities_with_fields(db: Session):
        """
        Get all unique module/entity combinations that have fields defined.
        Returns: [{"module_key": "...", "entity_key": "...", "entity_label": "..."}]
        """
        fields = db.query(
            EntityField.module_key,
            EntityField.entity_key
        ).distinct().all()

        # Get labels from submodules table
        from app.core.navigation.models import Submodule, Module

        result = []
        for module_key, entity_key in fields:
            # Find module label
            module = db.query(Module).filter(Module.key == module_key).first()
            module_label = module.label if module else module_key

            # Find entity label
            submodule = db.query(Submodule).filter(Submodule.key == entity_key).first()
            entity_label = submodule.label if submodule else entity_key

            result.append({
                "module_key": module_key,
                "module_label": module_label,
                "entity_key": entity_key,
                "entity_label": entity_label,
            })

        return result


# ============================================================
# ROLE FIELD PERMISSION SERVICE
# ============================================================
class RoleFieldPermissionService:

    @staticmethod
    def get_permissions_for_role_entity(
        db: Session,
        role_id: str,
        module_key: str,
        entity_key: str
    ) -> EntityFieldPermissions:
        """
        Get all field permissions for a role+entity combination.
        Returns all fields with their permission state (defaulting to True if no record exists).
        """
        role_id_bytes = str_to_uuid_bytes(role_id)

        # Get all fields for this entity
        fields = EntityFieldService.list_by_entity(db, module_key, entity_key)

        # Get existing permissions for this role
        permissions = db.query(RoleFieldPermission).filter(
            RoleFieldPermission.role_id == role_id_bytes
        ).all()

        # Create permission map by field_id
        perm_map = {
            uuid_bytes_to_str(p.entity_field_id): p
            for p in permissions
        }

        # Build result
        field_items = []
        for field in fields:
            field_id = uuid_bytes_to_str(field.id)
            perm = perm_map.get(field_id)

            field_items.append(FieldPermissionItem(
                field_id=field_id,
                field_name=field.field_name,
                field_label=field.field_label,
                can_view=perm.can_view if perm else True,
                can_create=perm.can_create if perm else True,
                can_edit=perm.can_edit if perm else True,
            ))

        return EntityFieldPermissions(
            role_id=role_id,
            module_key=module_key,
            entity_key=entity_key,
            fields=field_items,
        )

    @staticmethod
    def sync_permissions(db: Session, payload: FieldPermissionSyncRequest):
        """
        Sync field permissions for a role+entity.
        Creates/updates/deletes permission records as needed.

        Logic:
        - If all permissions are True, delete the record (default = full access)
        - If any permission is False, create/update the record
        """
        role_id_bytes = str_to_uuid_bytes(payload.role_id)

        for perm in payload.permissions:
            field_id_bytes = str_to_uuid_bytes(perm.field_id)

            # Find existing permission record
            existing = db.query(RoleFieldPermission).filter(
                RoleFieldPermission.role_id == role_id_bytes,
                RoleFieldPermission.entity_field_id == field_id_bytes
            ).first()

            # If all permissions are True, we don't need a record (default is full access)
            all_granted = perm.can_view and perm.can_create and perm.can_edit

            if all_granted:
                # Delete existing record if any (revert to default)
                if existing:
                    db.delete(existing)
            else:
                # Need to store restriction
                if existing:
                    existing.can_view = perm.can_view
                    existing.can_create = perm.can_create
                    existing.can_edit = perm.can_edit
                else:
                    new_perm = RoleFieldPermission(
                        role_id=role_id_bytes,
                        entity_field_id=field_id_bytes,
                        can_view=perm.can_view,
                        can_create=perm.can_create,
                        can_edit=perm.can_edit,
                    )
                    db.add(new_perm)

        db.commit()

        # Return updated permissions
        return RoleFieldPermissionService.get_permissions_for_role_entity(
            db, payload.role_id, payload.module_key, payload.entity_key
        )

    @staticmethod
    def reset_to_default(db: Session, role_id: str, module_key: str, entity_key: str):
        """
        Reset all field permissions for a role+entity to default (full access).
        Deletes all permission records for this combination.
        """
        role_id_bytes = str_to_uuid_bytes(role_id)

        # Get all field IDs for this entity
        fields = EntityFieldService.list_by_entity(db, module_key, entity_key)
        field_ids = [f.id for f in fields]

        # Delete all permission records for these fields
        db.query(RoleFieldPermission).filter(
            RoleFieldPermission.role_id == role_id_bytes,
            RoleFieldPermission.entity_field_id.in_(field_ids)
        ).delete(synchronize_session=False)

        db.commit()

        return RoleFieldPermissionService.get_permissions_for_role_entity(
            db, role_id, module_key, entity_key
        )

    @staticmethod
    def get_user_field_permissions(db: Session, user_id: str, module_key: str, entity_key: str):
        """
        Get combined field permissions for a user across all their roles.
        Used by frontend to determine field visibility/editability.

        Logic:
        - If user is Administrator, return all True
        - Otherwise, combine permissions from all roles (most permissive wins)
        """
        from app.modules.auth.models import User
        from app.modules.system.roles.models import UserRole

        user_id_bytes = str_to_uuid_bytes(user_id)

        # Get user's roles
        user = db.query(User).filter(User.id == user_id_bytes).first()
        if not user:
            return None

        # Check if user is Administrator
        for role in user.roles:
            if role.name.lower() == "administrator":
                # Admin bypasses all - return all fields with full access
                fields = EntityFieldService.list_by_entity(db, module_key, entity_key)
                return EntityFieldPermissions(
                    role_id="admin",
                    module_key=module_key,
                    entity_key=entity_key,
                    fields=[
                        FieldPermissionItem(
                            field_id=uuid_bytes_to_str(f.id),
                            field_name=f.field_name,
                            field_label=f.field_label,
                            can_view=True,
                            can_create=True,
                            can_edit=True,
                        )
                        for f in fields
                    ]
                )

        # Get fields for this entity
        fields = EntityFieldService.list_by_entity(db, module_key, entity_key)
        if not fields:
            return EntityFieldPermissions(
                role_id=user_id,
                module_key=module_key,
                entity_key=entity_key,
                fields=[]
            )

        # Get all role IDs for user
        role_ids = [role.id for role in user.roles]

        # Get all permission records for these roles
        permissions = db.query(RoleFieldPermission).filter(
            RoleFieldPermission.role_id.in_(role_ids)
        ).all()

        # Group by field_id - collect all role permissions for each field
        field_perms = {}
        for p in permissions:
            field_id = uuid_bytes_to_str(p.entity_field_id)
            if field_id not in field_perms:
                field_perms[field_id] = {"can_view": [], "can_create": [], "can_edit": []}
            field_perms[field_id]["can_view"].append(p.can_view)
            field_perms[field_id]["can_create"].append(p.can_create)
            field_perms[field_id]["can_edit"].append(p.can_edit)

        # Build result - most permissive wins (any True = True)
        field_items = []
        for field in fields:
            field_id = uuid_bytes_to_str(field.id)
            perms = field_perms.get(field_id)

            if perms:
                # If any role grants permission, allow it
                can_view = any(perms["can_view"]) if perms["can_view"] else True
                can_create = any(perms["can_create"]) if perms["can_create"] else True
                can_edit = any(perms["can_edit"]) if perms["can_edit"] else True
            else:
                # No restrictions = full access
                can_view = True
                can_create = True
                can_edit = True

            field_items.append(FieldPermissionItem(
                field_id=field_id,
                field_name=field.field_name,
                field_label=field.field_label,
                can_view=can_view,
                can_create=can_create,
                can_edit=can_edit,
            ))

        return EntityFieldPermissions(
            role_id=user_id,
            module_key=module_key,
            entity_key=entity_key,
            fields=field_items,
        )

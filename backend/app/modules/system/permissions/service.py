import uuid
from datetime import datetime
from sqlalchemy.orm import Session

from app.modules.system.permissions.models import Permission
from app.core.navigation.models import Module, Submodule


# ------------------------------------------------------------
# STANDARD CRUD SERVICE
# ------------------------------------------------------------
class PermissionService:

    @staticmethod
    def list(db: Session):
        return db.query(Permission).order_by(Permission.name).all()

    @staticmethod
    def get(db: Session, id: str):
        try:
            bin_id = uuid.UUID(id).bytes
        except Exception:
            return None

        return db.query(Permission).filter(Permission.id == bin_id).first()

    @staticmethod
    def create(db: Session, payload):
        new_perm = Permission(
            id=uuid.uuid4().bytes,
            name=payload.name,
            description=payload.description,
            is_active=payload.is_active,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        db.add(new_perm)
        db.commit()
        db.refresh(new_perm)
        return new_perm

    @staticmethod
    def update(db: Session, id: str, payload):
        permission = PermissionService.get(db, id)
        if not permission:
            return None

        # DO NOT ALLOW changing permission name
        permission.description = payload.description
        permission.is_active = payload.is_active
        permission.updated_at = datetime.utcnow()

        db.commit()
        db.refresh(permission)
        return permission

    @staticmethod
    def delete(db: Session, id: str):
        permission = PermissionService.get(db, id)
        if permission:
            db.delete(permission)
            db.commit()
        return True


# -------------------------------------------------------------------
# NEW — DB-DRIVEN PERMISSION GENERATOR (correct & future-proof)
# -------------------------------------------------------------------
ACTIONS = ["read", "create", "update", "delete"]


class PermissionGeneratorService:

    @staticmethod
    def generate_all_permissions(db: Session):
        """
        Auto-generate permissions based on DB navigation schema:

        - module:read
        - module.submodule:read/create/update/delete
        """

        created = []
        existing = {p.name for p in db.query(Permission).all()}

        # Load active modules
        modules = (
            db.query(Module)
            .filter(Module.is_active == True)
            .all()
        )

        for mod in modules:
            # ----------------------------------------------------
            # MODULE-LEVEL PERMISSION
            # ----------------------------------------------------
            module_read = f"{mod.key}:read"
            if module_read not in existing:
                db.add(
                    Permission(
                        id=uuid.uuid4().bytes,
                        name=module_read,
                        description=f"View {mod.label} module",
                        is_active=True,
                        created_at=datetime.utcnow(),
                        updated_at=datetime.utcnow(),
                    )
                )
                created.append(module_read)

            # ----------------------------------------------------
            # SUBMODULE (entity-level) PERMISSIONS
            # ----------------------------------------------------
            subs = (
                db.query(Submodule)
                .filter(Submodule.module_id == mod.id, Submodule.is_active == True)
                .all()
            )

            for sm in subs:
                entity_base = f"{mod.key}.{sm.key}"

                for action in ACTIONS:
                    perm_name = f"{entity_base}:{action}"

                    if perm_name not in existing:
                        db.add(
                            Permission(
                                id=uuid.uuid4().bytes,
                                name=perm_name,
                                description=f"{action.title()} {sm.label}",
                                is_active=True,
                                created_at=datetime.utcnow(),
                                updated_at=datetime.utcnow(),
                            )
                        )
                        created.append(perm_name)

        db.commit()
        return created

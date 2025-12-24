import uuid
from datetime import datetime
from sqlalchemy.orm import Session

from app.core.navigation.models import (
    Module,
    Submodule,
    PermissionEntity,
    PermissionSubentity
)
from app.modules.system.permissions.models import Permission


def generate_permissions_from_db(db: Session):
    """
    Auto-generate permissions from DB tables:

      modules → submodules → entities → subentities → actions

    Example:
        inventory.items:read
        inventory.items:create
        inventory.items.attachments:read
        system.users:update
        hr.employees.documents:delete
    """

    existing = {p.name for p in db.query(Permission).all()}
    created = []

    modules = (
        db.query(Module)
        .filter(Module.is_active == True)
        .all()
    )

    for mod in modules:
        # 1️⃣ MODULE-LEVEL READ PERMISSION (for Dock visibility)
        module_read = f"{mod.key}:read"
        if module_read not in existing:
            db.add(Permission(
                id=uuid.uuid4().bytes,
                name=module_read,
                description=f"View {mod.label} module",
                is_active=True,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            ))
            created.append(module_read)

        # 2️⃣ ENTITY PERMISSIONS
        entities = (
            db.query(PermissionEntity)
            .join(Submodule, PermissionEntity.submodule_id == Submodule.id)
            .filter(Submodule.module_id == mod.id)
            .all()
        )

        for ent in entities:
            perm_name = ent.permission_name  # already formatted key.action
            if perm_name not in existing:
                db.add(Permission(
                    id=uuid.uuid4().bytes,
                    name=perm_name,
                    description=ent.label,
                    is_active=True,
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow(),
                ))
                created.append(perm_name)

            # 3️⃣ SUB-ENTITIES (attachments, bins, documents...)
            for sub in ent.subentities:
                sub_perm = sub.permission_name
                if sub_perm not in existing:
                    db.add(Permission(
                        id=uuid.uuid4().bytes,
                        name=sub_perm,
                        description=sub.label,
                        is_active=True,
                        created_at=datetime.utcnow(),
                        updated_at=datetime.utcnow(),
                    ))
                    created.append(sub_perm)

    db.commit()
    return created

import uuid
from sqlalchemy.orm import Session

from app.modules.system.roles.models import Role, RolePermission
from app.modules.system.permissions.models import Permission


class RoleService:

    @staticmethod
    def list(db: Session):
        return db.query(Role).order_by(Role.name).all()

    @staticmethod
    def get(db: Session, id: str):
        try:
            bin_id = uuid.UUID(id).bytes
        except Exception:
            return None
        return db.query(Role).filter(Role.id == bin_id).first()

    @staticmethod
    def create(db: Session, payload):
        role = Role(
            id=uuid.uuid4().bytes,
            name=payload.name,
            description=payload.description,
            is_active=True,
        )
        db.add(role)
        db.commit()
        db.refresh(role)
        return role

    @staticmethod
    def update(db: Session, id: str, payload):
        role = RoleService.get(db, id)
        if not role:
            return None

        role.name = payload.name
        role.description = payload.description
        role.is_active = payload.is_active

        db.commit()
        db.refresh(role)
        return role

    @staticmethod
    def delete(db: Session, id: str):
        role = RoleService.get(db, id)
        if role:
            db.delete(role)
            db.commit()
        return True


# ============================================================
# ROLE-PERMISSION BULK SYNC LOGIC
# ============================================================
class RolePermissionService:

    @staticmethod
    def sync_role_permissions(db: Session, role_id: str, requested_permission_names: list[str]):
        """
        Syncs full permissions set for a role using permission NAMES (strings).
        Prevents modification of the Administrator role.
        """

        # ------------------------------------------------------------
        # 1️⃣ Validate UUID
        # ------------------------------------------------------------
        try:
            bin_role_id = uuid.UUID(role_id).bytes
        except Exception:
            raise ValueError("Invalid UUID format")

        # ------------------------------------------------------------
        # 2️⃣ Load the role itself (to check if it's Administrator)
        # ------------------------------------------------------------
        role = db.query(Role).filter(Role.id == bin_role_id).first()

        if not role:
            raise ValueError("Role not found")

        # 🔒 BLOCK ADMIN CHANGES
        if role.name.strip().lower() == "administrator":
            raise ValueError("The Administrator role cannot be modified")

        # ------------------------------------------------------------
        # 3️⃣ Load existing permissions for the role
        # ------------------------------------------------------------
        existing = (
            db.query(RolePermission)
            .filter(RolePermission.role_id == bin_role_id)
            .all()
        )
        existing_perm_ids = {rp.permission_id for rp in existing}

        # ------------------------------------------------------------
        # 4️⃣ Resolve names → Permission objects
        # ------------------------------------------------------------
        perms = (
            db.query(Permission)
            .filter(Permission.name.in_(requested_permission_names))
            .all()
        )

        # SAFETY: detect invalid permission names
        if len(perms) != len(requested_permission_names):
            unknown = set(requested_permission_names) - {p.name for p in perms}
            raise ValueError(f"Unknown permissions: {', '.join(unknown)}")

        requested_perm_ids = {p.id for p in perms}

        # ------------------------------------------------------------
        # 5️⃣ Calculate differences
        # ------------------------------------------------------------
        to_grant = requested_perm_ids - existing_perm_ids
        to_revoke = existing_perm_ids - requested_perm_ids

        # ------------------------------------------------------------
        # 6️⃣ Apply changes
        # ------------------------------------------------------------
        # Grant missing permissions
        for pid in to_grant:
            db.add(RolePermission(role_id=bin_role_id, permission_id=pid))

        # Revoke removed permissions
        if to_revoke:
            (
                db.query(RolePermission)
                .filter(
                    RolePermission.role_id == bin_role_id,
                    RolePermission.permission_id.in_(list(to_revoke)),
                )
                .delete(synchronize_session=False)
            )

        db.commit()

        # ------------------------------------------------------------
        # 7️⃣ Return final ordered list
        # ------------------------------------------------------------
        final_permissions = (
            db.query(Permission)
            .join(RolePermission, Permission.id == RolePermission.permission_id)
            .filter(RolePermission.role_id == bin_role_id)
            .order_by(Permission.name)
            .all()
        )

        return final_permissions

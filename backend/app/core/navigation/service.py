from sqlalchemy.orm import Session
from app.core.navigation.models import (
    Module,
    Submodule,
    PermissionEntity,
    PermissionSubentity,
)


class NavigationService:

    @staticmethod
    def get_full_navigation(db: Session):
        """
        Returns full ERP navigation tree:

        modules → submodules → entities → subentities → permissions
        """

        result = {}

        # Load all modules
        modules = (
            db.query(Module)
            .filter(Module.is_active == True)
            .order_by(Module.order_index)
            .all()
        )

        for mod in modules:
            mod_key = mod.key

            result[mod_key] = {
                "key": mod_key,
                "label": mod.label,
                "icon": mod.icon,
                "submodules": {}
            }

            # Load submodules
            submodules = (
                db.query(Submodule)
                .filter(Submodule.module_id == mod.id, Submodule.is_active == True)
                .order_by(Submodule.order_index)
                .all()
            )

            for sm in submodules:
                sm_key = sm.key

                sub_obj = {
                    "key": sm.key,
                    "label": sm.label,
                    "icon": sm.icon,
                    "list_path": sm.list_path,
                    "form_path": sm.form_path,
                    "edit_path": sm.edit_path,
                    "list_component": sm.list_component,
                    "form_component": sm.form_component,
                    "permissions": {},      # entity actions
                    "subentities": {}       # nested entity actions
                }

                # ENTITY permissions
                entities = (
                    db.query(PermissionEntity)
                    .filter(PermissionEntity.submodule_id == sm.id)
                    .order_by(PermissionEntity.order_index)
                    .all()
                )

                for ent in entities:
                    sub_obj["permissions"][ent.action] = ent.permission_name

                # SUBENTITY permissions
                subentities = (
                    db.query(PermissionSubentity)
                    .join(PermissionEntity)
                    .filter(PermissionEntity.submodule_id == sm.id)
                    .order_by(PermissionSubentity.order_index)
                    .all()
                )

                for se in subentities:
                    se_key = se.subentity_key
                    if se_key not in sub_obj["subentities"]:
                        sub_obj["subentities"][se_key] = {}

                    sub_obj["subentities"][se_key][se.action] = se.permission_name

                result[mod_key]["submodules"][sm_key] = sub_obj

        return result

    @staticmethod
    def get_permission_entities_tree(db: Session):
        """
        Returns permission structure for UI:
        {
          "system": {
            "label": "System",
            "entities": {
              "roles": {
                "label": "Roles",
                "actions": ["create", "read", "update", "delete", "assign"],
                "subentities": {}
              }
            }
          }
        }
        """
        result = {}

        # Load all active modules
        modules = (
            db.query(Module)
            .filter(Module.is_active == True)
            .order_by(Module.order_index)
            .all()
        )

        for mod in modules:
            mod_key = mod.key

            result[mod_key] = {
                "label": mod.label,
                "entities": {}
            }

            # Load all submodules (entities)
            submodules = (
                db.query(Submodule)
                .filter(Submodule.module_id == mod.id, Submodule.is_active == True)
                .order_by(Submodule.order_index)
                .all()
            )

            for sm in submodules:
                entity_key = sm.key

                # Get unique actions for this entity
                entity_permissions = (
                    db.query(PermissionEntity.action)
                    .filter(PermissionEntity.submodule_id == sm.id)
                    .all()
                )
                actions = [p.action for p in entity_permissions]

                result[mod_key]["entities"][entity_key] = {
                    "label": sm.label,
                    "actions": actions,
                    "subentities": {}
                }

                # Get subentities
                subentities = (
                    db.query(PermissionSubentity)
                    .join(PermissionEntity)
                    .filter(PermissionEntity.submodule_id == sm.id)
                    .all()
                )

                subentity_map = {}
                for se in subentities:
                    se_key = se.subentity_key
                    if se_key not in subentity_map:
                        subentity_map[se_key] = {
                            "label": se.label,
                            "actions": []
                        }
                    if se.action not in subentity_map[se_key]["actions"]:
                        subentity_map[se_key]["actions"].append(se.action)

                result[mod_key]["entities"][entity_key]["subentities"] = subentity_map

        return result

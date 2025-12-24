-- =====================================================================
-- THE HUB CAMPUS - INITIAL DATA
-- Run after 001_rbac_tables.sql
-- =====================================================================

-- =====================================================================
-- DEFAULT ADMINISTRATOR ROLE
-- =====================================================================
INSERT INTO roles (id, name, description, is_active)
VALUES (
    UNHEX(REPLACE(UUID(), '-', '')),
    'Administrator',
    'Full system access',
    TRUE
);

-- =====================================================================
-- DEFAULT ADMIN USER
-- Password: admin123 (bcrypt hash) - CHANGE IMMEDIATELY IN PRODUCTION!
-- =====================================================================
INSERT INTO users (id, first_name, last_name, user_id, email, password, is_active)
VALUES (
    UNHEX(REPLACE(UUID(), '-', '')),
    'System',
    'Administrator',
    'admin',
    'admin@hubcampus.local',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.2o/NhVOHPZdz4e',
    TRUE
);

-- =====================================================================
-- ASSIGN ADMIN ROLE TO ADMIN USER
-- =====================================================================
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.user_id = 'admin' AND r.name = 'Administrator';

-- =====================================================================
-- SYSTEM MODULE
-- =====================================================================
INSERT INTO modules (id, `key`, label, icon, order_index, is_active)
VALUES (
    UNHEX(REPLACE(UUID(), '-', '')),
    'system',
    'System',
    'Settings',
    100,
    TRUE
);

-- =====================================================================
-- SYSTEM SUBMODULES: Users
-- =====================================================================
INSERT INTO submodules (id, module_id, `key`, label, icon, list_path, form_path, edit_path, order_index, is_active)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    'users',
    'Users',
    'Users',
    '/app/system/users',
    '/app/system/users/new',
    '/app/system/users/:id',
    1,
    TRUE
FROM modules m WHERE m.`key` = 'system';

-- =====================================================================
-- SYSTEM SUBMODULES: Roles
-- =====================================================================
INSERT INTO submodules (id, module_id, `key`, label, icon, list_path, form_path, edit_path, order_index, is_active)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    'roles',
    'Roles',
    'Shield',
    '/app/system/roles',
    '/app/system/roles/new',
    '/app/system/roles/:id',
    2,
    TRUE
FROM modules m WHERE m.`key` = 'system';

-- =====================================================================
-- SYSTEM SUBMODULES: Permissions
-- =====================================================================
INSERT INTO submodules (id, module_id, `key`, label, icon, list_path, form_path, edit_path, order_index, is_active)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    'permissions',
    'Permissions',
    'Lock',
    '/app/system/permissions',
    NULL,
    NULL,
    3,
    TRUE
FROM modules m WHERE m.`key` = 'system';

-- =====================================================================
-- SYSTEM PERMISSION ENTITIES (for Users submodule)
-- =====================================================================
INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'users',
    'Read Users',
    'read',
    'system.users:read',
    1
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'users'
WHERE m.`key` = 'system';

INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'users',
    'Create Users',
    'create',
    'system.users:create',
    2
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'users'
WHERE m.`key` = 'system';

INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'users',
    'Update Users',
    'update',
    'system.users:update',
    3
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'users'
WHERE m.`key` = 'system';

INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'users',
    'Delete Users',
    'delete',
    'system.users:delete',
    4
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'users'
WHERE m.`key` = 'system';

-- =====================================================================
-- SYSTEM PERMISSION ENTITIES (for Roles submodule)
-- =====================================================================
INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'roles',
    'Read Roles',
    'read',
    'system.roles:read',
    1
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'roles'
WHERE m.`key` = 'system';

INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'roles',
    'Create Roles',
    'create',
    'system.roles:create',
    2
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'roles'
WHERE m.`key` = 'system';

INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'roles',
    'Update Roles',
    'update',
    'system.roles:update',
    3
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'roles'
WHERE m.`key` = 'system';

INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'roles',
    'Delete Roles',
    'delete',
    'system.roles:delete',
    4
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'roles'
WHERE m.`key` = 'system';

-- =====================================================================
-- SYSTEM PERMISSION ENTITIES (for Permissions submodule)
-- =====================================================================
INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'permissions',
    'Read Permissions',
    'read',
    'system.permissions:read',
    1
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'permissions'
WHERE m.`key` = 'system';

INSERT INTO permission_entities (id, module_id, submodule_id, entity_key, label, action, permission_name, order_index)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    m.id,
    s.id,
    'permissions',
    'Assign Permissions',
    'assign',
    'system.permissions:assign',
    2
FROM modules m
JOIN submodules s ON s.module_id = m.id AND s.`key` = 'permissions'
WHERE m.`key` = 'system';

-- =====================================================================
-- CREATE PERMISSIONS FROM PERMISSION_ENTITIES
-- =====================================================================
INSERT INTO permissions (id, name, description, is_active)
SELECT
    UNHEX(REPLACE(UUID(), '-', '')),
    pe.permission_name,
    pe.label,
    TRUE
FROM permission_entities pe
WHERE NOT EXISTS (
    SELECT 1 FROM permissions p WHERE p.name = pe.permission_name
);

-- =====================================================================
-- GRANT ALL SYSTEM PERMISSIONS TO ADMINISTRATOR ROLE
-- =====================================================================
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'Administrator'
AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp
    WHERE rp.role_id = r.id AND rp.permission_id = p.id
);

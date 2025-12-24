-- =====================================================================
-- THE HUB CAMPUS - RBAC TABLES
-- Database: hubcampus (MySQL)
-- =====================================================================

-- =====================================================================
-- 1. USERS TABLE
-- =====================================================================
CREATE TABLE users (
    id BINARY(16) PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50),
    user_id VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255),
    password VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_user_id (user_id)
);

-- =====================================================================
-- 2. ROLES TABLE
-- =====================================================================
CREATE TABLE roles (
    id BINARY(16) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================================
-- 3. PERMISSIONS TABLE
-- =====================================================================
CREATE TABLE permissions (
    id BINARY(16) PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    description VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_permissions_name (name)
);

-- =====================================================================
-- 4. USER_ROLES JUNCTION TABLE
-- =====================================================================
CREATE TABLE user_roles (
    user_id BINARY(16) NOT NULL,
    role_id BINARY(16) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

-- =====================================================================
-- 5. ROLE_PERMISSIONS JUNCTION TABLE
-- =====================================================================
CREATE TABLE role_permissions (
    role_id BINARY(16) NOT NULL,
    permission_id BINARY(16) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- =====================================================================
-- 6. MODULES TABLE (Navigation)
-- =====================================================================
CREATE TABLE modules (
    id BINARY(16) PRIMARY KEY,
    `key` VARCHAR(50) NOT NULL UNIQUE,
    label VARCHAR(100) NOT NULL,
    icon VARCHAR(50),
    order_index INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================================
-- 7. SUBMODULES TABLE (Navigation)
-- =====================================================================
CREATE TABLE submodules (
    id BINARY(16) PRIMARY KEY,
    module_id BINARY(16) NOT NULL,
    `key` VARCHAR(100) NOT NULL,
    label VARCHAR(150) NOT NULL,
    icon VARCHAR(50),
    list_path VARCHAR(200),
    form_path VARCHAR(200),
    edit_path VARCHAR(200),
    list_component VARCHAR(255),
    form_component VARCHAR(255),
    order_index INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

-- =====================================================================
-- 8. PERMISSION_ENTITIES TABLE
-- =====================================================================
CREATE TABLE permission_entities (
    id BINARY(16) PRIMARY KEY,
    module_id BINARY(16) NOT NULL,
    submodule_id BINARY(16) NOT NULL,
    entity_key VARCHAR(100) NOT NULL,
    label VARCHAR(150) NOT NULL,
    action VARCHAR(50) NOT NULL,
    permission_name VARCHAR(150) NOT NULL,
    order_index INT DEFAULT 0,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE,
    FOREIGN KEY (submodule_id) REFERENCES submodules(id) ON DELETE CASCADE
);

-- =====================================================================
-- 9. PERMISSION_SUBENTITIES TABLE
-- =====================================================================
CREATE TABLE permission_subentities (
    id BINARY(16) PRIMARY KEY,
    permission_entity_id BINARY(16) NOT NULL,
    subentity_key VARCHAR(100) NOT NULL,
    label VARCHAR(150) NOT NULL,
    action VARCHAR(50) NOT NULL,
    permission_name VARCHAR(150) NOT NULL,
    order_index INT DEFAULT 0,
    FOREIGN KEY (permission_entity_id) REFERENCES permission_entities(id) ON DELETE CASCADE
);

-- =====================================================================
-- 10. ENTITY_FIELDS TABLE (Field-level security)
-- =====================================================================
CREATE TABLE entity_fields (
    id BINARY(16) PRIMARY KEY,
    module_key VARCHAR(50) NOT NULL,
    entity_key VARCHAR(100) NOT NULL,
    field_name VARCHAR(100) NOT NULL,
    field_label VARCHAR(150) NOT NULL,
    order_index INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_entity_field (module_key, entity_key, field_name),
    INDEX idx_entity_fields_module (module_key),
    INDEX idx_entity_fields_entity (entity_key)
);

-- =====================================================================
-- 11. ROLE_FIELD_PERMISSIONS TABLE
-- =====================================================================
CREATE TABLE role_field_permissions (
    id BINARY(16) PRIMARY KEY,
    role_id BINARY(16) NOT NULL,
    entity_field_id BINARY(16) NOT NULL,
    can_view BOOLEAN DEFAULT TRUE,
    can_create BOOLEAN DEFAULT TRUE,
    can_edit BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_role_field_permission (role_id, entity_field_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (entity_field_id) REFERENCES entity_fields(id) ON DELETE CASCADE,
    INDEX idx_role_field_perms_role (role_id),
    INDEX idx_role_field_perms_field (entity_field_id)
);

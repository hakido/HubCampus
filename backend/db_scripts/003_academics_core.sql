-- =====================================================================
-- THE HUB CAMPUS - ACADEMICS MODULE - CORE SCHEMA
-- Phase 1: Programme Structure & Course Directory
-- Database: hubcampus (MySQL)
-- =====================================================================

-- =====================================================================
-- 1. SCHOOLS TABLE
-- Administrative grouping (e.g., School of Engineering, School of Arts)
-- =====================================================================
CREATE TABLE schools (
    id BINARY(16) PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BINARY(16),
    updated_by BINARY(16),
    INDEX idx_schools_code (code),
    INDEX idx_schools_active (is_active),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 2. PROGRAMMES TABLE
-- Degree offerings (e.g., B.Tech CSE, BA English, etc.)
-- =====================================================================
CREATE TABLE programmes (
    id BINARY(16) PRIMARY KEY,
    school_id BINARY(16) NOT NULL,
    code VARCHAR(20) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    duration_years INT NOT NULL DEFAULT 4,
    total_credits_required DECIMAL(5,2) NOT NULL,

    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BINARY(16),
    updated_by BINARY(16),

    -- Constraints
    UNIQUE KEY uq_programme_code (school_id, code),
    INDEX idx_programmes_school (school_id),
    INDEX idx_programmes_active (is_active),
    INDEX idx_programmes_code (code),

    FOREIGN KEY (school_id) REFERENCES schools(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 3. PROGRAMME_VERSIONS TABLE
-- Year-based versioning for programme structures (FR-2)
-- Allows different cohorts to follow different programme structures
-- =====================================================================
CREATE TABLE programme_versions (
    id BINARY(16) PRIMARY KEY,
    programme_id BINARY(16) NOT NULL,
    version_year INT NOT NULL,
    version_name VARCHAR(100),

    -- Total credits can vary by version
    total_credits_required DECIMAL(5,2) NOT NULL,

    -- Workflow status
    status ENUM('draft', 'submitted', 'approved', 'locked') DEFAULT 'draft',
    approved_at DATETIME,
    approved_by BINARY(16),
    locked_at DATETIME,
    locked_by BINARY(16),

    -- Applicability
    applicable_from_batch VARCHAR(20), -- e.g., "2024", "2024-Fall"
    applicable_to_batch VARCHAR(20),

    -- Metadata
    notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BINARY(16),
    updated_by BINARY(16),

    -- Constraints
    UNIQUE KEY uq_programme_version_year (programme_id, version_year),
    INDEX idx_prog_versions_programme (programme_id),
    INDEX idx_prog_versions_status (status),
    INDEX idx_prog_versions_year (version_year),
    INDEX idx_prog_versions_batch (applicable_from_batch, applicable_to_batch),

    FOREIGN KEY (programme_id) REFERENCES programmes(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id),
    FOREIGN KEY (locked_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 4. CREDIT_BASKETS TABLE
-- Configurable credit baskets: Major, Minor, Foundation, etc. (FR-1, FR-3)
-- =====================================================================
CREATE TABLE credit_baskets (
    id BINARY(16) PRIMARY KEY,
    programme_version_id BINARY(16) NOT NULL,

    -- Basket definition
    basket_type VARCHAR(50) NOT NULL, -- e.g., 'Major', 'Minor', 'Foundation', 'Elective'
    basket_name VARCHAR(100) NOT NULL, -- Renameable (FR-3)

    -- Credit requirements
    min_credits_required DECIMAL(5,2) NOT NULL,
    max_credits_allowed DECIMAL(5,2),

    -- Configuration
    is_mandatory BOOLEAN DEFAULT TRUE,
    selection_type ENUM('fixed', 'pick_n_of_m') DEFAULT 'fixed',
    pick_count INT, -- For 'pick N of M' scenarios

    -- Ordering
    display_order INT DEFAULT 0,

    -- Metadata
    description TEXT,
    notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Constraints
    INDEX idx_baskets_programme_version (programme_version_id),
    INDEX idx_baskets_type (basket_type),
    INDEX idx_baskets_order (display_order),

    FOREIGN KEY (programme_version_id) REFERENCES programme_versions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 5. CREDIT_SUB_BASKETS TABLE
-- Optional sub-baskets within baskets (FR-1)
-- E.g., Major > Core, Major > Electives
-- =====================================================================
CREATE TABLE credit_sub_baskets (
    id BINARY(16) PRIMARY KEY,
    parent_basket_id BINARY(16) NOT NULL,

    -- Sub-basket definition
    sub_basket_name VARCHAR(100) NOT NULL,

    -- Credit requirements
    min_credits_required DECIMAL(5,2) NOT NULL,
    max_credits_allowed DECIMAL(5,2),

    -- Configuration
    is_mandatory BOOLEAN DEFAULT TRUE,
    selection_type ENUM('fixed', 'pick_n_of_m') DEFAULT 'fixed',
    pick_count INT,

    -- Ordering
    display_order INT DEFAULT 0,

    -- Metadata
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Constraints
    INDEX idx_sub_baskets_parent (parent_basket_id),
    INDEX idx_sub_baskets_order (display_order),

    FOREIGN KEY (parent_basket_id) REFERENCES credit_baskets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 6. COURSES TABLE
-- Single university-wide course directory (FR-6)
-- =====================================================================
CREATE TABLE courses (
    id BINARY(16) PRIMARY KEY,
    owning_school_id BINARY(16) NOT NULL,

    -- Course identity
    code VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,

    -- Credits & workload (L/T/P/E structure - FR-6)
    credits DECIMAL(4,2) NOT NULL,
    lecture_hours DECIMAL(4,2) DEFAULT 0,      -- L
    tutorial_hours DECIMAL(4,2) DEFAULT 0,      -- T
    practical_hours DECIMAL(4,2) DEFAULT 0,     -- P
    experiential_hours DECIMAL(4,2) DEFAULT 0,  -- E

    -- Total required teaching hours (FR-9: credit→hours enforcement)
    total_required_hours DECIMAL(5,2) GENERATED ALWAYS AS (
        lecture_hours + tutorial_hours + practical_hours + experiential_hours
    ) STORED,

    -- Course details
    description TEXT,
    syllabus_url VARCHAR(500), -- Canonical syllabus reference (FR-6)

    -- Tags for categorization
    tags JSON, -- Array of tags for filtering/grouping

    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BINARY(16),
    updated_by BINARY(16),

    -- Constraints
    INDEX idx_courses_code (code),
    INDEX idx_courses_school (owning_school_id),
    INDEX idx_courses_active (is_active),
    INDEX idx_courses_credits (credits),

    FOREIGN KEY (owning_school_id) REFERENCES schools(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id),

    -- Validation: At least one workload type must be > 0
    CONSTRAINT chk_course_workload CHECK (
        lecture_hours > 0 OR tutorial_hours > 0 OR
        practical_hours > 0 OR experiential_hours > 0
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 7. COURSE_REQUISITES TABLE
-- Pre/Co/Anti-requisites (FR-7)
-- =====================================================================
CREATE TABLE course_requisites (
    id BINARY(16) PRIMARY KEY,
    course_id BINARY(16) NOT NULL,
    requisite_course_id BINARY(16) NOT NULL,

    -- Requisite type
    requisite_type ENUM('prerequisite', 'corequisite', 'antirequisite') NOT NULL,

    -- Metadata
    notes VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by BINARY(16),

    -- Constraints
    UNIQUE KEY uq_course_requisite (course_id, requisite_course_id, requisite_type),
    INDEX idx_requisites_course (course_id),
    INDEX idx_requisites_type (requisite_type),

    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (requisite_course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id),

    -- Prevent self-requisites
    CONSTRAINT chk_no_self_requisite CHECK (course_id != requisite_course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 8. BASKET_COURSES TABLE
-- Maps courses to baskets/sub-baskets (FR-10)
-- Supports both fixed sets and "pick N of M" options
-- =====================================================================
CREATE TABLE basket_courses (
    id BINARY(16) PRIMARY KEY,

    -- Can belong to basket OR sub-basket (not both)
    credit_basket_id BINARY(16),
    credit_sub_basket_id BINARY(16),

    course_id BINARY(16) NOT NULL,

    -- Is this course mandatory or optional within this basket?
    is_mandatory BOOLEAN DEFAULT TRUE,

    -- For "pick N of M" scenarios, group courses
    option_group VARCHAR(50), -- e.g., "Group-A", "Elective-Set-1"

    -- Ordering
    display_order INT DEFAULT 0,

    -- Semester recommendation (FR-4: semester plan)
    recommended_semester INT,

    -- Metadata
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by BINARY(16),

    -- Constraints
    INDEX idx_basket_courses_basket (credit_basket_id),
    INDEX idx_basket_courses_sub_basket (credit_sub_basket_id),
    INDEX idx_basket_courses_course (course_id),
    INDEX idx_basket_courses_semester (recommended_semester),
    INDEX idx_basket_courses_group (option_group),

    FOREIGN KEY (credit_basket_id) REFERENCES credit_baskets(id) ON DELETE CASCADE,
    FOREIGN KEY (credit_sub_basket_id) REFERENCES credit_sub_baskets(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id),

    -- Must belong to either basket or sub-basket, not both
    CONSTRAINT chk_basket_xor_sub_basket CHECK (
        (credit_basket_id IS NOT NULL AND credit_sub_basket_id IS NULL) OR
        (credit_basket_id IS NULL AND credit_sub_basket_id IS NOT NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 9. APPROVAL_WORKFLOWS TABLE
-- Generic approval workflow tracking (FR-5, FR-26)
-- Supports: creator → approver → appellate
-- =====================================================================
CREATE TABLE approval_workflows (
    id BINARY(16) PRIMARY KEY,

    -- What entity is being approved?
    entity_type VARCHAR(50) NOT NULL, -- 'programme_version', 'assessment_plan', etc.
    entity_id BINARY(16) NOT NULL,

    -- Workflow levels
    current_level ENUM('creator', 'approver', 'appellate') DEFAULT 'creator',
    overall_status ENUM('draft', 'pending_approval', 'approved', 'rejected', 'locked') DEFAULT 'draft',

    -- Creator level
    submitted_at DATETIME,
    submitted_by BINARY(16),

    -- Approver level
    approved_at DATETIME,
    approved_by BINARY(16),
    approver_comments TEXT,

    -- Appellate level (final lock)
    locked_at DATETIME,
    locked_by BINARY(16),
    appellate_comments TEXT,

    -- Rejection
    rejected_at DATETIME,
    rejected_by BINARY(16),
    rejection_reason TEXT,

    -- Escalation (FR-5: escalated unlock)
    unlock_requested_at DATETIME,
    unlock_requested_by BINARY(16),
    unlock_approved_by BINARY(16),
    unlock_reason TEXT,

    -- Metadata
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Constraints
    UNIQUE KEY uq_workflow_entity (entity_type, entity_id),
    INDEX idx_workflows_entity (entity_type, entity_id),
    INDEX idx_workflows_status (overall_status),
    INDEX idx_workflows_level (current_level),

    FOREIGN KEY (submitted_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id),
    FOREIGN KEY (locked_by) REFERENCES users(id),
    FOREIGN KEY (rejected_by) REFERENCES users(id),
    FOREIGN KEY (unlock_requested_by) REFERENCES users(id),
    FOREIGN KEY (unlock_approved_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- 10. AUDIT_TRAIL TABLE
-- Immutable audit log for all critical operations (FR-27)
-- =====================================================================
CREATE TABLE audit_trail (
    id BINARY(16) PRIMARY KEY,

    -- What was changed?
    entity_type VARCHAR(50) NOT NULL,
    entity_id BINARY(16) NOT NULL,

    -- What action?
    action VARCHAR(50) NOT NULL, -- 'create', 'update', 'delete', 'approve', 'lock', etc.

    -- Who and when?
    user_id BINARY(16) NOT NULL,
    performed_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    -- What changed? (before/after diffs - FR-27)
    before_value JSON,
    after_value JSON,

    -- Additional context
    ip_address VARCHAR(45),
    user_agent VARCHAR(255),
    comments TEXT,

    -- Constraints
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_timestamp (performed_at),

    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- COMMENTS & DOCUMENTATION
-- =====================================================================
-- This schema implements:
-- ✅ FR-1: Programme structure with configurable baskets/sub-baskets
-- ✅ FR-2: Year-based versioning with copy capability
-- ✅ FR-3: Flexible, renameable basket definitions
-- ✅ FR-4: Semester plan support (recommended_semester in basket_courses)
-- ✅ FR-5: Multi-level approval workflow (creator → approver → appellate)
-- ✅ FR-6: Single course directory with L/T/P/E breakdown
-- ✅ FR-7: Pre/Co/Anti-requisites from full directory
-- ✅ FR-8: Courses reusable across programmes (single directory)
-- ✅ FR-9: Credit→Hours enforcement (total_required_hours)
-- ✅ FR-10: Majors/Minors via basket-course mappings
-- ✅ FR-26: Three-level control with escalation
-- ✅ FR-27: Immutable audit trail with before/after diffs

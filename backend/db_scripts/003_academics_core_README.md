# Academics Module - Core Schema Documentation

## Overview
This schema implements the foundation for the Academics Module, covering Programme Structure and Course Directory as defined in the FRD.

## Schema Components

### 1. Programme Structure Hierarchy

```
Schools
  └── Programmes
        └── Programme Versions (year-based)
              └── Credit Baskets (Major, Minor, Foundation)
                    └── Credit Sub-Baskets (optional)
                          └── Basket Courses
```

### 2. Course Directory

```
Courses (university-wide)
  └── Course Requisites (Pre/Co/Anti)
```

### 3. Core Components

```
Approval Workflows (generic workflow engine)
Audit Trail (immutable change log)
```

---

## Table Details

### **schools**
- Administrative grouping (e.g., School of Engineering, School of Arts)
- Top-level organizational unit
- **Key fields**: `code`, `name`

### **programmes**
- Degree offerings (e.g., B.Tech CSE, BA English)
- Belongs to a school
- Defines base credit requirements
- **Key fields**: `code`, `name`, `school_id`, `total_credits_required`

### **programme_versions**
- Year-based versioning for programme structures (FR-2)
- Allows different cohorts to follow different structures
- Supports workflow: draft → submitted → approved → locked
- **Key fields**: `programme_id`, `version_year`, `status`, `applicable_from_batch`
- **Workflow**: Tracks who approved and locked the version

### **credit_baskets**
- Configurable credit baskets: Major, Minor, Foundation, Electives (FR-1, FR-3)
- Attached to a programme version
- Supports fixed sets or "pick N of M" selection
- **Key fields**: `basket_type`, `basket_name`, `min_credits_required`, `selection_type`

### **credit_sub_baskets**
- Optional grouping within baskets (FR-1)
- Example: Major → Core Courses, Major → Electives
- **Key fields**: `parent_basket_id`, `sub_basket_name`, `min_credits_required`

### **courses**
- Single university-wide course directory (FR-6)
- L/T/P/E breakdown (Lecture/Tutorial/Practical/Experiential)
- Total required hours auto-calculated
- **Key fields**: `code`, `title`, `credits`, `lecture_hours`, `tutorial_hours`, `practical_hours`, `experiential_hours`
- **Validation**: At least one workload type must be > 0

### **course_requisites**
- Pre/Co/Anti-requisites (FR-7)
- Links courses together with dependency rules
- **Key fields**: `course_id`, `requisite_course_id`, `requisite_type`
- **Types**:
  - `prerequisite`: Must complete before taking this course
  - `corequisite`: Must take simultaneously
  - `antirequisite`: Cannot take both (prevents duplicate credit)

### **basket_courses**
- Maps courses to baskets/sub-baskets (FR-10)
- Supports semester planning (recommended_semester)
- Handles "pick N of M" via `option_group`
- **Key fields**: `credit_basket_id`, `credit_sub_basket_id`, `course_id`, `is_mandatory`, `recommended_semester`

### **approval_workflows**
- Generic workflow engine (FR-5, FR-26)
- Three-level control: creator → approver → appellate
- Supports escalated unlock requests
- Tracks all workflow actions with timestamps and user IDs
- **Key fields**: `entity_type`, `entity_id`, `overall_status`, `current_level`
- **Statuses**: draft → pending_approval → approved → locked

### **audit_trail**
- Immutable audit log (FR-27)
- Tracks before/after values for all changes
- Captures user, timestamp, IP, user agent
- **Key fields**: `entity_type`, `entity_id`, `action`, `before_value`, `after_value`, `user_id`

---

## Key Design Decisions

### 1. **Versioning by Year (programme_versions)**
- Each programme can have multiple versions
- Different batches can follow different structures
- Enables "copy and adjust" workflow (FR-2)
- Locked versions are immutable unless escalated

### 2. **Flexible Basket System**
- Baskets are configurable and renameable (FR-3)
- Supports both fixed courses and "pick N of M"
- Can nest with sub-baskets for granular control
- Future-proof: Can add dual majors without schema changes

### 3. **Single Course Directory**
- University-wide course catalog (FR-6)
- Prevents duplicates and overlaps (FR-8)
- Courses can be reused across programmes
- Requisites link to full directory (FR-7)

### 4. **Generic Workflow Engine**
- Reusable for multiple entities (programme versions, assessment plans, etc.)
- Enforces three-level approvals (FR-26)
- Supports escalated unlocks for locked entities
- Tracks complete approval history

### 5. **L/T/P/E Workload Tracking**
- Captures all four workload types (FR-6)
- Auto-calculates total required hours (FR-9)
- Foundation for attendance compliance tracking

---

## Relationships

```mermaid
graph TD
    Schools --> Programmes
    Programmes --> ProgrammeVersions
    ProgrammeVersions --> CreditBaskets
    CreditBaskets --> CreditSubBaskets
    CreditBaskets --> BasketCourses
    CreditSubBaskets --> BasketCourses
    Courses --> BasketCourses
    Courses --> CourseRequisites

    ProgrammeVersions -.workflow.-> ApprovalWorkflows
    ApprovalWorkflows -.audit.-> AuditTrail
```

---

## Validation Rules Enforced

1. **Course Workload**: At least one of L/T/P/E must be > 0
2. **No Self-Requisites**: A course cannot be its own requisite
3. **Basket XOR Sub-Basket**: A basket-course mapping belongs to either basket OR sub-basket, not both
4. **Unique Programme Versions**: One version per programme per year
5. **Unique Course Codes**: Course codes are globally unique
6. **Workflow Entity Uniqueness**: One workflow per entity

---

## FRD Requirements Coverage

| Requirement | Table(s) | Status |
|-------------|----------|--------|
| FR-1: Programme structure with baskets | `programmes`, `credit_baskets`, `credit_sub_baskets` | ✅ |
| FR-2: Year-based versioning | `programme_versions` | ✅ |
| FR-3: Flexible basket definitions | `credit_baskets` | ✅ |
| FR-4: Semester planning | `basket_courses.recommended_semester` | ✅ |
| FR-5: Multi-level approvals | `approval_workflows` | ✅ |
| FR-6: Single course directory | `courses` | ✅ |
| FR-7: Requisites from directory | `course_requisites` | ✅ |
| FR-8: Reusable courses | `courses` (single table) | ✅ |
| FR-9: Credit→Hours | `courses.total_required_hours` | ✅ |
| FR-10: Majors/Minors | `credit_baskets`, `basket_courses` | ✅ |
| FR-26: Three-level control | `approval_workflows` | ✅ |
| FR-27: Audit trail | `audit_trail` | ✅ |

---

## Next Steps

### Phase 2: Student Registration & Timetable
- Student enrollments
- Terms/semesters
- Timetable slots
- Course sections
- Student-section registrations
- Capacity management

### Phase 3: Attendance & Compliance
- Session tracking
- Attendance records
- Scheduled vs. held tracking
- Compliance dashboards

### Phase 4: Integration Points
- Link to Examinations module
- LMS provisioning
- Finance triggers

---

## Usage Examples

### Example 1: Create a Programme Structure

```sql
-- 1. Create a school
INSERT INTO schools (id, code, name)
VALUES (UUID_TO_BIN(UUID()), 'SOE', 'School of Engineering');

-- 2. Create a programme
INSERT INTO programmes (id, school_id, code, name, total_credits_required)
VALUES (
    UUID_TO_BIN(UUID()),
    (SELECT id FROM schools WHERE code = 'SOE'),
    'BTECH-CSE',
    'B.Tech Computer Science',
    160
);

-- 3. Create a version for 2024
INSERT INTO programme_versions (id, programme_id, version_year, total_credits_required)
VALUES (
    UUID_TO_BIN(UUID()),
    (SELECT id FROM programmes WHERE code = 'BTECH-CSE'),
    2024,
    160
);

-- 4. Create baskets (Major, Minor, Foundation)
INSERT INTO credit_baskets (id, programme_version_id, basket_type, basket_name, min_credits_required)
VALUES
    (UUID_TO_BIN(UUID()), (SELECT id FROM programme_versions WHERE version_year = 2024), 'Major', 'Major', 80),
    (UUID_TO_BIN(UUID()), (SELECT id FROM programme_versions WHERE version_year = 2024), 'Minor', 'Minor', 32),
    (UUID_TO_BIN(UUID()), (SELECT id FROM programme_versions WHERE version_year = 2024), 'Foundation', 'Chanakya Foundation', 48);
```

### Example 2: Add a Course with Requisites

```sql
-- 1. Create courses
INSERT INTO courses (id, owning_school_id, code, title, credits, lecture_hours, tutorial_hours)
VALUES
    (UUID_TO_BIN(UUID()), (SELECT id FROM schools WHERE code = 'SOE'), 'CS101', 'Intro to Programming', 3, 30, 15),
    (UUID_TO_BIN(UUID()), (SELECT id FROM schools WHERE code = 'SOE'), 'CS201', 'Data Structures', 4, 40, 20);

-- 2. Add prerequisite: CS201 requires CS101
INSERT INTO course_requisites (id, course_id, requisite_course_id, requisite_type)
VALUES (
    UUID_TO_BIN(UUID()),
    (SELECT id FROM courses WHERE code = 'CS201'),
    (SELECT id FROM courses WHERE code = 'CS101'),
    'prerequisite'
);
```

---

## Notes

- All IDs use BINARY(16) for UUID storage (space-efficient)
- All tables use InnoDB engine for transaction support
- UTF8MB4 charset for international character support
- Timestamps auto-update on changes
- Foreign keys use RESTRICT/CASCADE appropriately
- Indexes added for common query patterns

// src/hooks/useFieldSecurity.js
import { useState, useEffect, useMemo } from "react";
import { FieldSecurityService } from "../services/fieldSecurityService";

/**
 * Hook to get field-level permissions for the current user.
 *
 * Usage:
 *   const { canView, canCreate, canEdit, loading } = useFieldSecurity("inventory", "parts");
 *
 *   // Check if a specific field is visible/editable
 *   if (canView("part_number")) { ... }
 *   if (canEdit("part_number")) { ... }
 *
 *   // In forms:
 *   <TextInput
 *     label="Part Number"
 *     value={form.part_number}
 *     disabled={!canEdit("part_number")}
 *     style={{ display: canView("part_number") ? "block" : "none" }}
 *   />
 *
 * @param {string} moduleKey - Module key (e.g., "inventory", "purchasing")
 * @param {string} entityKey - Entity key (e.g., "parts", "vendors")
 * @param {boolean} isCreateMode - True if creating new record, false if editing
 * @returns {object} - { canView, canCreate, canEdit, loading, fields }
 */
export function useFieldSecurity(moduleKey, entityKey, isCreateMode = false) {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!moduleKey || !entityKey) {
      setLoading(false);
      return;
    }

    loadFieldPermissions();
  }, [moduleKey, entityKey]);

  const loadFieldPermissions = async () => {
    setLoading(true);
    try {
      const res = await FieldSecurityService.getUserFieldPermissions(moduleKey, entityKey);
      setFields(res.data.fields || []);
    } catch (err) {
      console.error("Failed to load field permissions:", err);
      // On error, default to full access
      setFields([]);
    } finally {
      setLoading(false);
    }
  };

  // Create a map for quick lookup
  const fieldMap = useMemo(() => {
    const map = {};
    fields.forEach((f) => {
      map[f.field_name] = f;
    });
    return map;
  }, [fields]);

  /**
   * Check if user can view a field
   * Default: true if no permission record exists
   */
  const canView = (fieldName) => {
    const field = fieldMap[fieldName];
    // If no field definition exists, allow view by default
    if (!field) return true;
    return field.can_view;
  };

  /**
   * Check if user can see field during create mode
   * Default: true if no permission record exists
   */
  const canCreate = (fieldName) => {
    const field = fieldMap[fieldName];
    // If no field definition exists, allow by default
    if (!field) return true;
    return field.can_create;
  };

  /**
   * Check if user can edit a field
   * Default: true if no permission record exists
   */
  const canEdit = (fieldName) => {
    const field = fieldMap[fieldName];
    // If no field definition exists, allow edit by default
    if (!field) return true;
    return field.can_edit;
  };

  /**
   * Check if a field should be visible based on mode
   * - Create mode: checks can_create
   * - Edit mode: checks can_view
   */
  const isVisible = (fieldName) => {
    return isCreateMode ? canCreate(fieldName) : canView(fieldName);
  };

  /**
   * Check if a field should be editable based on mode
   * - Create mode: checks can_create
   * - Edit mode: checks can_edit
   */
  const isEditable = (fieldName) => {
    return isCreateMode ? canCreate(fieldName) : canEdit(fieldName);
  };

  /**
   * Get field props for input components
   * Returns { visible, disabled } based on permissions
   */
  const getFieldProps = (fieldName) => {
    return {
      visible: isVisible(fieldName),
      disabled: !isEditable(fieldName),
    };
  };

  return {
    canView,
    canCreate,
    canEdit,
    isVisible,
    isEditable,
    getFieldProps,
    loading,
    fields,
  };
}

export default useFieldSecurity;

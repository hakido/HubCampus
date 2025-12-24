// src/modules/system/field_security/FieldSecurity.jsx
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Shield, RotateCcw } from "lucide-react";
import axios from "../../../utils/axiosInstance";

import SelectInput from "../../../components/ui/SelectInput";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";

import { RoleService } from "../../../services/roleService";
import { FieldSecurityService } from "../../../services/fieldSecurityService";

const FieldSecurity = () => {
  // Page title
  usePageTitle("Field Security", <Shield className="w-6 h-6" />);

  // Permissions
  const canRead = usePermission("system.field_security:read");
  const canAssign = usePermission("system.field_security:assign");

  // State for dropdowns
  const [roles, setRoles] = useState([]);
  const [modules, setModules] = useState([]);
  const [entities, setEntities] = useState([]);

  // Selected values
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const [selectedEntity, setSelectedEntity] = useState("");

  // Field permissions data
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Selected role name for display
  const [roleName, setRoleName] = useState("");
  const [isAdminRole, setIsAdminRole] = useState(false);

  // Load roles on mount
  useEffect(() => {
    loadRoles();
    loadModulesAndEntities();
  }, []);

  const loadRoles = async () => {
    try {
      const res = await RoleService.list();
      setRoles(res.data);
    } catch (err) {
      console.error("Failed to load roles:", err);
    }
  };

  const loadModulesAndEntities = async () => {
    try {
      // Get entities that have field definitions
      const res = await FieldSecurityService.getEntitiesWithFields();
      const data = res.data;

      // Extract unique modules
      const uniqueModules = [...new Set(data.map((e) => e.module_key))];
      const moduleOptions = uniqueModules.map((key) => {
        const entity = data.find((e) => e.module_key === key);
        return {
          key,
          label: entity?.module_label || key,
        };
      });

      setModules(moduleOptions);

      // Store full entity data for filtering
      setEntities(data);
    } catch (err) {
      console.error("Failed to load entities:", err);
    }
  };

  // Filter entities based on selected module
  const filteredEntities = entities.filter(
    (e) => e.module_key === selectedModule
  );

  // Load field permissions when all three are selected
  useEffect(() => {
    if (selectedRole && selectedModule && selectedEntity) {
      loadFieldPermissions();
    } else {
      setFields([]);
    }
  }, [selectedRole, selectedModule, selectedEntity]);

  const loadFieldPermissions = async () => {
    setLoading(true);
    try {
      const res = await FieldSecurityService.getPermissions(
        selectedRole,
        selectedModule,
        selectedEntity
      );
      setFields(res.data.fields || []);
      setDirty(false);

      // Get role name
      const role = roles.find((r) => r.id === selectedRole);
      setRoleName(role?.name || "");
      setIsAdminRole(role?.name?.toLowerCase() === "administrator");
    } catch (err) {
      console.error("Failed to load field permissions:", err);
      setFields([]);
    } finally {
      setLoading(false);
    }
  };

  // Toggle individual permission
  const togglePermission = (fieldId, permType) => {
    if (isAdminRole || !canAssign) return;

    setDirty(true);
    setFields((prev) =>
      prev.map((f) =>
        f.field_id === fieldId ? { ...f, [permType]: !f[permType] } : f
      )
    );
  };

  // Toggle all permissions for a column
  const toggleAllColumn = (permType) => {
    if (isAdminRole || !canAssign) return;

    setDirty(true);
    const allChecked = fields.every((f) => f[permType]);
    setFields((prev) =>
      prev.map((f) => ({ ...f, [permType]: !allChecked }))
    );
  };

  // Check if all in column are checked
  const isAllChecked = (permType) => {
    return fields.length > 0 && fields.every((f) => f[permType]);
  };

  // Save changes
  const handleSave = async () => {
    if (!canAssign || isAdminRole) return;

    setSaving(true);
    try {
      await FieldSecurityService.syncPermissions({
        role_id: selectedRole,
        module_key: selectedModule,
        entity_key: selectedEntity,
        permissions: fields.map((f) => ({
          field_id: f.field_id,
          can_view: f.can_view,
          can_create: f.can_create,
          can_edit: f.can_edit,
        })),
      });
      setDirty(false);
    } catch (err) {
      console.error("Failed to save permissions:", err);
      alert("Failed to save permissions");
    } finally {
      setSaving(false);
    }
  };

  // Reset to default
  const handleReset = async () => {
    if (!canAssign || isAdminRole) return;

    if (!confirm("Reset all field permissions to default (full access)?")) return;

    setSaving(true);
    try {
      const res = await FieldSecurityService.resetToDefault(
        selectedRole,
        selectedModule,
        selectedEntity
      );
      setFields(res.data.fields || []);
      setDirty(false);
    } catch (err) {
      console.error("Failed to reset permissions:", err);
      alert("Failed to reset permissions");
    } finally {
      setSaving(false);
    }
  };

  // Cancel changes
  const handleCancel = () => {
    loadFieldPermissions();
  };

  // Permission guard
  if (!canRead) {
    return <Navigate to="/app/unauthorized" replace />;
  }

  // Get entity label for display
  const getEntityLabel = () => {
    const entity = entities.find(
      (e) => e.module_key === selectedModule && e.entity_key === selectedEntity
    );
    return entity?.entity_label || selectedEntity;
  };

  const getModuleLabel = () => {
    const mod = modules.find((m) => m.key === selectedModule);
    return mod?.label || selectedModule;
  };

  return (
    <div className="max-w-5xl">
      {/* Dropdown Filters */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <SelectInput
          label="Role"
          value={selectedRole}
          onChange={(e) => {
            setSelectedRole(e.target.value);
            setDirty(false);
          }}
          options={[
            { value: "", label: "Select Role" },
            ...roles.map((r) => ({ value: r.id, label: r.name })),
          ]}
        />

        <SelectInput
          label="Module"
          value={selectedModule}
          onChange={(e) => {
            setSelectedModule(e.target.value);
            setSelectedEntity("");
            setDirty(false);
          }}
          options={[
            { value: "", label: "Select Module" },
            ...modules.map((m) => ({ value: m.key, label: m.label })),
          ]}
        />

        <SelectInput
          label="Entity"
          value={selectedEntity}
          onChange={(e) => {
            setSelectedEntity(e.target.value);
            setDirty(false);
          }}
          options={[
            { value: "", label: "Select Entity" },
            ...filteredEntities.map((e) => ({
              value: e.entity_key,
              label: e.entity_label,
            })),
          ]}
          disabled={!selectedModule}
        />
      </div>

      {/* Context Banner */}
      {selectedRole && selectedModule && selectedEntity && (
        <div className="bg-gray-800/50 border border-white/10 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="text-teal-300">
              <span className="text-gray-400">Managing field permissions for </span>
              <span className="font-semibold">{roleName}</span>
              <span className="text-gray-400"> on </span>
              <span className="font-semibold">{getModuleLabel()} &gt; {getEntityLabel()}</span>
            </div>

            {isAdminRole && (
              <div className="text-amber-400 text-sm">
                Administrator role has full access to all fields
              </div>
            )}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-8 text-center">
          <p className="text-gray-400">Loading field permissions...</p>
        </div>
      )}

      {/* Empty State - No Selection */}
      {!loading && (!selectedRole || !selectedModule || !selectedEntity) && (
        <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-8 text-center">
          <Shield className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400">
            Select a Role, Module, and Entity to manage field-level permissions
          </p>
        </div>
      )}

      {/* Empty State - No Fields */}
      {!loading && selectedRole && selectedModule && selectedEntity && fields.length === 0 && (
        <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-8 text-center">
          <p className="text-gray-400">
            No fields defined for this entity.
          </p>
        </div>
      )}

      {/* Fields Table */}
      {!loading && fields.length > 0 && (
        <div className="bg-gray-900/60 border border-white/10 rounded-2xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-4 gap-4 p-4 border-b border-white/10 bg-gray-800/50">
            <div className="text-gray-300 font-semibold">Field</div>

            {/* View Header with All Checkbox */}
            <div className="flex items-center justify-center gap-2">
              <input
                type="checkbox"
                checked={isAllChecked("can_view")}
                onChange={() => toggleAllColumn("can_view")}
                disabled={isAdminRole || !canAssign}
                className="w-4 h-4 accent-teal-500"
              />
              <span className="text-gray-300 font-semibold">View</span>
            </div>

            {/* Create Header with All Checkbox */}
            <div className="flex items-center justify-center gap-2">
              <input
                type="checkbox"
                checked={isAllChecked("can_create")}
                onChange={() => toggleAllColumn("can_create")}
                disabled={isAdminRole || !canAssign}
                className="w-4 h-4 accent-teal-500"
              />
              <span className="text-gray-300 font-semibold">Create</span>
            </div>

            {/* Edit Header with All Checkbox */}
            <div className="flex items-center justify-center gap-2">
              <input
                type="checkbox"
                checked={isAllChecked("can_edit")}
                onChange={() => toggleAllColumn("can_edit")}
                disabled={isAdminRole || !canAssign}
                className="w-4 h-4 accent-teal-500"
              />
              <span className="text-gray-300 font-semibold">Edit</span>
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-white/5">
            {fields.map((field) => (
              <div
                key={field.field_id}
                className="grid grid-cols-4 gap-4 p-4 hover:bg-white/5 transition"
              >
                <div className="text-gray-200">{field.field_label}</div>

                {/* View Toggle */}
                <div className="flex justify-center">
                  <button
                    onClick={() => togglePermission(field.field_id, "can_view")}
                    disabled={isAdminRole || !canAssign}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition ${
                      field.can_view
                        ? "bg-teal-400 text-black shadow-lg shadow-teal-500/40"
                        : "border border-teal-400/40 text-teal-300"
                    } ${
                      canAssign && !isAdminRole
                        ? "cursor-pointer hover:scale-110 hover:bg-teal-600/20"
                        : "opacity-60 cursor-not-allowed"
                    }`}
                  >
                    V
                  </button>
                </div>

                {/* Create Toggle */}
                <div className="flex justify-center">
                  <button
                    onClick={() => togglePermission(field.field_id, "can_create")}
                    disabled={isAdminRole || !canAssign}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition ${
                      field.can_create
                        ? "bg-teal-400 text-black shadow-lg shadow-teal-500/40"
                        : "border border-teal-400/40 text-teal-300"
                    } ${
                      canAssign && !isAdminRole
                        ? "cursor-pointer hover:scale-110 hover:bg-teal-600/20"
                        : "opacity-60 cursor-not-allowed"
                    }`}
                  >
                    C
                  </button>
                </div>

                {/* Edit Toggle */}
                <div className="flex justify-center">
                  <button
                    onClick={() => togglePermission(field.field_id, "can_edit")}
                    disabled={isAdminRole || !canAssign}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition ${
                      field.can_edit
                        ? "bg-teal-400 text-black shadow-lg shadow-teal-500/40"
                        : "border border-teal-400/40 text-teal-300"
                    } ${
                      canAssign && !isAdminRole
                        ? "cursor-pointer hover:scale-110 hover:bg-teal-600/20"
                        : "opacity-60 cursor-not-allowed"
                    }`}
                  >
                    E
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {canAssign && !isAdminRole && fields.length > 0 && (
        <div className="flex justify-between items-center pt-6 mt-6 border-t border-white/10">
          {/* Reset Button */}
          <button
            onClick={handleReset}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-300 hover:bg-gray-800 transition border border-white/10"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Default
          </button>

          {/* Save/Cancel */}
          {dirty && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-5 py-2 rounded-lg border border-white/20 text-gray-300 hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <PrimaryButton
                label={saving ? "Saving..." : "Save Changes"}
                onClick={handleSave}
                disabled={saving}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FieldSecurity;

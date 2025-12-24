// src/modules/system/roles/RoleForm.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, Navigate, useLocation } from "react-router-dom";
import { KeyRound, Shield } from "lucide-react";

import { RoleService } from "../../../services/roleService";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import TextInput from "../../../components/ui/TextInput";
import TextArea from "../../../components/ui/TextArea";
import CheckboxInput from "../../../components/ui/CheckboxInput";

import RolePermissions from "./RolePermissions";

// 🔐 Permission Guard
import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";
import { useNavigation } from "../../../context/NavigationContext";

const RoleForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedEntity, clearSelectedEntity } = useNavigation();

  // Determine if editing based on URL path (not ID in URL)
  const isEditMode = location.pathname.endsWith("/edit");

  // Get the entity ID from context (for editing)
  const entityId = isEditMode ? selectedEntity?.id : null;

  const [activeTab, setActiveTab] = useState("details");

  const [form, setForm] = useState({
    name: "",
    description: "",
    is_active: true,
  });

  const [loading, setLoading] = useState(isEditMode);
  const [isAdminRole, setIsAdminRole] = useState(false);

  // 🔐 RBAC permissions (✅ FIXED: using colons not dots)
  const canCreate = usePermission("system.roles:create");
  const canUpdate = usePermission("system.roles:update");
  const canAssign = usePermission("system.roles:assign");

  // Set page title and icon dynamically
  usePageTitle(isEditMode ? "Edit Role" : "Create Role", <Shield className="w-6 h-6" />);

  // Load role when editing - use data from selectedEntity (context)
  useEffect(() => {
    if (!isEditMode) return;

    // If no entity in context, redirect back to list
    if (!selectedEntity) {
      navigate("/app/system/roles");
      return;
    }

    // Populate form from selectedEntity
    const data = selectedEntity;
    setForm({
      name: data.name,
      description: data.description || "",
      is_active: data.is_active,
    });

    // Detect Administrator role
    if (data.name.toLowerCase() === "administrator") {
      setIsAdminRole(true);
    }

    setLoading(false);
  }, [isEditMode, selectedEntity, navigate]);

  // 🔐 Protect whole page (must be after all hooks)
  if (!isEditMode && !canCreate) return <Navigate to="/app/unauthorized" replace />;
  if (isEditMode && !canUpdate) return <Navigate to="/app/unauthorized" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let payload = { ...form };

      // Administrator role = name & active are locked
      if (isAdminRole) {
        payload.name = "Administrator";
        payload.is_active = true;
      }

      if (isEditMode) {
        await RoleService.update(entityId, payload);
        clearSelectedEntity(); // Clear the entity from context after save
      } else {
        await RoleService.create(payload);
      }

      navigate("/app/system/roles");
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (
        detail?.includes("Invalid role ID format") ||
        err.response?.status === 401
      ) {
        sessionStorage.clear();
        navigate("/login");
      }
    }
  };

  return (
    <div className="max-w-5xl pb-20 px-1">
      {/* Tabs */}
      <div className="flex gap-6 border-b border-white/10 mb-6">
        <button
          onClick={() => setActiveTab("details")}
          className={`pb-3 px-1 text-sm font-medium transition
            ${
              activeTab === "details"
                ? "text-teal-300 border-b-2 border-teal-300"
                : "text-gray-400 hover:text-gray-200"
            }`}
        >
          Role Details
        </button>

        {isEditMode && canAssign && (
          <button
            onClick={() => setActiveTab("permissions")}
            className={`pb-3 px-1 text-sm font-medium transition flex items-center gap-2
              ${
                activeTab === "permissions"
                  ? "text-teal-300 border-b-2 border-teal-300"
                  : "text-gray-400 hover:text-gray-200"
              }`}
          >
            <KeyRound className="w-4 h-4" />
            Permissions
          </button>
        )}
      </div>

      {/* TAB CONTENT */}
      {activeTab === "details" && (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-3xl">
          {/* Name */}
          <TextInput
            label="Name"
            name="name"
            value={form.name}
            required
            disabled={isAdminRole} // 🔒 lock admin name
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          {/* Description */}
          <TextArea
            label="Description"
            name="description"
            rows={3}
            value={form.description}
            disabled={isAdminRole} // 🔒 lock admin
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
          />

          {/* Active */}
          <CheckboxInput
            label="Active"
            name="is_active"
            checked={form.is_active}
            disabled={isAdminRole} // 🔒 admin always active
            onChange={(e) =>
              setForm({ ...form, is_active: e.target.checked })
            }
          />

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/app/system/roles")}
              className="px-5 py-2 rounded-lg border border-white/20 text-gray-300 hover:bg-gray-800 transition"
            >
              Cancel
            </button>
            <PrimaryButton
              type="submit"
              label={isEditMode ? "Update Role" : "Create Role"}
            />
          </div>
        </form>
      )}

      {/* PERMISSIONS TAB */}
      {activeTab === "permissions" && isEditMode && canAssign && (
        <div className="mt-4">
          <RolePermissions roleId={entityId} />
        </div>
      )}
    </div>
  );
};

export default RoleForm;

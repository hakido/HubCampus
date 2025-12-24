// src/modules/system/departments/DepartmentForm.jsx
import { useEffect, useState } from "react";
import { useNavigate, Navigate, useLocation } from "react-router-dom";
import { Building2 } from "lucide-react";

import { DepartmentService } from "../../../services/departmentService";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import TextInput from "../../../components/ui/TextInput";
import TextArea from "../../../components/ui/TextArea";
import CheckboxInput from "../../../components/ui/CheckboxInput";

import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";
import { useNavigation } from "../../../context/NavigationContext";

const DepartmentForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedEntity, clearSelectedEntity } = useNavigation();

  // Determine if editing based on URL path (not ID in URL)
  const isEditMode = location.pathname.endsWith("/edit");

  // Get the entity ID from context (for editing)
  const entityId = isEditMode ? selectedEntity?.id : null;

  const [form, setForm] = useState({
    name: "",
    description: "",
    is_active: true,
  });

  const [loading, setLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  // 🔐 RBAC
  const canCreate = usePermission("system.departments:create");
  const canUpdate = usePermission("system.departments:update");

  // Set page title and icon dynamically
  usePageTitle(isEditMode ? "Edit Department" : "Create Department", <Building2 className="w-6 h-6" />);

  // Load department when editing - use data from selectedEntity (context)
  useEffect(() => {
    if (!isEditMode) return;

    // If no entity in context, redirect back to list
    if (!selectedEntity) {
      navigate("/app/system/departments");
      return;
    }

    // Populate form from selectedEntity
    const data = selectedEntity;
    setForm({
      name: data.name,
      description: data.description || "",
      is_active: data.is_active,
    });
    setLoading(false);
  }, [isEditMode, selectedEntity, navigate]);

  // 🔐 Protect whole page (must be after all hooks)
  if (!isEditMode && !canCreate) return <Navigate to="/app/unauthorized" replace />;
  if (isEditMode && !canUpdate) return <Navigate to="/app/unauthorized" replace />;

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Department name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        is_active: form.is_active,
      };

      if (isEditMode) {
        await DepartmentService.update(entityId, payload);
        clearSelectedEntity(); // Clear the entity from context after save
      } else {
        await DepartmentService.create(payload);
      }

      navigate("/app/system/departments");
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (detail) {
        alert(detail);
      } else {
        alert("Failed to save department");
      }
    }
  };

  if (loading) {
    return <div className="text-gray-400">Loading...</div>;
  }

  return (
    <div className="max-w-3xl pb-20 px-1">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name */}
        <div>
          <TextInput
            label="Department Name"
            name="name"
            value={form.name}
            required
            placeholder="e.g., Engineering"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          {errors.name && (
            <p className="text-rose-400 text-sm mt-1">{errors.name}</p>
          )}
        </div>

        {/* Description */}
        <TextArea
          label="Description"
          name="description"
          value={form.description}
          rows={3}
          placeholder="Optional description..."
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        {/* Active Status */}
        <CheckboxInput
          label="Active"
          name="is_active"
          checked={form.is_active}
          onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
        />

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate("/app/system/departments")}
            className="px-5 py-2 rounded-lg border border-white/20 text-gray-300 hover:bg-gray-800 transition"
          >
            Cancel
          </button>
          <PrimaryButton
            type="submit"
            label={isEditMode ? "Update Department" : "Create Department"}
          />
        </div>
      </form>
    </div>
  );
};

export default DepartmentForm;

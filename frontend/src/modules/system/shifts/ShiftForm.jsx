// src/modules/system/shifts/ShiftForm.jsx
import { useEffect, useState } from "react";
import { useNavigate, Navigate, useLocation } from "react-router-dom";
import { Clock } from "lucide-react";

import { ShiftService } from "../../../services/shiftService";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import TextInput from "../../../components/ui/TextInput";
import CheckboxInput from "../../../components/ui/CheckboxInput";

import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";
import { useNavigation } from "../../../context/NavigationContext";

const ShiftForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedEntity, clearSelectedEntity } = useNavigation();

  // Determine if editing based on URL path (not ID in URL)
  const isEditMode = location.pathname.endsWith("/edit");

  // Get the entity ID from context (for editing)
  const entityId = isEditMode ? selectedEntity?.id : null;

  const [form, setForm] = useState({
    name: "",
    start_time: "",
    end_time: "",
    is_active: true,
  });

  const [loading, setLoading] = useState(isEditMode);
  const [errors, setErrors] = useState({});

  // 🔐 RBAC
  const canCreate = usePermission("system.shifts:create");
  const canUpdate = usePermission("system.shifts:update");

  // Set page title and icon dynamically
  usePageTitle(isEditMode ? "Edit Shift" : "Create Shift", <Clock className="w-6 h-6" />);

  // Format time from API (HH:MM:SS) to input (HH:MM)
  const formatTimeForInput = (timeStr) => {
    if (!timeStr) return "";
    const parts = timeStr.split(":");
    return `${parts[0]}:${parts[1]}`;
  };

  // Load shift when editing - use data from selectedEntity (context)
  useEffect(() => {
    if (!isEditMode) return;

    // If no entity in context, redirect back to list
    if (!selectedEntity) {
      navigate("/app/system/shifts");
      return;
    }

    // Populate form from selectedEntity
    const data = selectedEntity;
    setForm({
      name: data.name,
      start_time: formatTimeForInput(data.start_time),
      end_time: formatTimeForInput(data.end_time),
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
      newErrors.name = "Shift name is required";
    }

    if (!form.start_time) {
      newErrors.start_time = "Start time is required";
    }

    if (!form.end_time) {
      newErrors.end_time = "End time is required";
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
        start_time: form.start_time,
        end_time: form.end_time,
        is_active: form.is_active,
      };

      if (isEditMode) {
        await ShiftService.update(entityId, payload);
        clearSelectedEntity(); // Clear the entity from context after save
      } else {
        await ShiftService.create(payload);
      }

      navigate("/app/system/shifts");
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (detail) {
        alert(detail);
      } else {
        alert("Failed to save shift");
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
            label="Shift Name"
            name="name"
            value={form.name}
            required
            placeholder="e.g., Morning Shift"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          {errors.name && (
            <p className="text-rose-400 text-sm mt-1">{errors.name}</p>
          )}
        </div>

        {/* Time Fields - 2 column */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Start Time *
            </label>
            <input
              type="time"
              name="start_time"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:outline-none focus:border-teal-400"
            />
            {errors.start_time && (
              <p className="text-rose-400 text-sm mt-1">{errors.start_time}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              End Time *
            </label>
            <input
              type="time"
              name="end_time"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:outline-none focus:border-teal-400"
            />
            {errors.end_time && (
              <p className="text-rose-400 text-sm mt-1">{errors.end_time}</p>
            )}
          </div>
        </div>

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
            onClick={() => navigate("/app/system/shifts")}
            className="px-5 py-2 rounded-lg border border-white/20 text-gray-300 hover:bg-gray-800 transition"
          >
            Cancel
          </button>
          <PrimaryButton
            type="submit"
            label={isEditMode ? "Update Shift" : "Create Shift"}
          />
        </div>
      </form>
    </div>
  );
};

export default ShiftForm;

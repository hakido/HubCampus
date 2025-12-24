// src/modules/system/users/UserForm.jsx
import { useEffect, useState } from "react";
import { useNavigate, Navigate, useLocation } from "react-router-dom";
import { Users, Eye, EyeOff, Paperclip } from "lucide-react";

import { UserService } from "../../../services/userService";
import { RoleService } from "../../../services/roleService";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import TextInput from "../../../components/ui/TextInput";
import CheckboxInput from "../../../components/ui/CheckboxInput";
import SelectLookup from "../../../components/ui/SelectLookup";
import AttachmentsTab from "../../../components/common/AttachmentsTab";

import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";
import { useNavigation } from "../../../context/NavigationContext";

const UserForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedEntity, clearSelectedEntity } = useNavigation();

  // Determine if editing based on URL path (not ID in URL)
  const isEditMode = location.pathname.endsWith("/edit");

  // Get the entity ID from context (for editing) - selectedEntity contains full user object
  const entityId = isEditMode ? selectedEntity?.id : null;

  const [form, setForm] = useState({
    user_id: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    is_active: true,
    role_ids: [],
  });

  const [loading, setLoading] = useState(isEditMode);
  const [roles, setRoles] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("details");

  // 🔐 RBAC
  const canCreate = usePermission("system.users:create");
  const canUpdate = usePermission("system.users:update");

  // Set page title and icon dynamically
  usePageTitle(isEditMode ? "Edit User" : "Create User", <Users className="w-6 h-6" />);

  // Load roles for dropdown
  useEffect(() => {
    RoleService.list()
      .then((res) => {
        // Only show active roles
        setRoles(res.data.filter((r) => r.is_active));
      })
      .catch((err) => {
        console.error("Failed to load roles:", err);
      });
  }, []);

  // Load user when editing - use data from selectedEntity (context)
  useEffect(() => {
    if (!isEditMode) return;

    // If no entity in context, redirect back to list
    if (!selectedEntity) {
      navigate("/app/system/users");
      return;
    }

    // Populate form from selectedEntity
    const data = selectedEntity;
    setForm({
      user_id: data.user_id,
      first_name: data.first_name,
      last_name: data.last_name || "",
      email: data.email || "",
      password: "", // Don't pre-fill password
      is_active: data.is_active,
      role_ids: data.roles?.map((r) => r.id) || [],
    });
    setLoading(false);
  }, [isEditMode, selectedEntity, navigate]);

  // 🔐 Protect whole page (must be after all hooks)
  if (!isEditMode && !canCreate) return <Navigate to="/app/unauthorized" replace />;
  if (isEditMode && !canUpdate) return <Navigate to="/app/unauthorized" replace />;

  const validate = () => {
    const newErrors = {};

    if (!form.user_id.trim()) {
      newErrors.user_id = "User ID is required";
    } else if (form.user_id.trim().length < 3) {
      newErrors.user_id = "User ID must be at least 3 characters";
    }

    if (!form.first_name.trim()) {
      newErrors.first_name = "First name is required";
    }

    // Password required only for new users
    if (!isEditMode && !form.password) {
      newErrors.password = "Password is required";
    } else if (form.password && form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    // Email validation (optional but must be valid if provided)
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      const payload = {
        user_id: form.user_id.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim() || null,
        email: form.email.trim() || null,
        is_active: form.is_active,
        role_ids: form.role_ids,
      };

      // Only include password if provided
      if (form.password) {
        payload.password = form.password;
      }

      if (isEditMode) {
        await UserService.update(entityId, payload);
        clearSelectedEntity(); // Clear the entity from context after save
      } else {
        await UserService.create(payload);
      }

      navigate("/app/system/users");
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (detail) {
        alert(detail);
      } else {
        alert("Failed to save user");
      }
    }
  };

  if (loading) {
    return <div className="text-gray-400">Loading...</div>;
  }

  // Tab definitions - Attachments tab only shows when editing
  const tabs = [
    { key: "details", label: "Details", icon: Users },
    ...(isEditMode ? [{ key: "attachments", label: "Attachments", icon: Paperclip }] : []),
  ];

  return (
    <div className="max-w-3xl pb-20 px-1">
      {/* Tabs - only show when editing */}
      {isEditMode && (
        <div className="flex gap-1 mb-6 border-b border-white/10">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                  activeTab === tab.key
                    ? "text-teal-400 border-teal-400"
                    : "text-gray-400 border-transparent hover:text-white hover:border-white/30"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Details Tab */}
      {activeTab === "details" && (
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* User ID */}
        <div>
          <TextInput
            label="User ID (Login)"
            name="user_id"
            value={form.user_id}
            required
            placeholder="e.g., john.doe"
            onChange={(e) => setForm({ ...form, user_id: e.target.value })}
          />
          {errors.user_id && (
            <p className="text-rose-400 text-sm mt-1">{errors.user_id}</p>
          )}
        </div>

        {/* Name Fields - 2 column */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <TextInput
              label="First Name"
              name="first_name"
              value={form.first_name}
              required
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            />
            {errors.first_name && (
              <p className="text-rose-400 text-sm mt-1">{errors.first_name}</p>
            )}
          </div>

          <TextInput
            label="Last Name"
            name="last_name"
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
          />
        </div>

        {/* Email */}
        <div>
          <TextInput
            label="Email"
            name="email"
            type="email"
            value={form.email}
            placeholder="optional"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {errors.email && (
            <p className="text-rose-400 text-sm mt-1">{errors.email}</p>
          )}
        </div>

        {/* Password with toggle */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Password {isEditMode ? "(leave blank to keep current)" : "*"}
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={isEditMode ? "••••••••" : "Enter password"}
              className="w-full px-4 py-2 pr-12 rounded-lg bg-gray-800 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-teal-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-rose-400 text-sm mt-1">{errors.password}</p>
          )}
        </div>

        {/* Roles Selection */}
        <SelectLookup
          label="Assign Roles"
          options={roles.map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description,
          }))}
          value={form.role_ids}
          onChange={(newRoleIds) => setForm({ ...form, role_ids: newRoleIds })}
          multiple={true}
          placeholder="Select roles..."
          searchPlaceholder="Search roles..."
          emptyText="No roles available"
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
            onClick={() => navigate("/app/system/users")}
            className="px-5 py-2 rounded-lg border border-white/20 text-gray-300 hover:bg-gray-800 transition"
          >
            Cancel
          </button>
          <PrimaryButton
            type="submit"
            label={isEditMode ? "Update User" : "Create User"}
          />
        </div>
      </form>
      )}

      {/* Attachments Tab - only when editing */}
      {activeTab === "attachments" && isEditMode && (
        <AttachmentsTab
          entityType="users"
          entityId={entityId}
          canEdit={canUpdate}
        />
      )}
    </div>
  );
};

export default UserForm;

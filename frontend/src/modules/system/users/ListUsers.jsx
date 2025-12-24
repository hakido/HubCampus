// src/modules/system/users/ListUsers.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Pencil, Trash2, Plus, Filter } from "lucide-react";

import { UserService } from "../../../services/userService";
import DataTable from "../../../components/ui/DataTable";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";
import { useNavigation } from "../../../context/NavigationContext";

const ListUsers = () => {
  const navigate = useNavigate();
  const { openEditForm } = useNavigation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("active");

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Confirm dialog
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);

  // 🔐 RBAC
  const canRead = usePermission("system.users:read");
  const canCreate = usePermission("system.users:create");
  const canUpdate = usePermission("system.users:update");
  const canDelete = usePermission("system.users:delete");

  // Set page title and icon
  usePageTitle("Users", <Users className="w-6 h-6" />);

  const load = async () => {
    try {
      setLoading(true);
      const res = await UserService.list(statusFilter);
      setUsers(res.data);
    } catch (err) {
      console.error("Failed to load users:", err);
      if (err.response?.status === 401) {
        sessionStorage.clear();
        navigate("/auth/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  // 🚫 RBAC BLOCK
  if (!canRead) {
    return (
      <div className="text-center mt-20 text-gray-400">
        You do not have permission to view users.
      </div>
    );
  }

  const paginated = users.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(users.length / pageSize) || 1;

  const onCreate = () => {
    if (!canCreate) return;
    navigate("/app/system/users/new");
  };

  const onEdit = (row) => {
    if (!canUpdate) return;
    // Find the full user object and pass to edit form via context
    const user = users.find((u) => u.id === row.id);
    openEditForm(user, "/app/system/users/edit");
  };

  const onDeactivate = (row) => {
    if (!canDelete) return;
    setPendingUser(row);
    setShowDeactivateConfirm(true);
  };

  const confirmDeactivate = async () => {
    if (!pendingUser) return;

    try {
      await UserService.deactivate(pendingUser.id);
      setShowDeactivateConfirm(false);
      setPendingUser(null);
      load();
    } catch (err) {
      alert("Failed to deactivate user");
    }
  };

  // DataTable columns
  const columns = [
    { key: "user_id", label: "User ID" },
    { key: "full_name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "roles_display", label: "Roles" },
    { key: "is_active", label: "Status" },
  ];

  // Render status badge
  const renderStatus = (user) => {
    if (user.is_active) {
      return <span className="text-teal-400 font-medium">Active</span>;
    }
    return <span className="text-rose-400 font-medium">Inactive</span>;
  };

  // Render roles badges
  const renderRoles = (user) => {
    if (!user.roles || user.roles.length === 0) {
      return <span className="text-gray-500">No roles</span>;
    }
    return (
      <div className="flex flex-wrap gap-1">
        {user.roles.map((role) => (
          <span
            key={role.id}
            className="px-2 py-0.5 text-xs rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30"
          >
            {role.name}
          </span>
        ))}
      </div>
    );
  };

  // Actions per row
  const renderActions = (row) => {
    // Find the original user object
    const originalUser = users.find((u) => u.id === row.id);

    return (
      <div className="flex gap-2 justify-end">
        {/* EDIT */}
        {canUpdate && (
          <button
            onClick={() => onEdit(row)}
            className="p-2 rounded-lg hover:bg-teal-500/20 text-teal-400 transition"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}

        {/* DEACTIVATE - only show for active users */}
        {canDelete && originalUser?.is_active && (
          <button
            onClick={() => onDeactivate(originalUser)}
            className="p-2 rounded-lg hover:bg-rose-500/20 text-rose-400 transition"
            title="Deactivate"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  };

  // Map data for DataTable
  const tableData = paginated.map((user) => ({
    id: user.id,
    user_id: <span className="font-mono text-teal-300">{user.user_id}</span>,
    full_name: `${user.first_name} ${user.last_name || ""}`.trim(),
    email: user.email || <span className="text-gray-500">—</span>,
    roles_display: renderRoles(user),
    is_active: renderStatus(user),
  }));

  return (
    <div className="max-w-6xl pb-20">
      {/* TOP BAR */}
      <div className="flex items-center justify-between mb-6">
        {/* Status Filter */}
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:outline-none focus:border-teal-400"
          >
            <option value="all">All Users</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* CREATE BUTTON */}
        {canCreate && (
          <button
            onClick={onCreate}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 px-5 py-2 rounded-xl text-white shadow-lg transition"
          >
            <Plus className="w-4 h-4" /> New User
          </button>
        )}
      </div>

      {/* TABLE */}
      {loading ? (
        <div className="text-gray-400">Loading...</div>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={tableData}
            actions={renderActions}
            emptyText="No users found"
          />

          {/* Pagination */}
          {users.length > pageSize && (
            <div className="flex justify-end gap-4 mt-5 items-center">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded-lg bg-gray-800/40 border border-white/10 text-white disabled:opacity-40"
              >
                Prev
              </button>
              <span className="text-gray-300">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded-lg bg-gray-800/40 border border-white/10 text-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* DEACTIVATE CONFIRMATION DIALOG */}
      <ConfirmDialog
        open={showDeactivateConfirm}
        title="⚠️ Deactivate User"
        message={`Are you sure you want to deactivate "${pendingUser?.user_id}"? They will no longer be able to log in.`}
        onConfirm={confirmDeactivate}
        onCancel={() => {
          setShowDeactivateConfirm(false);
          setPendingUser(null);
        }}
      />
    </div>
  );
};

export default ListUsers;

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RoleService } from "../../../services/roleService";
import { Shield, Pencil, Trash2, Plus } from "lucide-react";
import DataTable from "../../../components/ui/DataTable";

// 🔐 Inline Permission Guard
import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";
import { useNavigation } from "../../../context/NavigationContext";

const ListRoles = () => {
  const navigate = useNavigate();
  const { openEditForm } = useNavigation();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // 🔐 SECURITY — permission checks (✅ FIXED: using colons not dots)
  const canRead = usePermission("system.roles:read");
  const canCreate = usePermission("system.roles:create");
  const canUpdate = usePermission("system.roles:update");
  const canDelete = usePermission("system.roles:delete");

  // Set page title and icon
  usePageTitle("Roles", <Shield className="w-6 h-6" />);

  const load = async () => {
    try {
      setLoading(true);
      const res = await RoleService.list();
      setRoles(res.data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (
        detail?.includes("Invalid role ID format") ||
        err.response?.status === 401
      ) {
        sessionStorage.clear();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // 🚫 RBAC BLOCK
  if (!canRead) {
    return (
      <div className="text-center mt-20 text-gray-400">
        You do not have permission to view roles.
      </div>
    );
  }

  const paginated = roles.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(roles.length / pageSize) || 1;

  const onCreate = () => {
    if (!canCreate) return;
    navigate("/app/system/roles/new");
  };

  const onEdit = (row) => {
    if (!canUpdate) return;
    // Find the full role object and pass to edit form via context
    const role = roles.find((r) => r.id === row.id);
    openEditForm(role, "/app/system/roles/edit");
  };

  const onDelete = async (row) => {
    if (!canDelete) return;

    if (row.name.toLowerCase() === "administrator") {
      alert("Administrator role cannot be deleted.");
      return;
    }

    if (!confirm(`Delete role "${row.name}"?`)) return;

    await RoleService.remove(row.id);
    load();
  };

  // DataTable columns - uses 'key' and 'label'
  const columns = [
    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
    { key: "is_active", label: "Status" },
  ];

  // Custom render for status
  const renderStatus = (role) => {
    if (role.is_active) {
      return <span className="text-teal-400 font-medium">Active</span>;
    }
    return <span className="text-rose-400 font-medium">Inactive</span>;
  };

  // Actions per row
  const renderActions = (row) => (
    <div className="flex gap-2 justify-end">
      {/* EDIT — permission controlled */}
      {canUpdate && (
        <button
          onClick={() => onEdit(row)}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
          title="Edit"
        >
          <Pencil className="w-4 h-4 text-teal-300" />
        </button>
      )}

      {/* DELETE — permission controlled */}
      {canDelete && row.name.toLowerCase() !== "administrator" && (
        <button
          onClick={() => onDelete(row)}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
          title="Delete"
        >
          <Trash2 className="w-4 h-4 text-rose-400" />
        </button>
      )}

      {/* Icon shown but disabled for Administrator */}
      {canDelete && row.name.toLowerCase() === "administrator" && (
        <span className="p-2 rounded-lg bg-white/5 opacity-40 cursor-not-allowed">
          <Trash2 className="w-4 h-4 text-rose-400" />
        </span>
      )}
    </div>
  );

  return (
    <div className="max-w-6xl">

      {/* Header */}
      <div className="flex items-center justify-end mb-8">
        {/* CREATE BUTTON — permission controlled */}
        {canCreate && (
          <button
            onClick={onCreate}
            className="flex items-center gap-2 bg-gradient-to-r
                      from-teal-500 to-blue-600
                      hover:from-teal-400 hover:to-blue-500
                      px-5 py-2 rounded-xl shadow transition text-white"
          >
            <Plus className="w-4 h-4" /> New Role
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <p className="text-gray-400">Loading roles…</p>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={paginated.map((role) => ({
              ...role,
              is_active: renderStatus(role),
            }))}
            actions={renderActions}
            emptyText="No roles found"
          />

          {/* Pagination */}
          <div className="flex justify-end gap-3 mt-5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="
                px-3 py-1 rounded-lg
                bg-gray-800/40
                border border-white/10
                text-white
                disabled:opacity-40
                hover:bg-gray-700/50
              "
            >
              Prev
            </button>

            <span className="text-gray-300">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="
                px-3 py-1 rounded-lg
                bg-gray-800/40
                border border-white/10
                text-white
                disabled:opacity-40
                hover:bg-gray-700/50
              "
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ListRoles;

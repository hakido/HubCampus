// src/modules/system/departments/ListDepartments.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Pencil, Trash2, Plus, Filter } from "lucide-react";

import { DepartmentService } from "../../../services/departmentService";
import DataTable from "../../../components/ui/DataTable";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";
import { useNavigation } from "../../../context/NavigationContext";

const ListDepartments = () => {
  const navigate = useNavigate();
  const { openEditForm } = useNavigation();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("active");

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Confirm dialog
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pendingDept, setPendingDept] = useState(null);

  // 🔐 RBAC
  const canRead = usePermission("system.departments:read");
  const canCreate = usePermission("system.departments:create");
  const canUpdate = usePermission("system.departments:update");
  const canDelete = usePermission("system.departments:delete");

  // Set page title and icon
  usePageTitle("Departments", <Building2 className="w-6 h-6" />);

  const load = async () => {
    try {
      setLoading(true);
      const res = await DepartmentService.list(statusFilter);
      setDepartments(res.data);
    } catch (err) {
      console.error("Failed to load departments:", err);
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
        You do not have permission to view departments.
      </div>
    );
  }

  const paginated = departments.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(departments.length / pageSize) || 1;

  const onCreate = () => {
    if (!canCreate) return;
    navigate("/app/system/departments/new");
  };

  const onEdit = (row) => {
    if (!canUpdate) return;
    const dept = departments.find((d) => d.id === row.id);
    openEditForm(dept, "/app/system/departments/edit");
  };

  const onDelete = (row) => {
    if (!canDelete) return;
    setPendingDept(row);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!pendingDept) return;

    try {
      await DepartmentService.remove(pendingDept.id);
      setShowDeleteConfirm(false);
      setPendingDept(null);
      load();
    } catch (err) {
      alert("Failed to delete department");
    }
  };

  // DataTable columns
  const columns = [
    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
    { key: "is_active", label: "Status" },
  ];

  // Render status badge
  const renderStatus = (dept) => {
    if (dept.is_active) {
      return <span className="text-teal-400 font-medium">Active</span>;
    }
    return <span className="text-rose-400 font-medium">Inactive</span>;
  };

  // Actions per row
  const renderActions = (row) => {
    const originalDept = departments.find((d) => d.id === row.id);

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

        {/* DELETE */}
        {canDelete && (
          <button
            onClick={() => onDelete(originalDept)}
            className="p-2 rounded-lg hover:bg-rose-500/20 text-rose-400 transition"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  };

  // Map data for DataTable
  const tableData = paginated.map((dept) => ({
    id: dept.id,
    name: dept.name,
    description: dept.description || <span className="text-gray-500">—</span>,
    is_active: renderStatus(dept),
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
            <option value="all">All Departments</option>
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
            <Plus className="w-4 h-4" /> New Department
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
            emptyText="No departments found"
          />

          {/* Pagination */}
          {departments.length > pageSize && (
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

      {/* DELETE CONFIRMATION DIALOG */}
      <ConfirmDialog
        open={showDeleteConfirm}
        title="⚠️ Delete Department"
        message={`Are you sure you want to delete "${pendingDept?.name}"? This action cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setPendingDept(null);
        }}
      />
    </div>
  );
};

export default ListDepartments;

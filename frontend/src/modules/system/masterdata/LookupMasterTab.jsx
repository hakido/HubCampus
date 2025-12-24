// src/modules/system/masterdata/LookupMasterTab.jsx
import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Filter } from "lucide-react";

import { LookupMasterService } from "../../../services/masterdataService";
import DataTable from "../../../components/ui/DataTable";
import TextInput from "../../../components/ui/TextInput";
import TextArea from "../../../components/ui/TextArea";
import CheckboxInput from "../../../components/ui/CheckboxInput";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import usePermission from "../../../components/security/usePermission";

export default function LookupMasterTab() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState([]);

  // Confirm dialogs
  const [showEditConfirm, setShowEditConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  // Form state
  const [form, setForm] = useState({
    category: "",
    code: "",
    label: "",
    description: "",
    sort_order: 0,
    is_active: true,
  });

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // 🔐 RBAC
  const canCreate = usePermission("system.systemSettings:create");
  const canUpdate = usePermission("system.systemSettings:update");
  const canDelete = usePermission("system.systemSettings:delete");

  const load = async () => {
    try {
      setLoading(true);
      const [dataRes, catsRes] = await Promise.all([
        LookupMasterService.list(categoryFilter || null),
        LookupMasterService.getCategories(),
      ]);
      setRows(dataRes.data);
      setCategories(catsRes.data);
    } catch (err) {
      console.error("Failed to load lookup data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [categoryFilter]);

  const resetForm = () => {
    setForm({
      category: "",
      code: "",
      label: "",
      description: "",
      sort_order: 0,
      is_active: true,
    });
    setEditingId(null);
  };

  const handleCreate = () => {
    if (!canCreate) return;
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (row) => {
    if (!canUpdate) return;
    setPendingAction({ type: 'edit', row });
    setShowEditConfirm(true);
  };

  const confirmEdit = () => {
    const row = pendingAction?.row;
    if (!row) return;

    setForm({
      category: row.category,
      code: row.code,
      label: row.label,
      description: row.description || "",
      sort_order: row.sort_order,
      is_active: row.is_active,
    });
    setEditingId(row.id);
    setShowEditConfirm(false);
    setPendingAction(null);
    setShowModal(true);
  };

  const handleDelete = (row) => {
    if (!canDelete) return;
    setPendingAction({ type: 'delete', row });
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    const row = pendingAction?.row;
    if (!row) return;

    try {
      await LookupMasterService.remove(row.id);
      setShowDeleteConfirm(false);
      setPendingAction(null);
      load();
    } catch (err) {
      alert("Failed to delete entry");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await LookupMasterService.update(editingId, form);
      } else {
        await LookupMasterService.create(form);
      }
      setShowModal(false);
      resetForm();
      load();
    } catch (err) {
      const message = err.response?.data?.detail || "Failed to save entry";
      alert(message);
    }
  };

  // Pagination
  const paginated = rows.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(rows.length / pageSize) || 1;

  // DataTable columns
  const columns = [
    { key: "category", label: "Category" },
    { key: "code", label: "Code" },
    { key: "label", label: "Label" },
    { key: "sort_order", label: "Order" },
    { key: "is_active", label: "Status" },
  ];

  // Map data for DataTable
  const tableData = paginated.map((row) => ({
    category: row.category,
    code: row.code,
    label: row.label,
    sort_order: row.sort_order,
    is_active: row.is_active ? (
      <span className="text-teal-400 font-medium">Active</span>
    ) : (
      <span className="text-rose-400 font-medium">Inactive</span>
    ),
  }));

  // Actions renderer
  const renderActions = (row) => {
    // Find the original row data
    const originalRow = paginated[tableData.indexOf(row)];

    return (
      <div className="flex gap-2 justify-end">
        {canUpdate && (
          <button
            onClick={() => handleEdit(originalRow)}
            className="p-2 rounded-lg hover:bg-teal-500/20 text-teal-400 transition"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}
        {canDelete && (
          <button
            onClick={() => handleDelete(originalRow)}
            className="p-2 rounded-lg hover:bg-rose-500/20 text-rose-400 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* TOP BAR */}
      <div className="flex items-center justify-between mb-6">
        {/* Category Filter */}
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:outline-none focus:border-teal-400"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* CREATE BUTTON */}
        {canCreate && (
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 px-5 py-2 rounded-xl text-white shadow-lg transition"
          >
            <Plus className="w-4 h-4" /> New Entry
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
            emptyText="No lookup entries found"
          />

          {/* Pagination */}
          {rows.length > pageSize && (
            <div className="flex justify-end gap-4 mt-5 items-center">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded-lg bg-gray-800/40 border border-white/10 text-white disabled:opacity-40"
              >
                Prev
              </button>

              <span className="text-gray-300">
                Page {page} / {totalPages}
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

      {/* CREATE/EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[85vh] overflow-y-auto">
            <h3 className="text-xl font-semibold mb-6 text-white">
              {editingId ? "Edit Lookup Entry" : "New Lookup Entry"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <TextInput
                label="Category"
                name="category"
                value={form.category}
                required
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />

              <TextInput
                label="Code"
                name="code"
                value={form.code}
                required
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />

              <TextInput
                label="Label"
                name="label"
                value={form.label}
                required
                onChange={(e) => setForm({ ...form, label: e.target.value })}
              />

              <TextArea
                label="Description"
                name="description"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-4">
                <TextInput
                  label="Sort Order"
                  name="sort_order"
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                />

                <div className="flex items-end pb-2">
                  <CheckboxInput
                    label="Active"
                    name="is_active"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-5 py-2 rounded-lg border border-white/20 text-gray-300 hover:bg-gray-800 transition"
                >
                  Cancel
                </button>
                <PrimaryButton
                  type="submit"
                  label={editingId ? "Update" : "Create"}
                />
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CONFIRMATION DIALOG */}
      <ConfirmDialog
        open={showEditConfirm}
        title="⚠️ Edit Master Data"
        message="Editing master data entries may affect existing records and cause system instability. Are you sure you want to proceed?"
        onConfirm={confirmEdit}
        onCancel={() => {
          setShowEditConfirm(false);
          setPendingAction(null);
        }}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      <ConfirmDialog
        open={showDeleteConfirm}
        title="⚠️ Delete Master Data"
        message={`Deleting "${pendingAction?.row?.label}" may break references in other parts of the system and cause data integrity issues. This action cannot be undone. Are you sure?`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setPendingAction(null);
        }}
      />
    </div>
  );
}

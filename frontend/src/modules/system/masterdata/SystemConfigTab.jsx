// src/modules/system/masterdata/SystemConfigTab.jsx
import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";

import { SystemConfigService } from "../../../services/masterdataService";
import DataTable from "../../../components/ui/DataTable";
import TextInput from "../../../components/ui/TextInput";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import usePermission from "../../../components/security/usePermission";

export default function SystemConfigTab() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Confirm dialogs
  const [showEditConfirm, setShowEditConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  // Form state
  const [form, setForm] = useState({
    config_key: "",
    value: "",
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
      const res = await SystemConfigService.list();
      setRows(res.data);
    } catch (err) {
      console.error("Failed to load system config:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm({
      config_key: "",
      value: "",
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
      config_key: row.config_key,
      value: row.value,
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
      await SystemConfigService.remove(row.id);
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
        await SystemConfigService.update(editingId, form);
      } else {
        await SystemConfigService.create(form);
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
    { key: "config_key", label: "Config Key" },
    { key: "value", label: "Value" },
    { key: "updated_at", label: "Last Updated" },
  ];

  // Map data for DataTable
  const tableData = paginated.map((row) => ({
    config_key: (
      <span className="font-mono text-teal-300">{row.config_key}</span>
    ),
    value: row.value,
    updated_at: new Date(row.updated_at).toLocaleString(),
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
      <div className="flex items-center justify-end mb-6">
        {/* CREATE BUTTON */}
        {canCreate && (
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 px-5 py-2 rounded-xl text-white shadow-lg transition"
          >
            <Plus className="w-4 h-4" /> New Config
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
            emptyText="No system config entries found"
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
              {editingId ? "Edit Config Entry" : "New Config Entry"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <TextInput
                label="Config Key"
                name="config_key"
                value={form.config_key}
                required
                placeholder="e.g., PO_COUNTER_2025"
                disabled={!!editingId}
                onChange={(e) => setForm({ ...form, config_key: e.target.value })}
              />

              <TextInput
                label="Value"
                name="value"
                value={form.value}
                required
                placeholder="e.g., 1"
                onChange={(e) => setForm({ ...form, value: e.target.value })}
              />

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 text-sm text-blue-300">
                <strong>Note:</strong> Config keys are used for counters and system settings.
                Examples: PO_COUNTER_2025, DP_COUNTER_2025, WO_COUNTER_2025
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
        title="⚠️ Edit System Config"
        message="Editing system configuration may affect auto-numbering and other critical system functions. Changing counter values may cause duplicate numbers or system instability. Are you sure you want to proceed?"
        onConfirm={confirmEdit}
        onCancel={() => {
          setShowEditConfirm(false);
          setPendingAction(null);
        }}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      <ConfirmDialog
        open={showDeleteConfirm}
        title="⚠️ Delete System Config"
        message={`Deleting "${pendingAction?.row?.config_key}" may break auto-numbering and other system features that depend on this configuration. This action cannot be undone. Are you sure?`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setPendingAction(null);
        }}
      />
    </div>
  );
}

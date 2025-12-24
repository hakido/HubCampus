// src/modules/system/permissions/ListPermissions.jsx
import React, { useEffect, useState, useMemo } from "react";
import { RefreshCw, ClipboardList } from "lucide-react";
import { PermissionService } from "../../../services/permissionService";
import DataTable from "../../../components/ui/DataTable";

// ✅ Correct RBAC hook import
import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";

// ------------------------------------------------------------
// 🔤 Humanization Helpers
// ------------------------------------------------------------
const capitalize = (str = "") =>
  str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, " ");

function humanizePermission(name) {
  try {
    const [left, action] = name.split(":");
    const parts = left.split(".");

    const module = capitalize(parts[0] || "");
    const entity = capitalize(parts[1] || "");
    const subentity = capitalize(parts[2] || "");
    const act = capitalize(action);

    if (subentity) return `${act} ${subentity} (${module} → ${entity})`;
    return `${act} ${entity} (${module})`;
  } catch {
    return name;
  }
}

// ------------------------------------------------------------
// 🔒 SAFE GROUPING (with fallback for root-level perms)
// ------------------------------------------------------------
function groupPermissions(list) {
  const groups = {};

  list.forEach((perm) => {
    const [left] = perm.name.split(":");
    const parts = left.split(".");

    const module = parts[0] || "other";
    const entity = parts[1] || "_root";

    if (!groups[module]) groups[module] = {};
    if (!groups[module][entity]) groups[module][entity] = [];

    groups[module][entity].push(perm);
  });

  return groups;
}

// ------------------------------------------------------------
// COMPONENT
// ------------------------------------------------------------
export default function ListPermissions() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // 🟩 RBAC
  const canRead = usePermission("system.permissions:read");
  const canGenerate = usePermission("system.permissions:create");

  // Set page title and icon
  usePageTitle("All Permissions", <ClipboardList className="w-6 h-6" />);

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const load = () =>
    PermissionService.list()
      .then((res) => setRows(res.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const grouped = useMemo(() => groupPermissions(rows), [rows]);

  const allPermissions = useMemo(() => {
    return Object.values(grouped)
      .flatMap((entities) => Object.values(entities))
      .flat();
  }, [grouped]);

  // Sort for better UX
  const sortedPermissions = useMemo(
    () => [...allPermissions].sort((a, b) => a.name.localeCompare(b.name)),
    [allPermissions]
  );

  const totalPages = Math.ceil(sortedPermissions.length / pageSize) || 1;

  const paginated = sortedPermissions.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await PermissionService.generate();
      load();
    } catch (err) {
      console.error("Permission generation failed", err);
    }
    setGenerating(false);
    setShowModal(false);
  };

  // 🚫 RBAC BLOCK
  if (!canRead) {
    return (
      <div className="text-center mt-20 text-gray-400">
        You do not have permission to view system permissions.
      </div>
    );
  }

  // DataTable columns
  const columns = [
    { key: "human_name", label: "Human Name" },
    { key: "name", label: "Key" },
    { key: "status", label: "Status" },
  ];

  // Prepare data for DataTable
  const tableData = paginated.map((perm) => ({
    human_name: humanizePermission(perm.name),
    name: perm.name,
    status: perm.is_active ? (
      <span className="text-teal-400 font-medium">Active</span>
    ) : (
      <span className="text-rose-400 font-medium">Inactive</span>
    ),
  }));

  return (
    <div className="max-w-7xl text-gray-100">
      {/* TOP BAR */}
      <div className="flex justify-end items-center mb-8">
        {canGenerate && (
          <button
            onClick={() => setShowModal(true)}
            className="
              flex items-center gap-2
              bg-gradient-to-r from-teal-500 to-blue-600
              hover:from-teal-400 hover:to-blue-500
              px-5 py-2 rounded-xl
              text-white shadow-lg transition
            "
          >
            <RefreshCw className="w-4 h-4" /> Generate Missing
          </button>
        )}
      </div>

      {/* TABLE */}
      {loading ? (
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <p className="text-gray-400">Loading permissions…</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <p className="text-gray-400">No permissions found.</p>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={tableData}
            emptyText="No permissions found"
          />

          {/* Pagination */}
          <div className="flex justify-end gap-4 mt-5 items-center">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="
                px-3 py-1 rounded-lg bg-gray-800/40
                border border-white/10
                text-white disabled:opacity-40
              "
            >
              Prev
            </button>

            <span className="text-gray-300">
              Page {page} / {totalPages}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="
                px-3 py-1 rounded-lg bg-gray-800/40
                border border-white/10 text-white
                disabled:opacity-40
              "
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Confirmation Modal */}
      {showModal && canGenerate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-gray-900 border border-white/10 rounded-2xl p-8 w-[420px] shadow-2xl">
            <h3 className="text-xl font-semibold mb-3">Generate Permissions?</h3>
            <p className="text-gray-400 mb-6">
              This will scan all modules and create any missing permissions.
              Existing ones will not be touched.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600"
              >
                Cancel
              </button>

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="
                  px-4 py-2 rounded-lg
                  bg-gradient-to-r from-teal-500 to-blue-600
                  hover:from-teal-400 hover:to-blue-500
                  disabled:opacity-40 transition
                "
              >
                {generating ? "Generating…" : "Generate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

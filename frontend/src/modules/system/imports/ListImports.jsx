// src/modules/system/imports/ListImports.jsx
import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Upload,
  Filter,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Download,
  Eye,
  Plus,
  FileSpreadsheet,
  User,
  Calendar,
  History,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { ImportService } from "../../../services/importService";
import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";

const ListImports = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Filters
  const [entityFilter, setEntityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  // 🔐 RBAC
  const canRead = usePermission("system.dataImports:read");
  const canCreate = usePermission("system.dataImports:create");

  // Set page title
  usePageTitle("Import History", <Upload className="w-6 h-6" />);

  // Load history
  const loadHistory = async () => {
    try {
      setLoading(true);
      const params = {
        limit: pageSize,
        offset: (page - 1) * pageSize,
      };
      if (entityFilter) params.entity = entityFilter;
      if (statusFilter) params.status = statusFilter;

      const [historyRes, countRes] = await Promise.all([
        ImportService.getHistory(params),
        ImportService.getHistoryCount({ entity: entityFilter, status: statusFilter }),
      ]);

      setHistory(historyRes.data);
      setTotalCount(countRes.data.count);
    } catch (err) {
      console.error("Failed to load import history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [page, entityFilter, statusFilter]);

  // 🔐 Protect page
  if (!canRead) {
    return <Navigate to="/app/unauthorized" replace />;
  }

  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  // View detail
  const viewDetail = async (record) => {
    setDetailLoading(true);
    try {
      const res = await ImportService.getHistoryDetail(record.id);
      setSelectedRecord(res.data);
    } catch (err) {
      console.error("Failed to load detail:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  // Download failed rows as CSV
  const downloadFailedRows = (record) => {
    if (!record.failed_rows || record.failed_rows.length === 0) return;

    const rows = record.failed_rows;
    const headers = Object.keys(rows[0]).filter((h) => h !== "_error");
    const csv = [
      [...headers, "error"].join(","),
      ...rows.map((row) =>
        [...headers.map((h) => JSON.stringify(row[h] ?? "")), JSON.stringify(row._error ?? "")].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${record.entity_type}_failed_rows_${record.id.slice(0, 8)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleString();
  };

  // Status badge
  const StatusBadge = ({ status }) => {
    const configs = {
      success: { icon: CheckCircle, color: "text-teal-400", bg: "bg-teal-500/10", label: "Success" },
      partial: { icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/10", label: "Partial" },
      failed: { icon: XCircle, color: "text-rose-400", bg: "bg-rose-500/10", label: "Failed" },
    };
    const config = configs[status] || configs.failed;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.color}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  };

  return (
    <div className="max-w-6xl pb-20">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-gray-400" />

          <select
            value={entityFilter}
            onChange={(e) => {
              setEntityFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:outline-none focus:border-teal-400"
          >
            <option value="">All Entities</option>
            <option value="departments">Departments</option>
            <option value="shifts">Shifts</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:outline-none focus:border-teal-400"
          >
            <option value="">All Status</option>
            <option value="success">Success</option>
            <option value="partial">Partial</option>
            <option value="failed">Failed</option>
          </select>

          <span className="text-gray-400 text-sm">
            {totalCount} record{totalCount !== 1 && "s"}
          </span>
        </div>

        {/* New Import Button */}
        {canCreate && (
          <button
            onClick={() => navigate("/app/system/dataImports/new")}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 px-5 py-2 rounded-xl text-white shadow-lg transition"
          >
            <Plus className="w-4 h-4" /> New Import
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-gray-400">Loading...</div>
      ) : history.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No import history found</p>
        </div>
      ) : (
        <div className="bg-gray-800/50 border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-400">Entity</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-400">File</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-400">Result</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-400">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-400">Imported By</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-400">Date</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {history.map((record) => (
                <tr key={record.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="px-4 py-3">
                    <span className="text-white capitalize">{record.entity_type}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-300 text-sm truncate max-w-[150px]" title={record.file_name}>
                        {record.file_name || "—"}
                      </span>
                    </div>
                    <span className="text-gray-500 text-xs">{formatFileSize(record.file_size)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">
                      <span className="text-teal-400">{record.inserted_rows}</span>
                      <span className="text-gray-500"> / </span>
                      <span className="text-gray-300">{record.total_rows}</span>
                      {record.skipped_rows > 0 && (
                        <span className="text-amber-400 ml-2">({record.skipped_rows} skipped)</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={record.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      <User className="w-4 h-4 text-gray-500" />
                      {record.imported_by_name || "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      {formatDate(record.created_at)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => viewDetail(record)}
                        className="p-2 rounded-lg hover:bg-teal-500/20 text-teal-400 transition"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalCount > pageSize && (
        <div className="flex justify-end gap-4 mt-5 items-center">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg bg-gray-800/40 border border-white/10 text-white disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-gray-300">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg bg-gray-800/40 border border-white/10 text-white disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-teal-400" />
                Import Details
              </h3>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {detailLoading ? (
              <div className="text-gray-400 text-center py-8">Loading...</div>
            ) : (
              <div className="space-y-6">
                {/* Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm">Entity</p>
                    <p className="text-white font-medium capitalize">{selectedRecord.entity_type}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm">Status</p>
                    <StatusBadge status={selectedRecord.status} />
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm">File</p>
                    <p className="text-white text-sm">{selectedRecord.file_name || "—"}</p>
                    <p className="text-gray-500 text-xs">{formatFileSize(selectedRecord.file_size)}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm">Encoding</p>
                    <p className="text-white">{selectedRecord.encoding_used || "—"}</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-teal-500/10 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-teal-400">{selectedRecord.inserted_rows}</p>
                    <p className="text-sm text-gray-400">Inserted</p>
                  </div>
                  <div className="bg-amber-500/10 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-amber-400">{selectedRecord.skipped_rows}</p>
                    <p className="text-sm text-gray-400">Skipped</p>
                  </div>
                  <div className="bg-gray-700/50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-gray-300">{selectedRecord.total_rows}</p>
                    <p className="text-sm text-gray-400">Total</p>
                  </div>
                </div>

                {/* Imported By */}
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Imported By</p>
                  <p className="text-white">{selectedRecord.imported_by_name || "Unknown"}</p>
                  <p className="text-gray-500 text-sm">{formatDate(selectedRecord.created_at)}</p>
                </div>

                {/* Errors */}
                {selectedRecord.errors?.length > 0 && (
                  <div>
                    <p className="text-rose-400 font-medium mb-2">
                      Errors ({selectedRecord.errors.length})
                    </p>
                    <ul className="bg-rose-500/10 rounded-lg p-4 space-y-1 text-sm text-gray-300 max-h-40 overflow-y-auto">
                      {selectedRecord.errors.map((err, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-rose-400">•</span>
                          {err}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Download Failed Rows */}
                {selectedRecord.failed_rows?.length > 0 && (
                  <button
                    onClick={() => downloadFailedRows(selectedRecord)}
                    className="w-full bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white py-3 rounded-lg flex items-center justify-center gap-2 transition"
                  >
                    <Download className="w-4 h-4" />
                    Download Failed Rows ({selectedRecord.failed_rows.length})
                  </button>
                )}

                {/* Close Button */}
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="w-full px-5 py-2 rounded-lg border border-white/20 text-gray-300 hover:bg-gray-800 transition"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ListImports;

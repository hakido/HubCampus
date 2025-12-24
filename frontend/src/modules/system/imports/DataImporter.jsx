// src/modules/system/imports/DataImporter.jsx
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { Upload, AlertCircle, CheckCircle, Download, FileSpreadsheet } from "lucide-react";

import { ImportService } from "../../../services/importService";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import usePermission from "../../../components/security/usePermission";
import { usePageTitle } from "../../../hooks/usePageTitle";

const DataImporter = () => {
  const [entities, setEntities] = useState([]);
  const [entity, setEntity] = useState("");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingEntities, setLoadingEntities] = useState(true);
  const [error, setError] = useState(null);

  // 🔐 RBAC
  const canRead = usePermission("system.dataImports:read");
  const canCreate = usePermission("system.dataImports:create");

  // Set page title
  usePageTitle("Data Importer", <Upload className="w-6 h-6" />);

  // Load available entities
  useEffect(() => {
    const loadEntities = async () => {
      try {
        const res = await ImportService.getEntities();
        setEntities(res.data);
        if (res.data.length > 0) {
          setEntity(res.data[0].key);
        }
      } catch (err) {
        console.error("Failed to load importable entities:", err);
        setError("Failed to load importable entities");
      } finally {
        setLoadingEntities(false);
      }
    };
    loadEntities();
  }, []);

  // 🔐 Protect page
  if (!canRead) {
    return <Navigate to="/app/unauthorized" replace />;
  }

  // --- Helper to download failed rows as CSV ---
  const downloadCSV = (rows, entityName) => {
    if (!rows || rows.length === 0) return;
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
    link.setAttribute("download", `${entityName}_failed_rows.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Download template ---
  const downloadTemplate = async () => {
    if (!entity) return;

    try {
      const res = await ImportService.getTemplate(entity);
      const { columns, required } = res.data;

      // Create CSV with headers and a sample row
      const headerRow = columns.join(",");
      const sampleRow = columns
        .map((col) => (required.includes(col) ? `<${col}>` : ""))
        .join(",");

      const csv = [headerRow, sampleRow].join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${entity}_template.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Failed to download template:", err);
      setError("Failed to download template");
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    setResult(null);
    setError(null);

    if (!file) {
      setError("Please select a CSV file to upload.");
      return;
    }

    if (!entity) {
      setError("Please select an entity type.");
      return;
    }

    setLoading(true);
    try {
      const res = await ImportService.importCSV(entity, file);
      setResult(res.data);
      setFile(null);
      // Reset file input
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = "";
    } catch (err) {
      console.error("Import failed:", err);
      if (err.response?.data?.errors) {
        setError("Some rows failed validation. Check details below.");
        setResult(err.response.data);
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("Import failed — please check console or server logs.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Get current entity info
  const currentEntity = entities.find((e) => e.key === entity);

  if (loadingEntities) {
    return <div className="text-gray-400">Loading...</div>;
  }

  return (
    <div className="max-w-2xl pb-20 px-1">
      {/* --- Form Card --- */}
      <div className="bg-gray-800/50 border border-white/10 rounded-xl p-6">
        <form onSubmit={handleImport} className="space-y-6">
          {/* Entity Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Entity Type
            </label>
            <select
              value={entity}
              onChange={(e) => {
                setEntity(e.target.value);
                setResult(null);
                setError(null);
              }}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:outline-none focus:border-teal-400"
            >
              {entities.map((ent) => (
                <option key={ent.key} value={ent.key}>
                  {ent.label}
                </option>
              ))}
            </select>
          </div>

          {/* Entity Info */}
          {currentEntity && (
            <div className="bg-gray-900/50 rounded-lg p-4 text-sm">
              <div className="flex items-center gap-2 mb-2 text-gray-300">
                <FileSpreadsheet className="w-4 h-4" />
                <span className="font-medium">Import Requirements</span>
              </div>
              <p className="text-gray-400">
                <span className="text-teal-400">Required fields:</span>{" "}
                {currentEntity.required_fields.join(", ")}
              </p>
              <p className="text-gray-400 mt-1">
                <span className="text-amber-400">Unique fields:</span>{" "}
                {currentEntity.unique_fields.join(", ")}
              </p>
              <button
                type="button"
                onClick={downloadTemplate}
                className="mt-3 text-teal-400 hover:text-teal-300 text-sm flex items-center gap-1 transition"
              >
                <Download className="w-4 h-4" />
                Download CSV Template
              </button>
            </div>
          )}

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              CSV File
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-teal-500/20 file:text-teal-400 hover:file:bg-teal-500/30 file:cursor-pointer"
            />
            {file && (
              <p className="mt-2 text-sm text-gray-400">
                Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </div>

          {/* Submit Button */}
          {canCreate && (
            <PrimaryButton
              type="submit"
              label={loading ? "Importing..." : "Import CSV"}
              disabled={loading || !file}
              className="w-full"
            />
          )}
        </form>
      </div>

      {/* --- Error Message --- */}
      {error && (
        <div className="mt-6 flex items-start gap-3 text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 p-4 rounded-lg">
          <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* --- Import Result --- */}
      {result && (
        <div className="mt-6 bg-gray-800/50 border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-teal-400" />
            <p className="font-medium text-white">
              Import completed for <span className="text-teal-400">{result.entity}</span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-teal-500/10 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-teal-400">{result.inserted}</p>
              <p className="text-sm text-gray-400">Inserted</p>
            </div>
            <div className="bg-amber-500/10 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-amber-400">{result.skipped}</p>
              <p className="text-sm text-gray-400">Skipped</p>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-3 text-center">
              <p className="text-lg font-medium text-gray-300">{result.encoding_used}</p>
              <p className="text-sm text-gray-400">Encoding</p>
            </div>
          </div>

          {/* --- Errors --- */}
          {result.errors?.length > 0 && (
            <details className="mt-4">
              <summary className="cursor-pointer text-rose-400 font-medium hover:text-rose-300 transition">
                Show {result.errors.length} Error{result.errors.length > 1 && "s"}
              </summary>
              <ul className="mt-3 space-y-1 text-sm text-gray-300 max-h-48 overflow-y-auto bg-gray-900/50 rounded-lg p-3">
                {result.errors.map((errMsg, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-rose-400">•</span>
                    {errMsg}
                  </li>
                ))}
              </ul>
            </details>
          )}

          {/* --- Download Failed Rows --- */}
          {result.failed_rows?.length > 0 && (
            <button
              onClick={() => downloadCSV(result.failed_rows, result.entity)}
              className="mt-4 w-full bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition"
            >
              <Download className="w-4 h-4" />
              Download Failed Rows ({result.failed_rows.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DataImporter;

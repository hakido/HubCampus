// src/components/common/AttachmentsTab.jsx
import { useEffect, useState, useRef } from "react";
import {
  Paperclip,
  Upload,
  Download,
  Trash2,
  FileText,
  Image,
  FileSpreadsheet,
  File,
  X,
} from "lucide-react";

import { AttachmentService } from "../../services/attachmentService";
import PrimaryButton from "../ui/PrimaryButton";
import ConfirmDialog from "../ui/ConfirmDialog";

/**
 * Reusable Attachments Tab component
 *
 * @param {string} entityType - Type of parent entity (e.g., "vendors", "parts", "users")
 * @param {string} entityId - UUID of the parent entity
 * @param {boolean} canEdit - Whether user can upload/delete attachments
 * @param {string} title - Optional custom title (default: "Attachments")
 */
const AttachmentsTab = ({
  entityType,
  entityId,
  canEdit = true,
  title = "Attachments",
}) => {
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (entityId) {
      loadAttachments();
    }
  }, [entityType, entityId]);

  const loadAttachments = async () => {
    try {
      setLoading(true);
      const res = await AttachmentService.list(entityType, entityId);
      setAttachments(res.data);
    } catch (err) {
      console.error("Failed to load attachments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (files) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadError(null);
    try {
      // Upload files one by one
      for (const file of files) {
        await AttachmentService.upload(entityType, entityId, file);
      }
      loadAttachments();
    } catch (err) {
      // Extract error message from response
      let errorMessage = "Failed to upload file";

      // Handle nginx 413 (Request Entity Too Large)
      if (err.response?.status === 413) {
        errorMessage = "File is too large. Maximum upload size is 10MB.";
      }
      // Handle backend validation errors
      else if (err.response?.data?.detail) {
        errorMessage = err.response.data.detail;
      }
      // Handle other error formats
      else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      // Handle network errors
      else if (err.message) {
        errorMessage = err.message;
      }

      setUploadError(errorMessage);
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (!canEdit) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleDownload = async (attachment) => {
    try {
      await AttachmentService.downloadAndSave(attachment.id, attachment.file_name);
    } catch (err) {
      alert("Failed to download file");
    }
  };

  const handleDelete = (attachment) => {
    if (!canEdit) return;
    setDeleteTarget(attachment);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await AttachmentService.remove(deleteTarget.id);
      setDeleteTarget(null);
      loadAttachments();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete attachment");
    }
  };

  // Get file icon based on file type
  const getFileIcon = (fileType) => {
    if (!fileType) return <File className="w-5 h-5" />;

    if (fileType.startsWith("image/")) {
      return <Image className="w-5 h-5 text-purple-400" />;
    }
    if (fileType.includes("spreadsheet") || fileType.includes("excel") || fileType.includes("csv")) {
      return <FileSpreadsheet className="w-5 h-5 text-green-400" />;
    }
    if (fileType.includes("pdf") || fileType.includes("document") || fileType.includes("word")) {
      return <FileText className="w-5 h-5 text-blue-400" />;
    }
    return <File className="w-5 h-5 text-gray-400" />;
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return "-";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return <div className="text-gray-400 py-4">Loading attachments...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-300">
          <Paperclip className="w-5 h-5" />
          <span className="font-medium">{title}</span>
          <span className="text-gray-500">({attachments.length})</span>
        </div>

        {canEdit && (
          <PrimaryButton
            icon={<Upload className="w-4 h-4" />}
            label={uploading ? "Uploading..." : "Upload File"}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          />
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
      />

      {/* Drop Zone */}
      {canEdit && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
            dragActive
              ? "border-teal-400 bg-teal-400/10"
              : "border-white/10 hover:border-white/20"
          }`}
        >
          <Upload className="w-8 h-8 mx-auto mb-2 text-gray-500" />
          <p className="text-gray-400 text-sm">
            Drag and drop files here, or click the Upload button
          </p>
          <p className="text-gray-500 text-xs mt-1">
            Supports: PDF, DOC, XLS, Images, ZIP (Max 10MB)
          </p>
        </div>
      )}

      {/* Upload Error Message */}
      {uploadError && (
        <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400">
          <span className="text-sm">{uploadError}</span>
          <button
            onClick={() => setUploadError(null)}
            className="p-1 hover:bg-rose-500/20 rounded transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Attachments List */}
      {attachments.length === 0 ? (
        <div className="text-gray-500 py-8 text-center border border-white/10 rounded-xl">
          No attachments yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-800/60 text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3">File</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Uploaded By</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {attachments.map((att) => (
                <tr key={att.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {getFileIcon(att.file_type)}
                      <div>
                        <div className="text-white font-medium truncate max-w-xs">
                          {att.file_name}
                        </div>
                        {att.description && (
                          <div className="text-gray-500 text-xs truncate max-w-xs">
                            {att.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-300">
                    {formatFileSize(att.file_size)}
                  </td>
                  <td className="px-4 py-3 text-gray-300">
                    {att.uploaded_by_name || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {formatDate(att.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleDownload(att)}
                        className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-teal-400 transition"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      {canEdit && (
                        <button
                          onClick={() => handleDelete(att)}
                          className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-rose-400 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Attachment"
        message={`Are you sure you want to delete "${deleteTarget?.file_name}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AttachmentsTab;

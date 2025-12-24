// src/services/attachmentService.js
import axiosInstance from "../utils/axiosInstance";

const BASE = "attachments";

export const AttachmentService = {
  /**
   * List all attachments for an entity
   * @param {string} entityType - e.g., "vendors", "parts", "users"
   * @param {string} entityId - UUID of the parent entity
   */
  list: (entityType, entityId) =>
    axiosInstance.get(`${BASE}/${entityType}/${entityId}`),

  /**
   * Upload a file attachment
   * @param {string} entityType - e.g., "vendors", "parts", "users"
   * @param {string} entityId - UUID of the parent entity
   * @param {File} file - File object to upload
   * @param {Object} options - Optional { description, category }
   */
  upload: (entityType, entityId, file, options = {}) => {
    const formData = new FormData();
    formData.append("file", file);
    if (options.description) {
      formData.append("description", options.description);
    }
    if (options.category) {
      formData.append("category", options.category);
    }

    return axiosInstance.post(`${BASE}/${entityType}/${entityId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  /**
   * Download an attachment
   * @param {string} attachmentId - UUID of the attachment
   */
  download: (attachmentId) =>
    axiosInstance.get(`${BASE}/download/${attachmentId}`, {
      responseType: "blob",
    }),

  /**
   * Download and trigger browser download
   * @param {string} attachmentId - UUID of the attachment
   * @param {string} fileName - Original filename for download
   */
  downloadAndSave: async (attachmentId, fileName) => {
    const response = await axiosInstance.get(`${BASE}/download/${attachmentId}`, {
      responseType: "blob",
    });

    // Create blob URL and trigger download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  /**
   * Update attachment metadata
   * @param {string} attachmentId - UUID of the attachment
   * @param {Object} data - { description, category }
   */
  update: (attachmentId, data) =>
    axiosInstance.put(`${BASE}/${attachmentId}`, data),

  /**
   * Delete an attachment
   * @param {string} attachmentId - UUID of the attachment
   * @param {boolean} hardDelete - If true, permanently delete file
   */
  remove: (attachmentId, hardDelete = true) =>
    axiosInstance.delete(`${BASE}/${attachmentId}`, {
      params: { hard_delete: hardDelete },
    }),
};

export default AttachmentService;

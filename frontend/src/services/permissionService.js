// src/services/permissionService.js
import axiosInstance from "../utils/axiosInstance";

/**
 * BASE: /api/system/permissions/
 */
const BASE = "system/permissions/";

export const PermissionService = {
  // -----------------------------------------
  // CRUD
  // -----------------------------------------
  list: () => axiosInstance.get(BASE),
  get: (id) => axiosInstance.get(`${BASE}${id}`),
  create: (data) => axiosInstance.post(BASE, data),
  update: (id, data) => axiosInstance.put(`${BASE}${id}`, data),
  remove: (id) => axiosInstance.delete(`${BASE}${id}`),

  // -----------------------------------------
  // PERMISSION GENERATOR
  // -----------------------------------------
  generate: () => axiosInstance.post(`${BASE}generate`),

  // -----------------------------------------
  // RBAC METADATA
  // -----------------------------------------
  getEntities: () => axiosInstance.get(`${BASE}entities`),
  getNavigation: () => axiosInstance.get(`${BASE}navigation`),

  // -----------------------------------------
  // LOCAL PERMISSION HELPERS
  // -----------------------------------------
  normalize(perms) {
    const final = new Set(perms);

    perms.forEach((p) => {
      const module = p.split(".")[0].split(":")[0];
      if (module) final.add(`${module}:read`);
    });

    return Array.from(final);
  },

  hasPermission(key) {
    let perms = JSON.parse(localStorage.getItem("permissions") || "[]");
    perms = PermissionService.normalize(perms);
    return perms.includes(key);
  },

  hasAnyPermission(keys = []) {
    let perms = JSON.parse(localStorage.getItem("permissions") || "[]");
    perms = PermissionService.normalize(perms);
    return keys.some((k) => perms.includes(k));
  },
};

export default PermissionService;

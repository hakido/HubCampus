// src/services/roleService.js
import axios from "../utils/axiosInstance";

// 🚨 TRAILING SLASH REQUIRED — DO NOT REMOVE
const BASE = "system/roles/";

export const RoleService = {
  // ------------------------------------------------------
  // ROLE CRUD
  // ------------------------------------------------------

  list: () => axios.get(BASE),

  get: (id) => axios.get(`${BASE}${id}`),

  create: (data) => axios.post(BASE, data),

  update: (id, data) => axios.put(`${BASE}${id}`, data),

  remove: (id) => axios.delete(`${BASE}${id}`),

  // ------------------------------------------------------
  // ROLE → PERMISSION SYNC (matches backend)
  // ------------------------------------------------------

  /**
   * Backend provides the full RoleRead object including permissions,
   * so this gives you existing permissions:
   */
  getPermissions: (roleId) => axios.get(`${BASE}${roleId}`),

  /**
   * POST /system/roles/{role_id}/permissions/sync
   * payload: { permissions: ["system.users.read", ...] }
   */
  syncPermissions: (roleId, data) =>
    axios.post(`${BASE}${roleId}/permissions/sync`, data),
};

export default RoleService;

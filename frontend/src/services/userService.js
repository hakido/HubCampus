// src/services/userService.js
import axios from "../utils/axiosInstance";

const BASE = "system/users";

export const UserService = {
  /**
   * List all users with optional status filter
   * @param {string} status - "all", "active", "inactive"
   */
  list: (status = "all") => axios.get(BASE, { params: { status } }),

  /**
   * Get a single user by ID
   * @param {string} id - UUID of the user
   */
  get: (id) => axios.get(`${BASE}/${id}`),

  /**
   * Create a new user
   * @param {Object} data - { user_id, first_name, last_name, email, password, is_active, role_ids }
   */
  create: (data) => axios.post(BASE, data),

  /**
   * Update an existing user
   * @param {string} id - UUID of the user
   * @param {Object} data - { user_id, first_name, last_name, email, password, is_active, role_ids }
   */
  update: (id, data) => axios.put(`${BASE}/${id}`, data),

  /**
   * Deactivate (soft-delete) a user
   * @param {string} id - UUID of the user
   */
  deactivate: (id) => axios.delete(`${BASE}/${id}`),

  /**
   * Permanently delete a user
   * @param {string} id - UUID of the user
   */
  deletePermanent: (id) => axios.delete(`${BASE}/${id}/permanent`),
};

export default UserService;

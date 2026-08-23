import httpClient from "../httpClient";
import { SUPER_ADMIN } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const adminService = {
  async getAdmins(params = {}, config = {}) {
    return paginatedGet(SUPER_ADMIN.ADMINS, params, config);
  },

  async getAdminById(adminId) {
    return httpClient.get(SUPER_ADMIN.ADMINSBYID(adminId));
  },

  async createAdmin(data) {
    return httpClient.post(SUPER_ADMIN.CREATE_ADMIN, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async updateAdmin(adminId, data) {
    if (!adminId) {
      return { success: false, data: [] };
    }
    return httpClient.put(SUPER_ADMIN.UPDATE_ADMIN(adminId), data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async deleteAdmin(adminId) {
    if (!adminId) {
      return { success: false, data: [] };
    }
    return httpClient.delete(SUPER_ADMIN.DELETE_ADMIN(adminId));
  },

};

export default adminService;

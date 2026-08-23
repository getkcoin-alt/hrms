// profileService.js
import httpClient from "../httpClient";
import { ADMIN, SUPER_ADMIN, USER } from "../endpoints";

const profileService = {
  async getProfile() {
    try {
      const response = await httpClient.get(SUPER_ADMIN.PROFILE);
      return response.profile || { name: "-", role: "-" }; // ✅ Safe fallback
    } catch (error) {
      console.error("Profile fetch failed:", error);
      return { name: "-", role: "-" };
    }
  },

  async getPersonalDetails() {
    try {
      const response = await httpClient.get(USER.PERSONAL_DETAILS);
      return response;
    } catch (error) {
      console.error("Profile fetch failed:", error);
    }
  },

  async getAdminProfile() {
    try {
      const response = await httpClient.get(ADMIN.PROFILE);
      return response;
    } catch (error) {
      console.error("Profile fetch failed:", error);
    }
  },

  async updateCompanyProfile(data) {
    return httpClient.put(ADMIN.COMPANY_PROFILE, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async updateSuperAdminProfile(data) {
    return httpClient.put(SUPER_ADMIN.SUPERADMIN_PROFILE, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async updateSuperAdminProfileJson(payload) {
    return httpClient.put(SUPER_ADMIN.SUPERADMIN_PROFILE, payload, {
      headers: { "Content-Type": "application/json" },
    });
  },

  async updateAdminProfile(data) {
    // if (!adminId) {
    //   return { success: false, data: [] };
    // }
    return httpClient.put(ADMIN.ADMIN_PROFILE, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async updatePersonalDetails(data) {
    return httpClient.put(USER.UPDATE_PERSONAL_DETAILS, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export default profileService;

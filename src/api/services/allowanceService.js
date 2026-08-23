import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";   // ← yahin se endpoints use kar rahe ho
import { paginatedGet } from "../paginatedClient";

const allowanceService = {
  // Get all allowances
  async getAllAllowances(params = {}) {
    return httpClient.get(ADMIN.ALLOWANCES || "/admin/salary/getAllowances", {
      params,
    });
  },

  async getAllowancesPaginated(params = {}, config = {}) {
    return paginatedGet(
      ADMIN.ALLOWANCES || "/admin/salary/getAllowances",
      params,
      config,
    );
  },

  // Create new allowance
  async createAllowance(data) {
    return httpClient.post("/admin/salary/allowances", data);
  },

  // Update allowance
  async updateAllowance(allowanceId, data) {
    return httpClient.put(`/admin/salary/updateAllowances/${allowanceId}`, data);
  },

  // Delete allowance
  async deleteAllowance(allowanceId) {
    return httpClient.delete(`/admin/salary/deleteAllowances/${allowanceId}`);
  },

  // Optional: agar future mein single get chahiye
  async getAllowanceById(allowanceId) {
    // Abhi API nahi dikha, to placeholder
    return httpClient.get(`/admin/salary/getAllowanceById/${allowanceId}`);
  },
};

export default allowanceService;

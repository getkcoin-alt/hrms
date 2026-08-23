import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";   // ← yahin se endpoints use kar rahe ho
import { paginatedGet } from "../paginatedClient";

const deductionService = {
  // Get all allowances
  async getAllDeductions(params = {}) {
    return httpClient.get("/admin/salary/getDeductions", { params });
  },

  async getDeductionsPaginated(params = {}, config = {}) {
    return paginatedGet("/admin/salary/getDeductions", params, config);
  },

  async createDeduction(data) {
    return httpClient.post("/admin/salary/deductions", data);
  },

  async updateDeduction(deductionId, data) {
    return httpClient.put(`/admin/salary/updateDeduction/${deductionId}`, data);
  },

  async deleteDeduction(deductionId) {
    return httpClient.delete(`/admin/salary/deleteDeductions/${deductionId}`);
  },

  // Optional: agar future mein single get chahiye
  async getDeductionById(deductionId) {
    // Abhi API nahi dikha, to placeholder
    return httpClient.get(`/admin/salary/getDeductionById/${deductionId}`);
  },
};

export default deductionService;

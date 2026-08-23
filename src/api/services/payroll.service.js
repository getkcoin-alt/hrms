// src/api/payroll.service.js
import httpClient from "../httpClient";
import { ADMIN, USER } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const payrollService = {

  async getAllUserPayrolls(params = {}) {
    return httpClient.get(USER.ALLUSERPAYROLLS, { params });
  },

  async getUserPayrollsPaginated(params = {}, config = {}) {
    return paginatedGet(USER.ALLUSERPAYROLLS, params, config);
  },

  async getAllPayrolls(params = {}) {
    return httpClient.get(ADMIN.ALLPAYROLLS, { params });
  },

  async getPayrollsPaginated(params = {}, config = {}) {
    return paginatedGet(ADMIN.ALLPAYROLLS, params, config);
  },

  async generatePayroll(data) {
    return httpClient.post(ADMIN.GENERATE_PAYROLL, data);
  },

  async getPayslipById(id) {
    if (!id) {
      return { success: false, message: "ID is required", data: null };
    }
    return httpClient.get(ADMIN.PAYSLIP_BY_ID(id));
  },

  async getUserPayslipById(id) {
    if (!id) {
      return { success: false, message: "ID is required", data: null };
    }
    return httpClient.get(USER.PAYSLIP_BY_ID(id));
  },

  async downloadPayslipById(id) {
    if (!id) {
      return { success: false, message: "ID is required", data: null };
    }
    return httpClient.get(ADMIN.PAYSLIP_DOWNLOAD(id));
  },

  async updatePayslip(id, data) {
    if (!id) {
      return { success: false, message: "ID is required" };
    }
    return httpClient.put(ADMIN.UPDATE_PAYSLIP(id), data);
  },

  async deletePayslip(id) {
    if (!id) {
      return { success: false, message: "ID is required" };
    }
    return httpClient.delete(ADMIN.DELETE_PAYSLIP(id));
  },


  async searchPayRoll({ userId, month, year }) {
    if (!userId || !month || !year) {
      return { success: false, message: "userId, month and year are required" };
    }

    const params = { userId, month, year };
    return httpClient.get("/admin/payroll/searchPayRoll", { params });
  },
};

export default payrollService;

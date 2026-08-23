import httpClient from "../httpClient";
import { ADMIN, USER } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const reimbursementService = {
  // ────────────────────────────────────────────────
  //                  USER SIDE
  // ────────────────────────────────────────────────

  async getMyReimbursements(params = {}, config = {}) {
    return paginatedGet(USER.REIMBURSEMENT, params, config);
  },

  async createReimbursement(data) {
    return httpClient.post(USER.ADD_REIMBURSEMENT, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async getReimbursementById(id) {
    if (!id) {
      return { success: false, message: "Reimbursement ID is required" };
    }
    return httpClient.get(USER.REIMBURSEMENT_BY_ID(id));
  },

  async updateReimbursement(id, data) {
    if (!id) {
      return { success: false, message: "Reimbursement ID is required" };
    }
    return httpClient.put(USER.UPDATE_REIMBURSEMENT(id), data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // ────────────────────────────────────────────────
  //                  ADMIN SIDE
  // ────────────────────────────────────────────────

  async getReimbursementsForAdmin(params = {}, config = {}) {
    return paginatedGet(ADMIN.REIMBURSEMENT, params, config);
  },

  async ViewBillAdmin(id) {
    if (!id) {
      return { success: false, message: "Reimbursement ID is required" };
    }
    return httpClient.get(ADMIN.VIEW_REIMBURSEMENT(id), {
      responseType: "blob",
      headers: {
        Accept: "application/pdf,image/png,image/jpeg",
      },
    });
  },

  async approveReimbursement(id, data = {}) {
    if (!id) {
      return { success: false, message: "Reimbursement ID is required" };
    }
    return httpClient.patch(ADMIN.UPDATE_REIMBURSEMENT(id), data);
  },


  async createReimbursementAdmin(data) {
    return httpClient.post(ADMIN.ADD_REIMBURSEMENT, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async getReimbursementByIdAdmin(id) {
    if (!id) {
      return { success: false, message: "Reimbursement ID is required" };
    }
    return httpClient.get(ADMIN.REIMBURSEMENT_BY_ID(id));
  },

  async updateReimbursementAdmin(id, data) {
    if (!id) {
      return { success: false, message: "Reimbursement ID is required" };
    }
    return httpClient.put(ADMIN.UPDATE_REIMBURSEMENT_DATA(id), data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export default reimbursementService;

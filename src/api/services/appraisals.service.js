import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const appraisalService = {
  async getAllAppraisals(params = {}, config = {}) {
    return paginatedGet(ADMIN.APPRAISALS, params, config);
  },

  async createAppraisal(data) {
    return httpClient.post(ADMIN.CREATE_APPRAISAL, data);
  },

  async getAppraisal(appraisalId) {
    if (!appraisalId) {
      return { success: false, data: [] };
    }
    return httpClient.get(ADMIN.APPRAISAL(appraisalId));
  },


  async updateAppraisal(appraisalId, data) {
    if (!appraisalId) {
      return { success: false, data: [] };
    }
    return httpClient.put(ADMIN.UPDATE_APPRAISAL(appraisalId), data);
  },
  
  async deleteAppraisal(appraisalId) {
    if (!appraisalId) {
      return { success: false, data: [] };
    }
    return httpClient.delete(ADMIN.DELETE_APPRAISAL(appraisalId));
  },
};

export default appraisalService;

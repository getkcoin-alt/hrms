// src/api/jobOpening.service.js
import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const jobOpeningService = {
  async getAllJobOpenings(params = {}, config = {}) {
    return paginatedGet(ADMIN.ALLJOBS, params, config);
  },

  async createJobOpening(data) {
    return httpClient.post(ADMIN.CREATE_JOB, data);
  },

  async getJobOpeningById(id) {
    if (!id) {
      return { success: false, message: "ID is required", data: null };
    }
    return httpClient.get(ADMIN.JOB_BY_ID(id));
  },

  async updateJobOpening(id, data) {
    if (!id) {
      return { success: false, message: "ID is required" };
    }
    return httpClient.put(ADMIN.UPDATE_JOB(id), data);
  },

  async deleteJobOpening(id) {
    if (!id) {
      return { success: false, message: "ID is required" };
    }
    return httpClient.delete(ADMIN.DELETE_JOB(id));
  },
};

export default jobOpeningService;

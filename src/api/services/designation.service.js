import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const designationService = {
  async getAllDesignations(params = {}) {
    return httpClient.get(ADMIN.DESIGNATIONS, { params });
  },

  async getDesignationsPaginated(params = {}, config = {}) {
    return paginatedGet(ADMIN.DESIGNATIONS, params, config);
  },

  async getDesignationProfile(params = {}) {
    return httpClient.get(ADMIN.DESIGNATION_PROFILE, { params });
  },

  async createDesignation(data) {
    return httpClient.post(ADMIN.CREATE_DESIGNATION, data);
  },

  async getDesignationsByDepartment(departmentId) {
    // console.log(departmentId, "departmentId");
    if (!departmentId) {
      return { success: false, data: [] };
    }
    return httpClient.get(ADMIN.DESIGNATION_BY_DEPARTMENT(departmentId));
  },

  async getDesignation(departmentId) {
    // console.log(departmentId, "departmentId");
    if (!departmentId) {
      return { success: false, data: [] };
    }
    return httpClient.get(ADMIN.DESIGNATION(departmentId));
  },

  async updateDesignation(departmentId, data) {
    // console.log(departmentId, "departmentId");
    if (!departmentId) {
      return { success: false, data: [] };
    }
    return httpClient.put(ADMIN.UPDATE_DESIGNATION(departmentId), data);
  },

  async deleteDesignation(departmentId) {
    // console.log(departmentId, "departmentId");
    if (!departmentId) {
      return { success: false, data: [] };
    }
    return httpClient.delete(ADMIN.DELETE_DESIGNATION(departmentId));
  },
};

export default designationService;

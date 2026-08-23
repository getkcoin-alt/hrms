import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const departmentService = {
  async getAllDepartments(params = {}) {
    return httpClient.get(ADMIN.DEPARTMENTS, { params });
  },

  async getDepartmentsPaginated(params = {}, config = {}) {
    return paginatedGet(ADMIN.DEPARTMENTS, params, config);
  },

  async createDepartment(data) {
    return httpClient.post(ADMIN.CREATE_DEPARTMENT, data, {headers: { 'Content-Type': 'multipart/form-data' }});
  },

  async getDepartment(params = {}) {
    return httpClient.get(ADMIN.DEPARTMENT, { params });
  },

  async updateDepartment(departmentId, data) {
    // console.log(departmentId, "departmentId");
    if (!departmentId) {
      return { success: false, data: [] };
    }
    return httpClient.put(ADMIN.UPDATE_DEPARTMENT(departmentId),data, {headers: { 'Content-Type': 'multipart/form-data' }});
  },

  async deleteDepartment(departmentId) {
    // console.log(departmentId, "departmentId");
    if (!departmentId) {
      return { success: false, data: [] };
    }
    return httpClient.delete(ADMIN.DELETE_DEPARTMENT(departmentId));
  },
};

export default departmentService;

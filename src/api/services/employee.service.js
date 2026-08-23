import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const employeeService = {
  async getAllEmployees(params = {}) {
    return httpClient.get(ADMIN.EMPLOYEES, { params });
  },

  async getEmployeesPaginated(params = {}, config = {}) {
    return paginatedGet(ADMIN.EMPLOYEES, params, config);
  },

  async getEmployeeProfile(params = {}) {
    return httpClient.get(ADMIN.EMPLOYEE_PROFILE, { params });
  },

  async createEmployee(data, config = {}) {
    return httpClient.post(ADMIN.CREATE_EMPLOYEE, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      ...config,
    });
  },

  async getEmployee(employeeId) {
    // console.log(employeeId, "departmentId");
    if (!employeeId) {
      return { success: false, data: [] };
    }
    return httpClient.get(ADMIN.EMPLOYEE(employeeId));
  },

  async updateEmployee(employeeId, data) {
    // console.log(employeeId, "departmentId");
    if (!employeeId) {
      return { success: false, data: [] };
    }
    return httpClient.put(ADMIN.UPDATE_EMPLOYEE(employeeId), data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  async deleteEmployee(employeeId) {
    // console.log(employeeId, "departmentId");
    if (!employeeId) {
      return { success: false, data: [] };
    }
    return httpClient.put(ADMIN.DELETE_EMPLOYEE(employeeId));
  },

  async createContract(data) {
    return httpClient.post("/admin/salary/contract", data);
  },

  async getContractById(contractId) {
    // console.log(employeeId, "departmentId");
    if (!contractId) {
      return { success: false, data: [] };
    }
    return httpClient.get(`/admin/salary/getContractById/${contractId}`);
  },

  async updateContract(contractId, data) {
    // console.log(employeeId, "departmentId");
    if (!contractId) {
      return { success: false, data: [] };
    }
    return httpClient.put(`/admin/salary/updateContract/${contractId}`, data);
  },

  async getEmployeesByDesignation(designationId) {
    if (!designationId) {
      return { success: false, data: [] };
    }

    return httpClient.get(
      `/admin/appraisal/employees-by-designation`,
      {
        params: { designationId },
      }
    );
  }



};

export default employeeService;

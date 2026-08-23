// // src/api/services/leave.service.js
// import httpClient from "../httpClient";
// import { ADMIN, USER } from "../endpoints";
// import { paginatedGet } from "../paginatedClient";

// const leaveService = {
//   // Get all leave types
//   async getAllLeaveTypes(params = {}) {
//     return httpClient.get(ADMIN.LEAVETYPES, { params });
//   },

//   async getLeaveTypesPaginated(params = {}, config = {}) {
//     return paginatedGet(ADMIN.LEAVETYPES, params, config);
//   },

//   // Get all applied leaves
//   async getAllAppliedLeaves(params = {}) {
//     return httpClient.get(ADMIN.APPLIEDLEAVE, { params });
//   },

//   async getAppliedLeavesPaginated(params = {}, config = {}) {
//     return paginatedGet(ADMIN.APPLIEDLEAVE, params, config);
//   },

//   // Get all assigned leaves (new endpoint)
//   async getAllAssignedLeaves(departmentId, params = {}) {
//     if (!departmentId) return { success: false, data: [] };
//     return httpClient.get(ADMIN.ASSIGNEDLEAVE(departmentId), { params });
//   },

//   async getAssignedLeavesPaginated(departmentId, params = {}, config = {}) {
//     if (!departmentId) return { success: false, data: [] };
//     return paginatedGet(ADMIN.ASSIGNEDLEAVE(departmentId), params, config);
//   },

//   // Assign leave to employee
//   async assignLeave(data) {
//     return httpClient.post(ADMIN.ASSIGNLEAVE, data);
//   },

//   // Get employees by department
//   async getEmployeesByDepartment(departmentId) {
//     if (!departmentId) return { success: false, data: [] };
//     return httpClient.get(
//       `${ADMIN.EMPLOYEE_BY_DEPARTMENT}?departmentId=${departmentId}`,
//     );
//   },

//   // api/services/leave.service.js
//   async approveLeave(leaveRequestId, data = { status: "approved" }) {
//     try {
//       const url = `/admin/leave/approveLeave?leaveRequestId=${leaveRequestId}`;
//       return await httpClient.patch(url, data);
//     } catch (error) {
//       console.error("Approve/Reject leave error:", error);
//       throw error;
//     }
//   },

//   // Get single leave type by ID
//   async getLeaveTypeById(id) {
//     if (!id) return { success: false, message: "ID required" };
//     return httpClient.get(ADMIN.GET_LEAVETYPE(id));
//   },

//   // Create leave type
//   async createLeaveType(data) {
//     return httpClient.post(ADMIN.CREATE_LEAVETYPE, data);
//   },

//   // Update leave type
//   async updateLeaveType(id, data) {
//     if (!id) return { success: false, message: "ID required" };
//     return httpClient.put(ADMIN.UPDATE_LEAVETYPE(id), data);
//   },

//   // Delete leave type
//   async deleteLeaveType(id) {
//     if (!id) return { success: false, message: "ID required" };
//     return httpClient.delete(ADMIN.DELETE_LEAVETYPE(id));
//   },

//   // Get single assigned leave by userId + leaveTypeId + year (for edit)
//   async getAssignedLeaveById(userId, leaveTypeId, year) {
//     if (!userId || !leaveTypeId || !year) {
//       throw new Error("userId, leaveTypeId, and year are required");
//     }
//     try {
//       const response = await httpClient.get(
//         ADMIN.GET_ASSIGNEDLEAVE_BY_ID(userId, leaveTypeId, year),
//       );
//       return response;
//     } catch (error) {
//       console.error("Failed to fetch assigned leave by ID:", error);
//       throw error;
//     }
//   },

//   // Update assigned leave count for specific user + leave type + year
//   async updateAssignedLeave(userId, leaveTypeId, year, data) {
//     if (!userId || !leaveTypeId || !year) {
//       throw new Error("userId, leaveTypeId, and year are required");
//     }
//     try {
//       const response = await httpClient.put(
//         ADMIN.UPDATE_ASSIGNEDLEAVE_BY_ID(userId, leaveTypeId, year),
//         data,
//       );
//       return response;
//     } catch (error) {
//       console.error("Failed to update assigned leave:", error);
//       throw error;
//     }
//   },

//   // Get all applied leaves
//   async getUserLeaveRequest(params = {}) {
//     return httpClient.get(USER.LEAVE_REQUEST, { params });
//   },

//   async getUserLeaveRequestPaginated(params = {}, config = {}) {
//     return paginatedGet(USER.LEAVE_REQUEST, params, config);
//   },

//   // Get all assigned leaves (new endpoint)
//   async getUserLeaveBalance(params = {}) {
//     return httpClient.get(USER.LEAVE_BALANCE, { params });
//   },

//   async applyLeave(data) {
//     try {
//       const response = await httpClient.post("/user/Leave/leaveapply", data);
//       return response;
//     } catch (error) {
//       console.error("Failed to apply leave:", error);
//       throw error;
//     }
//   },
// };

// export default leaveService;


// src/api/services/leave.service.js
import httpClient from "../httpClient";
import { ADMIN, USER } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const leaveService = {
  // Get all leave types
  async getAllLeaveTypes(params = {}) {
    return httpClient.get(ADMIN.LEAVETYPES, { params });
  },

  async getLeaveTypesPaginated(params = {}, config = {}) {
    return paginatedGet(ADMIN.LEAVETYPES, params, config);
  },

  // Get all applied leaves
  async getAllAppliedLeaves(params = {}) {
    return httpClient.get(ADMIN.APPLIEDLEAVE, { params });
  },

  async getAppliedLeavesPaginated(params = {}, config = {}) {
    return paginatedGet(ADMIN.APPLIEDLEAVE, params, config);
  },

  // Get all assigned leaves (new endpoint)
  async getAllAssignedLeaves(departmentId, params = {}) {
    if (!departmentId) return { success: false, data: [] };
    return httpClient.get(ADMIN.ASSIGNEDLEAVE(departmentId), { params });
  },

  async getAssignedLeavesPaginated(departmentId, params = {}, config = {}) {
    if (!departmentId) return { success: false, data: [] };
    return paginatedGet(ADMIN.ASSIGNEDLEAVE(departmentId), params, config);
  },

  // Assign leave to employee
  async assignLeave(data) {
    return httpClient.post(ADMIN.ASSIGNLEAVE, data);
  },

  // Get employees by department
  async getEmployeesByDepartment(departmentId) {
    if (!departmentId) return { success: false, data: [] };
    return httpClient.get(
      `${ADMIN.EMPLOYEE_BY_DEPARTMENT}?departmentId=${departmentId}`,
    );
  },

  // api/services/leave.service.js
  async approveLeave(leaveRequestId, data = { status: "approved" }) {
    try {
      const url = `/admin/leave/approveLeave?leaveRequestId=${leaveRequestId}`;
      return await httpClient.patch(url, data);
    } catch (error) {
      console.error("Approve/Reject leave error:", error);
      throw error;
    }
  },

  // Get single leave type by ID
  async getLeaveTypeById(id) {
    if (!id) return { success: false, message: "ID required" };
    return httpClient.get(ADMIN.GET_LEAVETYPE(id));
  },

  // Create leave type
  async createLeaveType(data) {
    return httpClient.post(ADMIN.CREATE_LEAVETYPE, data);
  },

  // Update leave type
  async updateLeaveType(id, data) {
    if (!id) return { success: false, message: "ID required" };
    return httpClient.put(ADMIN.UPDATE_LEAVETYPE(id), data);
  },

  // Delete leave type
  async deleteLeaveType(id) {
    if (!id) return { success: false, message: "ID required" };
    return httpClient.delete(ADMIN.DELETE_LEAVETYPE(id));
  },

  // Get single assigned leave by userId + leaveTypeId + year (for edit)
  async getAssignedLeaveById(userId, leaveTypeId, year) {
    if (!userId || !leaveTypeId || !year) {
      throw new Error("userId, leaveTypeId, and year are required");
    }
    try {
      const response = await httpClient.get(
        ADMIN.GET_ASSIGNEDLEAVE_BY_ID(userId, leaveTypeId, year),
      );
      return response;
    } catch (error) {
      console.error("Failed to fetch assigned leave by ID:", error);
      throw error;
    }
  },

  // Update assigned leave count for specific user + leave type + year
  async updateAssignedLeave(userId, leaveTypeId, year, data) {
    if (!userId || !leaveTypeId || !year) {
      throw new Error("userId, leaveTypeId, and year are required");
    }
    try {
      const response = await httpClient.put(
        ADMIN.UPDATE_ASSIGNEDLEAVE_BY_ID(userId, leaveTypeId, year),
        data,
      );
      return response;
    } catch (error) {
      console.error("Failed to update assigned leave:", error);
      throw error;
    }
  },

  // Get all applied leaves
  async getUserLeaveRequest(params = {}) {
    return httpClient.get(USER.LEAVE_REQUEST, { params });
  },

  async getUserLeaveRequestPaginated(params = {}, config = {}) {
    return paginatedGet(USER.LEAVE_REQUEST, params, config);
  },

  // Get all assigned leaves (new endpoint)
  async getUserLeaveBalance(params = {}) {
    return httpClient.get(USER.LEAVE_BALANCE, { params });
  },

  async applyLeave(data) {
    try {
      const response = await httpClient.post("/user/Leave/leaveapply", data);
      return response;
    } catch (error) {
      console.error("Failed to apply leave:", error);
      throw error;
    }
  },

  // Manager leave endpoints
  async getManagerPendingLeaves() {
    return httpClient.get("/manager/leave/pending-leaves");
  },

  async managerApproveLeave(leaveRequestId, data) {
    return httpClient.patch(
      `/manager/leave/approve-leave?leaveRequestId=${leaveRequestId}`,
      data,
    );
  },
};

export default leaveService;

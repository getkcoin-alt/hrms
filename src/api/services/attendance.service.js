// src/api/attendanceService.js
import httpClient from "../httpClient";
import { ADMIN, USER } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const attendanceService = {
  // Get attendance (filtered or all)
  async getAttendance(params = {}) {
    // console.log("Fetching attendance with params:", params);
    return httpClient.get(ADMIN.ATTENDANCE, { params });
  },

  async getAttendancePaginated(params = {}, config = {}) {
    return paginatedGet(ADMIN.ATTENDANCE, params, config);
  },
  
  // Mark/Update Attendance - EXACT Postman CURL format
  async markAttendance(userId, date, payload) {
    if (!userId || !date) {
      return { success: false, message: "User ID and Date are required" };
    }
    
    // Endpoint: /attendance/markattendance?userId=xxx&date=YYYY-MM-DD
    const url = `${ADMIN.MARK_ATTENDANCE}?userId=${userId}&date=${date}`;
    
    // console.log("Marking attendance:", { url, payload });
    
    try {
      const response = await httpClient.post(url, payload);
      return response;
    } catch (error) {
      console.error("Mark attendance error:", error);
      throw error;
    }
  },
  
  // Monthly attendance
  async getMonthlyAttendance(params = {}) {
    if (!params.month || !params.year || params.department == null) {
      return {
        success: false,
        message: "Month, Year, and Department required",
      };
    }

    const departmentValue = Array.isArray(params.department)
      ? params.department.join(",")
      : params.department;

    const queryParts = [
      `month=${params.month}`,
      `departmentId=${encodeURIComponent(departmentValue)}`,
      `year=${params.year}`,
    ];

    if (params.day != null && String(params.day).trim() !== "") {
      queryParts.push(`day=${encodeURIComponent(params.day)}`);
    }

    if (params.date) {
      queryParts.push(`date=${encodeURIComponent(params.date)}`);
    }

    if (params.search) {
      queryParts.push(`search=${encodeURIComponent(params.search)}`);
    }

    const query = queryParts.join("&");

    return httpClient.get(`${ADMIN.ATTENDANCE_MONTHLY}?${query}`);
  },
  
  // Get departments
  async getDepartments() {
    return httpClient.get(ADMIN.DEPARTMENTS);
  },
  
  // Get All Attendance (weekly/monthly)
  async getUserAttendance(params) {
    return httpClient.get(USER.USER_ATTENDANCE, {params});
  },

  async getUserAttendancePaginated(params = {}, config = {}) {
    return paginatedGet(USER.USER_ATTENDANCE, params, config);
  },
  
  // Check-In (with real-time lat/long)
  async userCheckIn(latitude, longitude) {
    const payload = { latitude, longitude };
    return httpClient.post(USER.USER_CHECK_IN || "/attendance/checkin", payload);
  },

  async userCheckInWithImage(payload) {
    return httpClient.post(USER.USER_CHECK_IN || "/attendance/checkin", payload, {
      headers: { "Content-Type": "application/json" },
    });
  },
  
  // Check-Out (with real-time lat/long)
  async userCheckOut(latitude, longitude) {
    const payload = { latitude, longitude };
    return httpClient.post(USER.USER_CHECK_OUT || "/attendance/checkout", payload);
  },

  async userCheckOutWithImage(payload) {
    return httpClient.post(USER.USER_CHECK_OUT || "/attendance/checkout", payload, {
      headers: { "Content-Type": "application/json" },
    });
  },
  
  // Get attendance (filtered or all)
  async getAttendanceDetailsByDate(date) {
    return httpClient.get(USER.VIEWATTENDANCE(date));
  },
};

export default attendanceService;

// src/api/holidayService.js
import httpClient from '../httpClient';
import { ADMIN, USER } from '../endpoints';
import { paginatedGet } from "../paginatedClient";

const holidayService = {
  /**
   * Get all holidays (with optional pagination/filter params)
   */
  async getAllHolidays(params = {}, config = {}) {
    try {
      const response = await paginatedGet(ADMIN.HOLIDAYS, params, config);
      return response; // { success, message, data: [...] }
    } catch (error) {
      console.error("Failed to fetch holidays:", error);
      return { success: false, message: "Failed to load holidays", data: [] };
    }
  },
  /**
   * Get all holidays (with optional pagination/filter params)
   */
  async getAllUserHolidays(params = {}, config = {}) {
    try {
      const response = await paginatedGet(USER.HOLIDAYS, params, config);
      return response; // { success, message, data: [...] }
    } catch (error) {
      console.error("Failed to fetch holidays:", error);
      return { success: false, message: "Failed to load holidays", data: [] };
    }
  },

  /**
   * Create new holiday
   */
  async createHoliday(data) {
    return httpClient.post(ADMIN.CREATE_HOLIDAY, data);
  },

  /**
   * Get single holiday by ID
   */
  async getHolidayById(id) {
    if (!id) throw new Error("Holiday ID is required");
    return httpClient.get(ADMIN.HOLIDAY(id));
  },

  /**
   * Update holiday
   */
  async updateHoliday(id, data) {
    if (!id) throw new Error("Holiday ID is required");
    return httpClient.put(ADMIN.UPDATE_HOLIDAY(id), data);
  },

  /**
   * Delete holiday
   */
  async deleteHoliday(id) {
    if (!id) throw new Error("Holiday ID is required");
    return httpClient.delete(ADMIN.DELETE_HOLIDAY(id));
  },

  async getYearHolidays(year, config = {}) {
    const y = String(year || "").trim();
    if (!y) throw new Error("Year is required");
    return httpClient.get(ADMIN.HOLIDAYS_BY_YEAR, { params: { year: y }, ...config });
  },

  async importHolidaysById({ year, ids } = {}, config = {}) {
    const y = String(year || "").trim();
    if (!y) throw new Error("Year is required");
    const list = Array.isArray(ids) ? ids : [];
    return httpClient.post(ADMIN.IMPORT_HOLIDAYS_BY_ID, { year: y, ids: list }, config);
  },
};

export default holidayService;

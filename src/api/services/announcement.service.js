// src/api/announcementService.js
import httpClient from '../httpClient';
import { ADMIN, USER } from '../endpoints';
import { paginatedGet } from "../paginatedClient";

const announcementService = {
  /**
   * Fetch all announcements with optional pagination & filters
   * @param {Object} params - Query params (page, limit, search, etc.)
   * @returns {Promise<Object>} - { announcements: [], total, page, limit, ... }
  */

  async getAllAnnouncements(params = {}, config = {}) {
    try {
      const response = await paginatedGet(ADMIN.ANNOUNCEMENTS, params, config);
      return response;
    } catch (error) {
      console.error("Failed to fetch all announcements:", error);
      throw error;
    }
  },

  async getAllUserAnnouncements(params = {}, config = {}) {
    try {
      const response = await paginatedGet(USER.ANNOUNCEMENT, params, config);
      return response;
    } catch (error) {
      console.error("Failed to fetch all announcements:", error);
      throw error;
    }
  },

  /**
   * Get single announcement by ID
   * @param {string|number} id - Announcement ID
   * @returns {Promise<Object>} Announcement details
   */
  async getAnnouncementById(id) {
    if (!id) throw new Error("Announcement ID is required");
    try {
      const response = await httpClient.get(ADMIN.ANNOUNCEMENT(id));
      return response;
    } catch (error) {
      console.error(`Failed to fetch announcement ${id}:`, error);
      throw error;
    }
  },

  /**
   * Create a new announcement
   * @param {Object} data - Announcement payload
   * @returns {Promise<Object>} Created announcement
   */

  async createAnnouncement(data) {
    try {
      const response = await httpClient.post(ADMIN.CREATE_ANNOUNCEMENT, data);
      return response;
    } catch (error) {
      console.error("Failed to create announcement:", error);
      throw error;
    }
  },


  /**
   * Update an existing announcement
   * @param {string|number} id - Announcement ID
   * @param {Object} data - Updated fields
   * @returns {Promise<Object>} Updated announcement
   */


  async updateAnnouncement(id, data) {
    if (!id) throw new Error("Announcement ID is required");
    try {
      const response = await httpClient.put(ADMIN.UPDATE_ANNOUNCEMENT(id), data);
      return response;
    } catch (error) {
      console.error(`Failed to update announcement ${id}:`, error);
      throw error;
    }
  },


  /**
   * Delete an announcement
   * @param {string|number} id - Announcement ID
   * @returns {Promise<Object>} Deletion response
   */
  async deleteAnnouncement(id) {
    if (!id) throw new Error("Announcement ID is required");
    try {
      const response = await httpClient.delete(ADMIN.DELETE_ANNOUNCEMENT(id));
      return response;
    } catch (error) {
      console.error(`Failed to delete announcement ${id}:`, error);
      throw error;
    }
  },

};

export default announcementService;

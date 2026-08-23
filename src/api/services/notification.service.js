import httpClient from '../httpClient';
import { ADMIN } from '../endpoints';
import { paginatedGet } from "../paginatedClient";

const notificationService = {
    async getAllNotifications(params = {}) {
        return httpClient.get(ADMIN.NOTIFICATIONS, { params });
    },

    async markAsRead(id, params = {}) {
        if (!id) return { success: false };
        return httpClient.patch(ADMIN.NOTIFICATION_MARK_AS_READ(id), {}, { params });
    },

    async readAll(params = {}) {
        return httpClient.patch(ADMIN.NOTIFICATION_READ_ALL, {}, { params });
    },

    // Backward-compatible name
    async markAllAsReadNotification(params = {}) {
        return httpClient.get(ADMIN.MARKALLASREAD, { params });
    },

    async getNotificationsPaginated(params = {}, config = {}) {
        return paginatedGet(ADMIN.NOTIFICATIONS, params, config);
    },
};

export default notificationService;

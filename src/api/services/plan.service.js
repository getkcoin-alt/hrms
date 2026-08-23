import httpClient from '../httpClient';
import { SUPER_ADMIN } from '../endpoints';
import { paginatedGet } from "../paginatedClient";

const planService = {
    // List plans with pagination/filtering
    async getPlans(params = {}) {
        return httpClient.get(SUPER_ADMIN.PLANS, { params });
    },

    async getPlansPaginated(params = {}, config = {}) {
        return paginatedGet(SUPER_ADMIN.PLANS, params, config);
    },

    // Get single plan
    async getPlan(id) {
        return httpClient.get(SUPER_ADMIN.GETPlAN(id));
    },

    // Create plan
    async createPlan(payload) {
        return httpClient.post(SUPER_ADMIN.CREATE_PLAN, payload);
    },

    // Update plan
    async updatePlan(id, data) {
        return httpClient.put(SUPER_ADMIN.UPDATEPlAN(id), data);
    },

    // Delete plan
    async deletePlan(id) {
        return httpClient.delete(SUPER_ADMIN.DELETEPlAN(id));
    },

    // Bulk operations
    async bulkDelete(ids) {
        return httpClient.post(`${SUPER_ADMIN.COMPANIES}/bulk-delete`, { ids });
    },
};

export default planService;

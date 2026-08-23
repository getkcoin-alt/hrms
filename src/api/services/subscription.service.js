import httpClient from '../httpClient';
import { SUPER_ADMIN } from '../endpoints';

const subscriptionService = {
    async getPlans(params = {}) {
        return httpClient.get(SUPER_ADMIN.SUBSCRIPTION_PLANS, { params });
    },

    async createPlan(data) {
        return httpClient.post(SUPER_ADMIN.SUBSCRIPTION_PLANS, data);
    },

    async updatePlan(id, data) {
        return httpClient.put(`${SUPER_ADMIN.SUBSCRIPTION_PLANS}/${id}`, data);
    },

    async deletePlan(id) {
        return httpClient.delete(`${SUPER_ADMIN.SUBSCRIPTION_PLANS}/${id}`);
    },

    async getPlanFeatures(planId) {
        return httpClient.get(`${SUPER_ADMIN.SUBSCRIPTION_PLANS}/${planId}/features`);
    },
};

export default subscriptionService;

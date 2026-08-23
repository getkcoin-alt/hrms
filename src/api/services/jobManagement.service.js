import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";

const jobManagementService = {
    async getDashboard() {
        return httpClient.get(ADMIN.JOB_DASHBOARD);
    },

    async createJob(data) {
        return httpClient.post(ADMIN.JOB_CREATE, data, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },

    async getAllJobs(params = {}) {
        return httpClient.get(ADMIN.JOB_GET_ALL, { params });
    },

    async updateJob(id, data) {
        return httpClient.put(ADMIN.JOB_UPDATE(id), data);
    },

    async deleteJob(id) {
        return httpClient.delete(ADMIN.JOB_DELETE(id));
    },

    async getAllApplications(params = {}) {
        return httpClient.get(ADMIN.APP_GET_ALL, { params });
    },

    async updateApplicationStatus(id, data) {
        return httpClient.patch(ADMIN.APP_UPDATE_STATUS(id), data);
    },

    async sendOffer(id, data) {
        return httpClient.post(ADMIN.APP_SEND_OFFER(id), data);
    },
};

export default jobManagementService;

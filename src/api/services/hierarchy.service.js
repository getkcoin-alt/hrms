import httpClient from "../httpClient";

const hierarchyService = {
    // Employee endpoints
    async getMyReportees() {
        return httpClient.get("/user/hierarchy/my-reportees");
    },

    async getMyManager() {
        return httpClient.get("/user/hierarchy/my-manager");
    },

    async getMyHierarchy() {
        return httpClient.get("/user/hierarchy/my-hierarchy");
    },

    // Admin endpoints
    async getAllManagers() {
        return httpClient.get("/admin/hierarchy/managers");
    },

    async getOrgChart() {
        return httpClient.get("/admin/hierarchy/org-chart");
    },

    async assignManager(data) {
        return httpClient.patch("/admin/hierarchy/assign-manager", data);
    },

    async removeManager(data) {
        return httpClient.patch("/admin/hierarchy/remove-manager", data);
    },
};

export default hierarchyService;

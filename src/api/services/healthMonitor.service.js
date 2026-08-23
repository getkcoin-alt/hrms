import httpClient from "../httpClient";
import { ADMIN } from "../endpoints";

const healthMonitorService = {
    async checkHealth(urls) {
        return httpClient.post(ADMIN.HEALTH_CHECK, { urls }, { skipAuth: true });
    },
};

export default healthMonitorService;

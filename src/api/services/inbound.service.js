import { SUPER_ADMIN } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const inboundService = {
    async getRequests(params = {}, config = {}) {
        return paginatedGet(SUPER_ADMIN.INBOUND_REQUESTS, params, config);
    },
};

export default inboundService;
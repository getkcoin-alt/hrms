import httpClient from '../httpClient';
import { SUPER_ADMIN } from '../endpoints';
import { paginatedGet } from "../paginatedClient";

const invoiceService = {
    async getInvoices(params = {}, config = {}) {
        return paginatedGet(SUPER_ADMIN.INVOICES, params, config);
    },

    async createInvoice(data) {
        return httpClient.post(SUPER_ADMIN.ADDINVOICES, data);
    },

    async getInvoice(id) {
        return httpClient.get(`${SUPER_ADMIN.INVOICES}/${id}`);
    },

    async updateInvoice(id, data) {
        return httpClient.put(`${SUPER_ADMIN.INVOICES}/${id}`, data);
    },

    async exportInvoicePdf() {
        return httpClient.get(SUPER_ADMIN.GENERATE_INVOICE_PDF, {
            responseType: "blob",
            headers: {
                Accept: "application/pdf",
            },
            showErrorToast: false,
            showSuccessToast: false,
        });
    },
};

export default invoiceService;

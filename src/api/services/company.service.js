import httpClient from "../httpClient";
import { SUPER_ADMIN } from "../endpoints";
import { paginatedGet } from "../paginatedClient";

const companyService = {
  // List companies with pagination/filtering
  async getCompanies(params = {}) {
    return httpClient.get(SUPER_ADMIN.COMPANIES, { params });
  },

  async getCompaniesPaginated(params = {}, config = {}) {
    return paginatedGet(SUPER_ADMIN.COMPANIES, params, config);
  },

  async exportToPdf(fromDate, endDate) {
    if (!fromDate || !endDate) {
      throw new Error("Both fromDate and endDate are required");
    }

    const res = httpClient.get(SUPER_ADMIN.EXPORT_PDF(fromDate, endDate));

    return res;
  },

  // Get single company
  async getCompany(id) {
    return httpClient.get(SUPER_ADMIN.COMPANY(id));
  },

  // Create company
  async createCompany(payload) {
    return httpClient.post(SUPER_ADMIN.CREATE_COMPANY, payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Get country
  async getCountry() {
    return httpClient.get(SUPER_ADMIN.ALLCOUNTRY);
  },

  // Get currency by country
  async getCurrencyByCountry(company) {
    return httpClient.get(SUPER_ADMIN.CURRENCY(company));
  },

  // Update company
  async updateCompanyPlan(id, data) {
    return httpClient.put(SUPER_ADMIN.UPDATECOMPANYPLAN(id), data);
  },

  // Update company
  async updateCompany(id, data) {
    return httpClient.put(SUPER_ADMIN.UPDATECOMPANY(id), data);
  },

  // Delete company
  async deleteCompany(id) {
    return httpClient.delete(SUPER_ADMIN.DELETE_COMPANY(id));
  },

  // Bulk operations
  async bulkDelete(ids) {
    return httpClient.post(`${SUPER_ADMIN.COMPANIES}/bulk-delete`, { ids });
  },
};

export default companyService;

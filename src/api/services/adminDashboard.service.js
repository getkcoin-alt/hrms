// // src/api/dashboardService.js
// import httpClient from '../httpClient';
// import { ADMIN } from '../endpoints';

// const adminDashboardService = {
//   async getDashboard() {
//     try {
//       const response = await httpClient.get(ADMIN.DASHBOARD);
//       return response.data || {};
//     } catch (error) {
//       console.error("Dashboard API failed:", error);
//       return {};
//     }
//   },

//   async MySubscription() {
//     try {
//       const response = await httpClient.get(ADMIN.MYSUBSCRIPTION);
//       return response || {};
//     } catch (error) {
//       console.error("My Subscription API failed:", error);
//       return {};
//     }
//   },

//   async GenerateInvoicePdf() {
//     try {
//       const response = await httpClient.get(ADMIN.GENERATE_INVOICE_PDF);
//       return response || {};
//     } catch (error) {
//       console.error("Generate Invoice Pdf API failed:", error);
//       return {};
//     }
//   }
// };

// export default adminDashboardService;


// src/api/dashboardService.js
// src/api/dashboardService.js
import httpClient from '../httpClient';
import { ADMIN } from '../endpoints';

const adminDashboardService = {
  async getDashboard() {
    try {
      const response = await httpClient.get(ADMIN.DASHBOARD);
      return response.data || {};
    } catch (error) {
      console.error("Dashboard API failed:", error);
      return {};
    }
  },

  async MySubscription() {
    try {
      const response = await httpClient.get(ADMIN.MYSUBSCRIPTION);
      return response || {};
    } catch (error) {
      console.error("My Subscription API failed:", error);
      return {};
    }
  },

  async GenerateInvoicePdf() {
    try {
      const response = await httpClient.get(ADMIN.GENERATE_INVOICE_PDF);
      return response || {};
    } catch (error) {
      console.error("Generate Invoice Pdf API failed:", error);
      return {};
    }
  },

  async DownloadInvoice() {
    try {
      const response = await httpClient.get(ADMIN.DOWNLOAD_INVOICE, { showSuccessToast: false });
      return response || {};
    } catch (error) {
      console.error("Download Invoice API failed:", error);
      throw error;
    }
  },
};

export default adminDashboardService;

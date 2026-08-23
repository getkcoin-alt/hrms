import httpClient from '../httpClient';
import { ADMIN, SUPER_ADMIN, USER } from '../endpoints';

export const dashboardService = {
  async getDashboard(month, year) {
    // Optional: agar year/month nahi diye to default current year/month bhej sakte ho
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month || new Date().getMonth() + 1;

    const params = {
      year: currentYear,
      month: currentMonth,
    };

    try {
      const response = await httpClient.get(SUPER_ADMIN.DASHBOARD, { params });
      return response;
    } catch (error) {
      console.error("Dashboard API error:", error);
      throw error;
    }
  },
};

export const admindashboardService = {
    async getDashboard() {
        return httpClient.get(ADMIN.DASHBOARD);
    },
};

export const userdashboardService = {
    async getDashboard() {
        return httpClient.get(USER.DASHBOARD);
    },
};

export default dashboardService;

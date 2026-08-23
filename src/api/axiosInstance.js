// src/api/axiosInstance.js
import axios from "axios";
import { API_BASE_URL } from "../config/runtime";

// Create axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Flag to prevent multiple modals
let isSessionExpiredModalShown = false;

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isSessionExpiredModalShown) {
      isSessionExpiredModalShown = true;

      // Show modal (we'll handle this via event or context)
      // For simplicity, we can use window event or context - here we use a custom event
      window.dispatchEvent(new Event("session-expired"));

      // Optional: clear token immediately
      localStorage.removeItem("token");
      // If using redux → store.dispatch(logout());
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;

// authService.js - improved & cleaned version
import httpClient from "../httpClient";
import { AUTH } from "../endpoints";
// authService.js (top pe import axios)
import axios from "axios";
import { toastAPI } from "../../services/toastBridge";

// Reset password ke liye fresh instance (no interceptors)
const resetAxios = axios.create({
  baseURL: httpClient.defaults.baseURL, // same base URL jo tumhara httpClient use kar raha hai
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

const authService = {
  // ────────────────────────────────────────────────
  // Login - Password
  // ────────────────────────────────────────────────
  async login(credentials) {
    const res = await httpClient.post(AUTH.LOGIN, credentials, {
      skipAuth: true,
      showSuccessToast: false,
    });
    return res;
  },

  // ────────────────────────────────────────────────
  // Login - OTP flow
  // ────────────────────────────────────────────────
  async sendLoginOTP(payload) {
    return httpClient.post(AUTH.SEND_LOGIN_OTP, payload, {
      skipAuth: true,
      showSuccessToast: false,
    });
  },

  async verifyLoginOTP(payload) {
    const res = await httpClient.post(AUTH.VERIFY_LOGIN_OTP, payload, {
      skipAuth: true,
      showSuccessToast: false,
    });

    return res;
  },

  // ────────────────────────────────────────────────
  // Forgot Password / Reset Password flow
  // ────────────────────────────────────────────────
  async sendResetPasswordOTP(payload) {
    return httpClient.post(AUTH.FORGET_PASSWORD, payload, {
      skipAuth: true,
      showSuccessToast: true,
    });
  },

  async resetPassword(payload, resetToken) {
    // console.log("Reset Token:", resetToken); // confirm

    try {
      const res = await resetAxios.post(AUTH.SET_NEW_PASS, payload, {
        headers: {
          Authorization: `Bearer ${resetToken}`,
        },
        showSuccessToast: true, // agar toast chahiye
      });

      // console.log("Reset API Response:", res.data); // debug

      return res.data; // ya res as per need
    } catch (error) {
      console.error("Reset password error:", error.response?.data || error);
      throw error;
    }
  },

  async verifyResetOTP(payload) {
    return httpClient.post(AUTH.VERIFY_OTP, payload, {
      skipAuth: true,
      showSuccessToast: false,
    });
  },

  // async resetPassword(payload, resetToken) {
  //   const res = await httpClient.post(AUTH.SET_NEW_PASS, payload, {
  //     skipAuth: true, // normal auth skip
  //     showSuccessToast: true,
  //     headers: {
  //       Authorization: `Bearer ${resetToken}`, // ← yeh zaroori hai
  //     },
  //   });

  //   return res;
  // },

  // ────────────────────────────────────────────────
  // Other methods
  // ────────────────────────────────────────────────
  async logout() {
    try {
      await httpClient.post(AUTH.LOGOUT);
    } catch (err) {
      toastAPI.error(err.response.data.message);
      // console.warn("Logout API failed, clearing local token anyway");
    }
    localStorage.removeItem("token");
  },

  async getProfile() {
    return httpClient.get(AUTH.PROFILE);
  },

  isAuthenticated() {
    return !!localStorage.getItem("token");
  },
};

export default authService;

// import axios from "axios";
// import { toastAPI } from "../services/toastBridge";
// import { API_BASE_URL } from "./endpoints";
// import { transformDatesToDMY } from "../utils/apiDateTransform";

// const encodeQuery = (value) => encodeURIComponent(String(value));

// const serializeParamsNoPlus = (params) => {
//   if (!params) return "";
//   if (params instanceof URLSearchParams) return params.toString();

//   const parts = [];

//   const append = (key, value) => {
//     if (value === undefined || value === null) return;
//     parts.push(`${encodeQuery(key)}=${encodeQuery(value)}`);
//   };

//   const build = (prefix, value) => {
//     if (value === undefined || value === null) return;
//     if (value instanceof Date) {
//       append(prefix, value.toISOString());
//       return;
//     }
//     if (Array.isArray(value)) {
//       value.forEach((v) => build(`${prefix}[]`, v));
//       return;
//     }
//     if (typeof value === "object") {
//       Object.entries(value).forEach(([k, v]) => build(`${prefix}[${k}]`, v));
//       return;
//     }
//     append(prefix, value);
//   };

//   Object.entries(params).forEach(([key, value]) => build(key, value));
//   return parts.join("&");
// };

// // ────────────────────────────────────────────────
// const httpClient = axios.create({
//   baseURL: API_BASE_URL,
//   timeout: 30000,
//   headers: {
//     "Content-Type": "application/json",
//   },
//   // Prevent spaces being serialized as "+" (backend expects real spaces / %20)
//   paramsSerializer: { serialize: serializeParamsNoPlus },
// });

// // ────────────────────────────────────────────────
// // Request Interceptor
// // ────────────────────────────────────────────────
// httpClient.interceptors.request.use(
//   (config) => {
//     // ─── Loader ─────────────────────────────────────
//     // Loader intentionally disabled; shimmer-based UI should handle loading states.

//     // ─── Skip auth for public endpoints ────────────
//     if (config.skipAuth === true) {
//       // Explicitly remove any Authorization header
//       delete config.headers.Authorization;
//       return config;
//     }

//     // ─── Add token only if exists and not skipped ──
//     const token = localStorage.getItem("token");
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     if (config.params && typeof config.params === "object" && !(config.params instanceof URLSearchParams)) {
//       const wantsPagination =
//         config.preservePaginationParams === true ||
//         config.usePagination === true ||
//         config.params.__paginate === true;

//       if (config.params.__paginate === true) {
//         const { __paginate: _paginate, ...rest } = config.params;
//         config.params = rest;
//       }

//       if (!wantsPagination) {
//         // Remove pagination params globally to always fetch full datasets
//         const { page: _page, limit: _limit, ...rest } = config.params;
//         config.params = rest;
//       }
//     }

//     // Retry tracking
//     config._retryCount = config._retryCount ?? 0;

//     // Normalize dates in request payloads (forms) to dd/MM/yyyy (no time)
//     const method = config.method?.toLowerCase() || "get";
//     const isGet = method === "get";
//     if (!isGet) {
//       if (config.data && typeof config.data === "object") {
//         config.data = transformDatesToDMY(config.data);
//       }
//       if (
//         config.params &&
//         typeof config.params === "object" &&
//         !(config.params instanceof URLSearchParams)
//       ) {
//         config.params = transformDatesToDMY(config.params);
//       }
//     }

//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

// // ────────────────────────────────────────────────
// // Response Interceptor
// // ────────────────────────────────────────────────
// httpClient.interceptors.response.use(
//   (response) => {

//     const method = response.config.method?.toLowerCase();
//     const isGet = method === "get";

//     // Show success toast only for non-GET unless forced
//     const shouldShowSuccess =
//       response.config.showSuccessToast === true ||
//       (response.config.showSuccessToast !== false && !isGet);

//     if (shouldShowSuccess) {
//       const msg = response.data?.message || "Operation successful";
//       toastAPI.success(msg);
//     }

//     return response.data;
//   },

//   async (error) => {
//     const config = error.config;

//     // ─── Handle 401 - Unauthorized / Expired ───────
//     if (error.response?.status === 401) {
//       // Prevent multiple triggers
//       if (!config._sessionExpiredHandled) {
//         config._sessionExpiredHandled = true;
//         localStorage.removeItem("token");
//         window.dispatchEvent(new Event("session-expired"));
//       }
//     }

//     // ─── Retry logic ─────────────────────────────────
//     // Only GET requests retry once. No retries for POST/PUT/PATCH.
//     const method = config?.method?.toLowerCase() || "get";
//     const isGet = method === "get";
//     const isRetryable =
//       isGet &&
//       config._retryCount < 1 &&
//       !config.noRetry &&
//       (error.code === "ECONNABORTED" ||
//         !error.response ||
//         [500, 502, 503, 504].includes(error.response?.status));

//     if (isRetryable) {
//       config._retryCount += 1;
//       // console.warn(
//       //   `[HTTP] Retrying GET ${config.url} (${config._retryCount}/1)`,
//       // );
//       await new Promise((r) => setTimeout(r, 800 + config._retryCount * 400));
//       return httpClient(config);
//     }

//     // ─── Error handling & toast ─────────────────────
//     const message = extractErrorMessage(error);

//     console.error(
//       "[HTTP] Request failed",
//       {
//         method: config?.method,
//         url: config?.url,
//         status: error.response?.status,
//         message,
//       },
//       error,
//     );

//     if (!config.silent && config.showErrorToast !== false) {
//       toastAPI.error(message);
//     }

//     return Promise.reject(error);
//   }
// );

// // ────────────────────────────────────────────────
// // Error message extractor (unchanged, but cleaned)
// // ────────────────────────────────────────────────
// function extractErrorMessage(error) {
//   if (!error.response) {
//     if (error.code === "ECONNABORTED") return "Request timed out";
//     if (error.message?.includes("Network")) return "Network error - server unreachable";
//     return "Cannot connect to server";
//   }

//   const { status, data } = error.response;

//   if (data?.message) return data.message;
//   if (data?.errors) {
//     const err = Array.isArray(data.errors) ? data.errors[0] : Object.values(data.errors)[0];
//     return Array.isArray(err) ? err[0] : err;
//   }

//   if (status === 401) return "Session expired. Please login again.";
//   if (status === 403) return "Access denied.";
//   if (status === 404) return "Resource not found.";
//   if (status === 409) return "Conflict - resource already exists.";
//   if (status >= 500) return "Server error - please try later.";

//   return "Something went wrong";
// }

// export default httpClient;


import axios from "axios";
import { toastAPI } from "../services/toastBridge";
import { API_BASE_URL } from "./endpoints";
import { transformDatesToDMY } from "../utils/apiDateTransform";

const encodeQuery = (value) => encodeURIComponent(String(value));

const serializeParamsNoPlus = (params) => {
  if (!params) return "";
  if (params instanceof URLSearchParams) return params.toString();

  const parts = [];

  const append = (key, value) => {
    if (value === undefined || value === null) return;
    parts.push(`${encodeQuery(key)}=${encodeQuery(value)}`);
  };

  const build = (prefix, value) => {
    if (value === undefined || value === null) return;
    if (value instanceof Date) {
      append(prefix, value.toISOString());
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((v) => build(`${prefix}[]`, v));
      return;
    }
    if (typeof value === "object") {
      Object.entries(value).forEach(([k, v]) => build(`${prefix}[${k}]`, v));
      return;
    }
    append(prefix, value);
  };

  Object.entries(params).forEach(([key, value]) => build(key, value));
  return parts.join("&");
};

// ────────────────────────────────────────────────
const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
  // Prevent spaces being serialized as "+" (backend expects real spaces / %20)
  paramsSerializer: { serialize: serializeParamsNoPlus },
});

// ────────────────────────────────────────────────
// Request Interceptor
// ────────────────────────────────────────────────
httpClient.interceptors.request.use(
  (config) => {
    // ─── Loader ─────────────────────────────────────
    // Loader intentionally disabled; shimmer-based UI should handle loading states.

    // ─── Skip auth for public endpoints ────────────
    if (config.skipAuth === true) {
      // Explicitly remove any Authorization header
      delete config.headers.Authorization;
      return config;
    }

    // ─── Add token only if exists and not skipped ──
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.params && typeof config.params === "object" && !(config.params instanceof URLSearchParams)) {
      const wantsPagination =
        config.preservePaginationParams === true ||
        config.usePagination === true ||
        config.params.__paginate === true;

      if (config.params.__paginate === true) {
        const { __paginate: _paginate, ...rest } = config.params;
        config.params = rest;
      }

      if (!wantsPagination) {
        // Remove pagination params globally to always fetch full datasets
        const { page: _page, limit: _limit, ...rest } = config.params;
        config.params = rest;
      }
    }

    // Retry tracking
    config._retryCount = config._retryCount ?? 0;

    // Normalize dates in request payloads (forms) to dd/MM/yyyy (no time)
    const method = config.method?.toLowerCase() || "get";
    const isGet = method === "get";
    if (!isGet) {
      if (config.data && typeof config.data === "object") {
        config.data = transformDatesToDMY(config.data);
      }
      if (
        config.params &&
        typeof config.params === "object" &&
        !(config.params instanceof URLSearchParams)
      ) {
        config.params = transformDatesToDMY(config.params);
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ────────────────────────────────────────────────
// Response Interceptor
// ────────────────────────────────────────────────
httpClient.interceptors.response.use(
  (response) => {

    const method = response.config.method?.toLowerCase();
    const isGet = method === "get";

    // Show success toast only for non-GET unless forced
    const shouldShowSuccess =
      response.config.showSuccessToast === true ||
      (response.config.showSuccessToast !== false && !isGet);

    if (shouldShowSuccess) {
      const msg = response.data?.message || "Operation successful";
      toastAPI.success(msg);
    }

    return response.data;
  },

  async (error) => {
    const config = error.config;

    // ─── Handle 401 - Unauthorized / Expired ───────
    if (error.response?.status === 401) {
      // Prevent multiple triggers
      if (!config._sessionExpiredHandled) {
        config._sessionExpiredHandled = true;
        localStorage.removeItem("token");
        window.dispatchEvent(new Event("session-expired"));
      }
    }

    // ─── Retry logic ─────────────────────────────────
    // Only GET requests retry once. No retries for POST/PUT/PATCH.
    const method = config?.method?.toLowerCase() || "get";
    const isGet = method === "get";
    const isRetryable =
      isGet &&
      config._retryCount < 1 &&
      !config.noRetry &&
      (error.code === "ECONNABORTED" ||
        !error.response ||
        [500, 502, 503, 504].includes(error.response?.status));

    if (isRetryable) {
      config._retryCount += 1;
      // console.warn(
      //   `[HTTP] Retrying GET ${config.url} (${config._retryCount}/1)`,
      // );
      await new Promise((r) => setTimeout(r, 800 + config._retryCount * 400));
      return httpClient(config);
    }

    // ─── Error handling & toast ─────────────────────
    const message = extractErrorMessage(error);

    console.error(
      "[HTTP] Request failed",
      {
        method: config?.method,
        url: config?.url,
        status: error.response?.status,
        message,
      },
      error,
    );

    if (!config.silent && config.showErrorToast !== false) {
      toastAPI.error(message);
    }

    // Ensure error.response.data.message always exists to prevent crashes
    // (59+ call sites use err.response.data.message without null checks)
    if (!error.response) {
      error.response = { status: 0, data: { message, success: false } };
    } else if (!error.response.data) {
      error.response.data = { message, success: false };
    } else if (!error.response.data.message) {
      error.response.data.message = message;
    }

    return Promise.reject(error);
  }
);

// ────────────────────────────────────────────────
// Error message extractor (unchanged, but cleaned)
// ────────────────────────────────────────────────
function extractErrorMessage(error) {
  if (!error.response) {
    if (error.code === "ECONNABORTED") return "Request timed out";
    if (error.message?.includes("Network")) return "Network error - server unreachable";
    return "Cannot connect to server";
  }

  const { status, data } = error.response;

  if (data?.message) return data.message;
  if (data?.errors) {
    const err = Array.isArray(data.errors) ? data.errors[0] : Object.values(data.errors)[0];
    return Array.isArray(err) ? err[0] : err;
  }

  if (status === 401) return "Session expired. Please login again.";
  if (status === 403) return "Access denied.";
  if (status === 404) return "Resource not found.";
  if (status === 409) return "Conflict - resource already exists.";
  if (status >= 500) return "Server error - please try later.";

  return "Something went wrong";
}

export default httpClient;

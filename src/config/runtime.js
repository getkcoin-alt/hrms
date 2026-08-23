const standaloneFlag = String(
  import.meta.env.VITE_STANDALONE_MODE ?? "true",
).toLowerCase();

export const STANDALONE_MODE = standaloneFlag !== "false";
export const API_BASE_URL = "/api";

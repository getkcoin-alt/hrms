import httpClient from "./httpClient";

export const DEFAULT_PAGINATION_LIMIT = 10;

const clampPositiveInt = (value, fallback) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  const i = Math.trunc(n);
  if (i <= 0) return fallback;
  return i;
};

/**
 * GET helper that preserves `page` + `limit` through the httpClient interceptor.
 * Use this for table/list APIs only (not dropdown datasets).
 */
export const paginatedGet = (url, params = {}, config = {}) => {
  const page = clampPositiveInt(params.page, 1);
  const limit = clampPositiveInt(params.limit, DEFAULT_PAGINATION_LIMIT);
  const { page: _page, limit: _limit, ...rest } = params || {};

  return httpClient.get(url, {
    ...config,
    params: {
      ...rest,
      page,
      limit,
    },
    usePagination: true,
  });
};


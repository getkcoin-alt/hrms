import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SmartCacheContext } from "../context/SmartCacheContext";
import { toastAPI } from "../services/toastBridge";

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const mergeData = (prevData, nextData, idKey) => {
  if (Object.is(prevData, nextData)) return prevData;

  if (Array.isArray(nextData)) {
    if (!Array.isArray(prevData)) return nextData;
    if (nextData.length === 0 && prevData.length === 0) return prevData;

    const nextHasIds = nextData.some(
      (item) => isPlainObject(item) && item[idKey] != null,
    );

    const prevHasIds = prevData.some(
      (item) => isPlainObject(item) && item[idKey] != null,
    );

    if (nextHasIds || prevHasIds) {
      const prevById = new Map();
      prevData.forEach((item) => {
        if (isPlainObject(item) && item[idKey] != null) {
          prevById.set(item[idKey], item);
        }
      });

      let changed = prevData.length !== nextData.length;
      const merged = nextData.map((item, index) => {
        const previousAtIndex = prevData[index];
        if (isPlainObject(item) && item[idKey] != null) {
          const previous = prevById.get(item[idKey]);
          const mergedItem = mergeData(previous, item, idKey);
          if (mergedItem !== previousAtIndex) {
            changed = true;
          }
          return mergedItem;
        }

        const mergedItem = mergeData(previousAtIndex, item, idKey);
        if (mergedItem !== previousAtIndex) {
          changed = true;
        }
        return mergedItem;
      });

      return changed ? merged : prevData;
    }

    let changed = prevData.length !== nextData.length;
    const merged = nextData.map((item, index) => {
      const mergedItem = mergeData(prevData[index], item, idKey);
      if (mergedItem !== prevData[index]) {
        changed = true;
      }
      return mergedItem;
    });

    return changed ? merged : prevData;
  }

  if (isPlainObject(nextData) && isPlainObject(prevData)) {
    const nextKeys = Object.keys(nextData);
    const prevKeys = Object.keys(prevData);
    let changed = nextKeys.length !== prevKeys.length;
    const merged = {};

    for (const key of nextKeys) {
      const mergedValue = mergeData(prevData[key], nextData[key], idKey);
      merged[key] = mergedValue;
      if (mergedValue !== prevData[key]) {
        changed = true;
      }
    }

    return changed ? merged : prevData;
  }

  return nextData;
};

const resolveResult = (result, select) => {
  const picked = typeof select === "function" ? select(result) : result;
  return picked ?? null;
};

const normalizeArgs = (pageKeyOrConfig, fetcherArg, optionsArg) => {
  if (typeof pageKeyOrConfig === "object" && pageKeyOrConfig !== null) {
    return {
      pageKey: pageKeyOrConfig.pageKey,
      fetcher: pageKeyOrConfig.fetcher,
      idKey: pageKeyOrConfig.idKey ?? "_id",
      enabled: pageKeyOrConfig.enabled ?? true,
      minFetchInterval: pageKeyOrConfig.minFetchInterval ?? 15000,
      showBackgroundError: pageKeyOrConfig.showBackgroundError ?? false,
      select: pageKeyOrConfig.select,
    };
  }

  return {
    pageKey: pageKeyOrConfig,
    fetcher: fetcherArg,
    idKey: optionsArg?.idKey ?? "_id",
    enabled: optionsArg?.enabled ?? true,
    minFetchInterval: optionsArg?.minFetchInterval ?? 15000,
    showBackgroundError: optionsArg?.showBackgroundError ?? false,
    select: optionsArg?.select,
  };
};

export default function useSmartFetch(pageKeyOrConfig, fetcherArg, optionsArg = {}) {
  const {
    pageKey,
    fetcher,
    idKey,
    enabled,
    minFetchInterval,
    showBackgroundError,
    select,
  } = normalizeArgs(pageKeyOrConfig, fetcherArg, optionsArg);

  const context = useContext(SmartCacheContext);
  if (!context) {
    throw new Error("useSmartFetch must be used within SmartCacheProvider");
  }

  const { cache, setCacheEntry } = context;
  const cacheEntry = cache[pageKey];
  const cachedData = cacheEntry?.data ?? null;
  const lastFetched = cacheEntry?.lastFetched ?? 0;

  const [loading, setLoading] = useState(enabled && cachedData == null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const inFlightRef = useRef(false);

  const writeCache = useCallback(
    (nextData) => {
      setCacheEntry(pageKey, (prevEntry) => {
        const prevData = prevEntry?.data ?? null;
        const merged = mergeData(prevData, nextData, idKey);
        const nextEntry = {
          data: merged === prevData ? prevData : merged,
          lastFetched: Date.now(),
        };
        return nextEntry;
      });
    },
    [idKey, pageKey, setCacheEntry],
  );

  const runFetch = useCallback(
    async ({ background = false } = {}) => {
      if (!enabled || !pageKey || typeof fetcher !== "function" || inFlightRef.current) {
        return cachedData ?? null;
      }

      inFlightRef.current = true;
      if (background) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const result = await fetcher();
        const nextData = resolveResult(result, select);
        writeCache(nextData);
        setError(null);
        return nextData;
      } catch (err) {
        setError(err);
        const message =
          err?.response?.data?.message || err?.message || "Failed to fetch data";
        if (!background || showBackgroundError) {
          toastAPI.error(message);
        }
        return cachedData ?? null;
      } finally {
        inFlightRef.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [cachedData, enabled, fetcher, pageKey, select, showBackgroundError, writeCache],
  );

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    if (cachedData == null) {
      runFetch();
      return;
    }

    const now = Date.now();
    if (now - lastFetched >= minFetchInterval) {
      runFetch({ background: true });
    }
  }, [cachedData, enabled, lastFetched, minFetchInterval, runFetch]);

  const data = useMemo(() => cachedData, [cachedData]);

  return {
    data,
    loading,
    refreshing,
    error,
    refetch: runFetch,
    setData: writeCache,
  };
}

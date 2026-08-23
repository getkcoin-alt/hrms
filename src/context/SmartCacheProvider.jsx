// // import React, { useCallback, useMemo, useState } from "react";
// // import { SmartCacheContext } from "./SmartCacheContext";

// // export default function SmartCacheProvider({ children }) {
// //   const [cache, setCache] = useState({});

// //   const setCacheEntry = useCallback((key, updater) => {
// //     setCache((prev) => {
// //       const previousEntry = prev[key];
// //       const nextEntry =
// //         typeof updater === "function" ? updater(previousEntry) : updater;
// //       if (nextEntry === previousEntry) return prev;
// //       return { ...prev, [key]: nextEntry };
// //     });
// //   }, []);

// //   const value = useMemo(
// //     () => ({
// //       cache,
// //       setCacheEntry,
// //     }),
// //     [cache, setCacheEntry],
// //   );

// //   return (
// //     <SmartCacheContext.Provider value={value}>
// //       {children}
// //     </SmartCacheContext.Provider>
// //   );
// // }


// import React, { useCallback, useMemo, useState } from "react";
// import { SmartCacheContext } from "./SmartCacheContext";

// export default function SmartCacheProvider({ children }) {
//   const [cache, setCache] = useState({});

//   const setCacheEntry = useCallback((key, updater) => {
//     setCache((prev) => {
//       const previousEntry = prev[key];
//       const nextEntry =
//         typeof updater === "function" ? updater(previousEntry) : updater;
//       if (nextEntry === previousEntry) return prev;
//       return { ...prev, [key]: nextEntry };
//     });
//   }, []);

//   const clearCache = useCallback((key) => {
//     setCache((prev) => {
//       if (key) {
//         if (!(key in prev)) return prev;
//         const { [key]: _, ...rest } = prev;
//         return rest;
//       }
//       return {};
//     });
//   }, []);

//   const value = useMemo(
//     () => ({
//       cache,
//       setCacheEntry,
//       clearCache,
//     }),
//     [cache, setCacheEntry, clearCache],
//   );

//   return (
//     <SmartCacheContext.Provider value={value}>
//       {children}
//     </SmartCacheContext.Provider>
//   );
// }

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SmartCacheContext } from "./SmartCacheContext";

const STORAGE_KEY = "hrms-smart-cache";
const MAX_CACHE_SIZE = 500 * 1024; // 500KB max for localStorage

// Load persisted cache from localStorage on startup
function loadPersistedCache() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

// Persist cache to localStorage (debounced)
function persistCache(cache) {
  try {
    const json = JSON.stringify(cache);
    // Don't persist if too large (prevents localStorage quota errors)
    if (json.length > MAX_CACHE_SIZE) return;
    localStorage.setItem(STORAGE_KEY, json);
  } catch { /* quota exceeded or other error — skip silently */ }
}

export default function SmartCacheProvider({ children }) {
  const [cache, setCache] = useState(loadPersistedCache);
  const persistTimerRef = useRef(null);

  // Debounced persist to localStorage on cache changes
  useEffect(() => {
    clearTimeout(persistTimerRef.current);
    persistTimerRef.current = setTimeout(() => persistCache(cache), 1000);
    return () => clearTimeout(persistTimerRef.current);
  }, [cache]);

  const setCacheEntry = useCallback((key, updater) => {
    setCache((prev) => {
      const previousEntry = prev[key];
      const nextEntry =
        typeof updater === "function" ? updater(previousEntry) : updater;
      if (nextEntry === previousEntry) return prev;
      return { ...prev, [key]: nextEntry };
    });
  }, []);

  const clearCache = useCallback((key) => {
    setCache((prev) => {
      if (key) {
        if (!(key in prev)) return prev;
        const { [key]: _, ...rest } = prev;
        return rest;
      }
      return {};
    });
    // Also clear persisted cache
    try {
      if (key) {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          delete parsed[key];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch { /* */ }
  }, []);

  const value = useMemo(
    () => ({
      cache,
      setCacheEntry,
      clearCache,
    }),
    [cache, setCacheEntry, clearCache],
  );

  return (
    <SmartCacheContext.Provider value={value}>
      {children}
    </SmartCacheContext.Provider>
  );
}

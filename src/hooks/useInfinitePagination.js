// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { toastAPI } from "../services/toastBridge";

// const isAbortError = (error) =>
//   error?.name === "CanceledError" ||
//   error?.name === "AbortError" ||
//   error?.code === "ERR_CANCELED";

// /**
//  * Generic paginated infinite loader.
//  *
//  * `fetchPage` must return an object like:
//  *   { items: any[], total?: number, hasMore?: boolean }
//  *
//  * Defaults:
//  * - initial page = 1
//  * - pageSize = 10
//  * - hasMore heuristic: `items.length === pageSize` when `hasMore/total` not provided
//  */
// export default function useInfinitePagination({
//   enabled = true,
//   pageSize = 10,
//   fetchPage,
//   resetDeps = [],
//   onError,
// } = {}) {
//   const [items, setItems] = useState([]);
//   const [page, setPage] = useState(1);
//   const [hasMore, setHasMore] = useState(true);
//   const [loadingInitial, setLoadingInitial] = useState(false);
//   const [loadingMore, setLoadingMore] = useState(false);

//   const inFlightRef = useRef(false);
//   const abortRef = useRef(null);
//   const mountedRef = useRef(true);
//   const itemsCountRef = useRef(0);

//   useEffect(() => {
//     itemsCountRef.current = items.length;
//   }, [items.length]);

//   const reset = useCallback(() => {
//     abortRef.current?.abort?.();
//     abortRef.current = null;
//     inFlightRef.current = false;
//     setItems([]);
//     setPage(1);
//     setHasMore(true);
//     setLoadingInitial(false);
//     setLoadingMore(false);
//   }, []);

//   const loadNext = useCallback(async () => {
//     if (!enabled || typeof fetchPage !== "function") return;
//     if (inFlightRef.current) return;
//     if (!hasMore) return;

//     inFlightRef.current = true;
//     const isFirstPage = page === 1 && items.length === 0;
//     if (isFirstPage) setLoadingInitial(true);
//     else setLoadingMore(true);

//     const controller = new AbortController();
//     abortRef.current?.abort?.();
//     abortRef.current = controller;

//     try {
//       const result = await fetchPage({
//         page,
//         pageSize,
//         signal: controller.signal,
//       });

//       if (!mountedRef.current) return;

//       // const nextItems = Array.isArray(result?.items) ? result.items : [];
//       // setItems((prev) => prev.concat(nextItems));
//       const isError = result?.error === true;

//       if (isError) {
//         setHasMore(false); // 🛑 STOP LOOP
//         return;
//       }

//       const nextItems = Array.isArray(result?.items) ? result.items : [];

//       // ✅ Reset items on first page
//       setItems((prev) => (page === 1 ? nextItems : prev.concat(nextItems)));

//       const explicitHasMore =
//         typeof result?.hasMore === "boolean" ? result.hasMore : null;

//       // const derivedHasMore =
//       //   explicitHasMore ??
//       //   (typeof result?.total === "number"
//       //     ? itemsCountRef.current + nextItems.length < result.total
//       //     : nextItems.length === pageSize);

//       let derivedHasMore;

//       if (typeof explicitHasMore === "boolean") {
//         derivedHasMore = explicitHasMore;
//       } else if (typeof result?.total === "number") {
//         derivedHasMore =
//           (page === 1 ? 0 : itemsCountRef.current) + nextItems.length <
//           result.total;
//       } else {
//         derivedHasMore = nextItems.length === pageSize;
//       }

//       // 🛑 IMPORTANT: empty result = no more pages
//       if (nextItems.length === 0) {
//         derivedHasMore = false;
//       }

//       setHasMore(Boolean(derivedHasMore));
//       setPage((prev) => prev + 1);
//     } catch (error) {
//       if (!mountedRef.current) return;
//       if (isAbortError(error)) return;

//       if (typeof onError === "function") {
//         onError(error);
//       } else {
//         const message =
//           error?.response?.data?.message || error?.message || "Failed to load data";
//         toastAPI.error(message);
//       }
//     } finally {
//       inFlightRef.current = false;
//       if (mountedRef.current) {
//         setLoadingInitial(false);
//         setLoadingMore(false);
//       }
//     }
//   }, [enabled, fetchPage, hasMore, items.length, onError, page, pageSize]);

//   useEffect(() => {
//     mountedRef.current = true;
//     return () => {
//       mountedRef.current = false;
//       abortRef.current?.abort?.();
//       abortRef.current = null;
//     };
//   }, []);

//   useEffect(() => {
//     if (!enabled) return;
//     reset();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, resetDeps);

//   useEffect(() => {
//     if (!enabled) return;
//     if (items.length > 0) return;
//     loadNext();
//   }, [enabled, items.length, loadNext]);

//   return useMemo(
//     () => ({
//       items,
//       page,
//       pageSize,
//       hasMore,
//       loadingInitial,
//       loadingMore,
//       loadMore: loadNext,
//       reset,
//       setItems,
//     }),
//     [
//       hasMore,
//       items,
//       loadNext,
//       loadingInitial,
//       loadingMore,
//       page,
//       pageSize,
//       reset,
//     ],
//   );
// }



import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toastAPI } from "../services/toastBridge";

const isAbortError = (error) =>
  error?.name === "CanceledError" ||
  error?.name === "AbortError" ||
  error?.code === "ERR_CANCELED";

export default function useInfinitePagination({
  enabled = true,
  pageSize = 10,
  fetchPage,
  resetDeps = [],
  onError,
} = {}) {
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loadingInitial, setLoadingInitial] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Use ref for page to avoid stale closures
  const pageRef = useRef(1);
  const inFlightRef = useRef(false);
  const abortRef = useRef(null);
  const mountedRef = useRef(true);

  const reset = useCallback(() => {
    abortRef.current?.abort?.();
    abortRef.current = null;
    inFlightRef.current = false;
    setItems([]);
    pageRef.current = 1;
    setHasMore(true);
    setLoadingInitial(false);
    setLoadingMore(false);
  }, []);

  const loadNext = useCallback(async () => {
    if (!enabled || typeof fetchPage !== "function") return;
    if (inFlightRef.current) return;
    if (!hasMore) return;

    const currentPage = pageRef.current;

    inFlightRef.current = true;
    if (currentPage === 1) setLoadingInitial(true);
    else setLoadingMore(true);

    const controller = new AbortController();
    abortRef.current?.abort?.();
    abortRef.current = controller;

    try {
      const result = await fetchPage({
        page: currentPage,
        pageSize,
        signal: controller.signal,
      });

      if (!mountedRef.current) return;

      if (result?.error === true) {
        setHasMore(false);
        return;
      }

      const nextItems = Array.isArray(result?.items) ? result.items : [];

      // Replace on first page, concat on subsequent
      if (currentPage === 1) {
        setItems(nextItems);
      } else {
        setItems((prev) => {
          // Deduplicate by id
          const existingIds = new Set(prev.map((item) => item.id || item._id || item.userId));
          const newUnique = nextItems.filter((item) => {
            const id = item.id || item._id || item.userId;
            return !existingIds.has(id);
          });
          return [...prev, ...newUnique];
        });
      }

      // Determine hasMore
      const explicitHasMore =
        typeof result?.hasMore === "boolean" ? result.hasMore : null;

      let derivedHasMore;
      if (typeof explicitHasMore === "boolean") {
        derivedHasMore = explicitHasMore;
      } else if (typeof result?.total === "number") {
        const totalLoaded = currentPage === 1 ? nextItems.length : (currentPage - 1) * pageSize + nextItems.length;
        derivedHasMore = totalLoaded < result.total;
      } else {
        derivedHasMore = nextItems.length === pageSize;
      }

      if (nextItems.length === 0) {
        derivedHasMore = false;
      }

      setHasMore(Boolean(derivedHasMore));
      pageRef.current = currentPage + 1;
    } catch (error) {
      if (!mountedRef.current) return;
      if (isAbortError(error)) return;

      if (typeof onError === "function") {
        onError(error);
      } else {
        const message =
          error?.response?.data?.message || error?.message || "Failed to load data";
        toastAPI.error(message);
      }
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) {
        setLoadingInitial(false);
        setLoadingMore(false);
      }
    }
  }, [enabled, fetchPage, hasMore, onError, pageSize]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort?.();
      abortRef.current = null;
    };
  }, []);

  // Reset when dependencies change
  useEffect(() => {
    if (!enabled) return;
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  // Auto-load first page when items are empty
  useEffect(() => {
    if (!enabled) return;
    if (items.length > 0) return;
    if (inFlightRef.current) return;
    loadNext();
  }, [enabled, items.length, loadNext]);

  return useMemo(
    () => ({
      items,
      page: pageRef.current,
      pageSize,
      hasMore,
      loadingInitial,
      loadingMore,
      loadMore: loadNext,
      reset,
      setItems,
    }),
    [hasMore, items, loadNext, loadingInitial, loadingMore, pageSize, reset],
  );
}

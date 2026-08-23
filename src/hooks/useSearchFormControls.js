import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const isFilled = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  return true;
};

export default function useSearchFormControls({ requiredValues = [], watchValues }) {
  const [searchLocked, setSearchLocked] = useState(false);

  const valuesToWatch = watchValues ?? requiredValues;
  const signature = useMemo(() => JSON.stringify(valuesToWatch ?? []), [valuesToWatch]);
  const prevSignatureRef = useRef(signature);

  useEffect(() => {
    if (prevSignatureRef.current !== signature) {
      prevSignatureRef.current = signature;
      // Any filter change should re-enable Search.
      setSearchLocked(false);
    }
  }, [signature]);

  const isReady = requiredValues.every(isFilled);
  const canSearch = isReady && !searchLocked;
  const canCancel = isReady;

  const isReadyRef = useRef(isReady);
  useEffect(() => {
    isReadyRef.current = isReady;
  }, [isReady]);

  const markSearchSuccess = useCallback(() => {
    // Lock Search after a successful API call until filters change.
    if (isReadyRef.current) {
      setSearchLocked(true);
    }
  }, []);

  const resetSearchLock = useCallback(() => setSearchLocked(false), []);

  return {
    isReady,
    canSearch,
    canCancel,
    searchLocked,
    markSearchSuccess,
    resetSearchLock,
  };
}

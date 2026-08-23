import React, { useMemo, useRef, useState, useEffect } from 'react';
import { registerExternalUiHandler } from '../services/uiBridge';
import { UiContext } from './UiContext.types';

export const UiProvider = ({ children }) => {
    const [loadingCount, setLoadingCount] = useState(0);

    const loadingRef = useRef(loadingCount);

    useEffect(() => {
        loadingRef.current = loadingCount;
    }, [loadingCount]);

    const isGlobalLoading = loadingCount > 0;

    const startLoading = () => {
        setLoadingCount((prev) => Math.max(prev + 1, 1));
    };

    const stopLoading = () => {
        setLoadingCount((prev) => Math.max(prev - 1, 0));
    };

    useEffect(() => {
        registerExternalUiHandler({
            startLoading,
            stopLoading,
            isLoading: () => loadingRef.current > 0,
        });
    }, []);

    const value = useMemo(
        () => ({
            isGlobalLoading,
            startLoading,
            stopLoading,
        }),
        [isGlobalLoading]
    );

    return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
};

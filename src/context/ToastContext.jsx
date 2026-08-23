import React, { useMemo, useRef, useState, useEffect } from 'react';
import { registerExternalToastHandler } from '../services/toastBridge';
import { createToast } from './toast.types';
import { ToastContext } from './ToastContext.types';

export const ToastProvider = ({ children }) => {
    const [successToasts, setSuccessToasts] = useState([]);
    const [errorToasts, setErrorToasts] = useState([]);

    const successRef = useRef(successToasts);
    const errorRef = useRef(errorToasts);

    useEffect(() => {
        successRef.current = successToasts;
    }, [successToasts]);

    useEffect(() => {
        errorRef.current = errorToasts;
    }, [errorToasts]);

    const showToast = (options) => {
        const toast = createToast(options);

        if (!toast.message) return toast;

        if (toast.type === 'error') {
            setErrorToasts((prev) => {
                const exists = prev.some((item) => item.message === toast.message);
                if (exists) return prev;
                return [toast];
            });
        } else if (toast.type === 'success') {
            setSuccessToasts((prev) => {
                const exists = prev.some((item) => item.message === toast.message);
                if (exists) return prev;
                return [toast];
            });
        } else {
            setSuccessToasts([toast]);
        }

        return toast;
    };

    const hideToast = (id, type) => {
        if (!id) return;

        if (type === 'error') {
            setErrorToasts((prev) => prev.filter((t) => t.id !== id));
        } else if (type === 'success') {
            setSuccessToasts((prev) => prev.filter((t) => t.id !== id));
        } else {
            setErrorToasts((prev) => prev.filter((t) => t.id !== id));
            setSuccessToasts((prev) => prev.filter((t) => t.id !== id));
        }
    };

    const clearToasts = (type) => {
        if (!type) {
            setSuccessToasts([]);
            setErrorToasts([]);
            return;
        }
        if (type === 'error') {
            setErrorToasts([]);
        } else if (type === 'success') {
            setSuccessToasts([]);
        }
    };

    useEffect(() => {
        registerExternalToastHandler({
            showToast,
            hideToast,
            clearToasts,
            getState: () => ({
                successToasts: successRef.current,
                errorToasts: errorRef.current,
            }),
        });
    }, []);

    const value = useMemo(
        () => ({
            successToasts,
            errorToasts,
            showToast,
            hideToast,
            clearToasts,
        }),
        [successToasts, errorToasts]
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
        </ToastContext.Provider>
    );
};

let externalToastHandler = null;

export const registerExternalToastHandler = (handler) => {
    externalToastHandler = handler;
};

export const toastAPI = {
    success(message, options = {}) {
        if (!externalToastHandler) return;
        externalToastHandler.showToast({
            type: 'success',
            message,
            ...options,
        });
    },
    error(message, options = {}) {
        if (!externalToastHandler) return;
        externalToastHandler.showToast({
            type: 'error',
            message,
            ...options,
        });
    },
    clear(type) {
        if (!externalToastHandler) return;
        externalToastHandler.clearToasts(type);
    },
};

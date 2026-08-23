let externalUiHandler = null;

export const registerExternalUiHandler = (handler) => {
    externalUiHandler = handler;
};

export const uiAPI = {
    startLoading() {
        if (!externalUiHandler) return;
        externalUiHandler.startLoading();
    },
    stopLoading() {
        if (!externalUiHandler) return;
        externalUiHandler.stopLoading();
    },
    isLoading() {
        return externalUiHandler ? externalUiHandler.isLoading() : false;
    },
};

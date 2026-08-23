export const DEFAULT_AUTO_HIDE = 4000;

export const createToast = (partial) => {
    return {
        id:
            partial.id ||
            `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        message: partial.message || '',
        type: partial.type || 'info',
        autoHideDuration: partial.autoHideDuration || DEFAULT_AUTO_HIDE,
    };
};

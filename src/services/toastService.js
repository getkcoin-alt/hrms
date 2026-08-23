import { toastAPI } from './toastBridge';

const toastService = {
	    showSuccess(message, options = {}) {
	        toastAPI.success(message, options);
	    },
	    showError(message, options = {}) {
	        toastAPI.error(message, options);
	    },
	    clear(type) {
	        toastAPI.clear(type);
	    },
	};

export default toastService;

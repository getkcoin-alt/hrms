import httpClient from "../httpClient";
import { PAYMENT } from "../endpoints";

const paymentService = {
    async selectPlan(data) {
        return httpClient.post(PAYMENT.SELECT_PLAN, data, {
            showSuccessToast: false,
        });
    },

    async verifyPayment(data) {
        return httpClient.post(PAYMENT.VERIFY_PAYMENT, data);
    },
};




export default paymentService;

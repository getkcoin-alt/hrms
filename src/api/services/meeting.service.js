import httpClient from "../httpClient";

const meetingService = {
    async createMeeting(data) {
        return httpClient.post("/meeting/create", data, { showSuccessToast: false });
    },

    async joinMeeting(meetingCode) {
        return httpClient.get(`/meeting/join/${meetingCode}`, { showSuccessToast: false });
    },

    async getMeeting(meetingId) {
        return httpClient.get(`/meeting/${meetingId}`, { showSuccessToast: false });
    },

    async inviteToMeeting(meetingId, userIds) {
        return httpClient.post(`/meeting/${meetingId}/invite`, { userIds });
    },

    async endMeeting(meetingId) {
        return httpClient.post(`/meeting/${meetingId}/end`);
    },
};

export default meetingService;




// import httpClient from "../httpClient";
// import { API_BASE_URL } from "../endpoints";

// const normalizeChatPath = (path) => {
//   if (typeof path !== "string") return path;
//   if (API_BASE_URL?.endsWith("/api") && path.startsWith("/api/")) {
//     return path.slice(4);
//   }
//   return path;
// };

// const noChatSuccessToast = (config) => ({
//   ...(config || {}),
//   showSuccessToast: false,
// });

// const chatService = {
//   searchCompanyUsers(search = "", config = {}) {
//     const url = normalizeChatPath("/api/chat/company-users/");
//     return httpClient.get(url, { params: { search }, ...noChatSuccessToast(config) });
//   },

//   createConversation(payload, config = {}) {
//     const url = normalizeChatPath("/api/chat/create");
//     return httpClient.post(url, payload || {}, noChatSuccessToast(config));
//   },

//   createChat(receiverId, config = {}) {
//     const url = normalizeChatPath("/api/chat/create");
//     return httpClient.post(url, { receiverId }, noChatSuccessToast(config));
//   },

//   listChats(config = {}) {
//     const url = normalizeChatPath("/api/chat/list");
//     return httpClient.get(url, noChatSuccessToast(config));
//   },

//   getMessages(conversationId, { limit = 30, before = null } = {}, config = {}) {
//     const url = normalizeChatPath(`/api/chat/messages/${conversationId}`);
//     const params = { limit };
//     if (before) params.before = before;
//     return httpClient.get(url, { params, ...noChatSuccessToast(config) });
//   },

//   sendMessage({ conversationId, text, files, replyTo }, config = {}) {
//     const url = normalizeChatPath("/api/chat/send");
//     const formData = new FormData();
//     formData.append("conversationId", conversationId);
//     formData.append("text", text ?? "");
//     if (replyTo) formData.append("replyTo", replyTo);
//     if (Array.isArray(files)) {
//       files.forEach((file) => {
//         if (file) formData.append("files", file);
//       });
//     }

//     return httpClient.post(url, formData, {
//       headers: { "Content-Type": "multipart/form-data" },
//       ...noChatSuccessToast(config),
//     });
//   },

//   editMessage({ messageId, text }, config = {}) {
//     const url = normalizeChatPath(`/api/chat/edit/${messageId}`);
//     return httpClient.put(url, { text }, noChatSuccessToast(config));
//   },

//   deleteMessage({ messageId }, config = {}) {
//     const url = normalizeChatPath(`/api/chat/delete/${messageId}`);
//     return httpClient.delete(url, noChatSuccessToast(config));
//   },

//   getGroupMembers(conversationId, config = {}) {
//     const url = normalizeChatPath(`/api/chat/group-members/${conversationId}`);
//     return httpClient.get(url, noChatSuccessToast(config));
//   },

//   addMembers(conversationId, memberIds, config = {}) {
//     const url = normalizeChatPath(`/api/chat/add-members/${conversationId}`);
//     return httpClient.put(url, { members: memberIds }, noChatSuccessToast(config));
//   },

//   clearChat(conversationId, config = {}) {
//     const url = normalizeChatPath(`/api/chat/clear/${conversationId}`);
//     return httpClient.delete(url, noChatSuccessToast(config));
//   },

//   leaveGroup(conversationId, config = {}) {
//     const url = normalizeChatPath(`/api/chat/leave/${conversationId}`);
//     return httpClient.post(url, {}, noChatSuccessToast(config));
//   },
// };

// export default chatService;





import httpClient from "../httpClient";
import { API_BASE_URL } from "../endpoints";

const normalizeChatPath = (path) => {
  if (typeof path !== "string") return path;
  if (API_BASE_URL?.endsWith("/api") && path.startsWith("/api/")) {
    return path.slice(4);
  }
  return path;
};

const noChatSuccessToast = (config) => ({
  ...(config || {}),
  showSuccessToast: false,
});

const chatService = {
  searchCompanyUsers(search = "", config = {}) {
    const url = normalizeChatPath("/api/chat/company-users/");
    return httpClient.get(url, { params: { search }, ...noChatSuccessToast(config) });
  },

  createConversation(payload, config = {}) {
    const url = normalizeChatPath("/api/chat/create");
    return httpClient.post(url, payload || {}, noChatSuccessToast(config));
  },

  createChat(receiverId, config = {}) {
    const url = normalizeChatPath("/api/chat/create");
    return httpClient.post(url, { receiverId }, noChatSuccessToast(config));
  },

  listChats(config = {}) {
    const url = normalizeChatPath("/api/chat/list");
    return httpClient.get(url, noChatSuccessToast(config));
  },

  getMessages(conversationId, { limit = 30, before = null } = {}, config = {}) {
    const url = normalizeChatPath(`/api/chat/messages/${conversationId}`);
    const params = { limit };
    if (before) params.before = before;
    return httpClient.get(url, { params, ...noChatSuccessToast(config) });
  },

  sendMessage({ conversationId, text, files, replyTo }, config = {}) {
    const url = normalizeChatPath("/api/chat/send");
    const formData = new FormData();
    formData.append("conversationId", conversationId);
    formData.append("text", text ?? "");
    if (replyTo) formData.append("replyTo", replyTo);
    if (Array.isArray(files)) {
      files.forEach((file) => {
        if (file) formData.append("files", file);
      });
    }

    return httpClient.post(url, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...noChatSuccessToast(config),
    });
  },

  editMessage({ messageId, text }, config = {}) {
    const url = normalizeChatPath(`/api/chat/edit/${messageId}`);
    return httpClient.put(url, { text }, noChatSuccessToast(config));
  },

  deleteMessage({ messageId }, config = {}) {
    const url = normalizeChatPath(`/api/chat/delete/${messageId}`);
    return httpClient.delete(url, noChatSuccessToast(config));
  },

  getGroupMembers(conversationId, config = {}) {
    const url = normalizeChatPath(`/api/chat/group-members/${conversationId}`);
    return httpClient.get(url, noChatSuccessToast(config));
  },

  addMembers(conversationId, memberIds, config = {}) {
    const url = normalizeChatPath(`/api/chat/add-members/${conversationId}`);
    return httpClient.put(url, { members: memberIds }, noChatSuccessToast(config));
  },

  clearChat(conversationId, config = {}) {
    const url = normalizeChatPath(`/api/chat/clear/${conversationId}`);
    return httpClient.delete(url, noChatSuccessToast(config));
  },

  leaveGroup(conversationId, config = {}) {
    const url = normalizeChatPath(`/api/chat/leave/${conversationId}`);
    return httpClient.post(url, {}, noChatSuccessToast(config));
  },

  deleteConversation(conversationId, config = {}) {
    const url = normalizeChatPath(`/api/chat/conversation/${conversationId}`);
    return httpClient.delete(url, noChatSuccessToast(config));
  },
};

export default chatService;

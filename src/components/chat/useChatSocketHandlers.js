// import { useCallback, useEffect, useRef } from "react";
// import socket, {
//     acquireSocket,
//     configureSocketAuth,
//     hasSocketUrl,
//     releaseSocket,
// } from "../../socket";
// import { debugChat } from "../../utils/chatDebug";

// export default function useChatSocketHandlers({
//     loggedInUserId,
//     normalizeConversation,
//     conversationsRef,
//     messagesRef,
//     activeConversationIdRef,
//     writeConversations,
//     writeMessages,
//     setSocketStatus,
//     setTypingUsers,
//     setReactions,
//     syncJoinedRooms,
//     ensureJoinedRoom,
//     handleReceiveMessage,
//     handleNewNotification,
// }) {
//     const receiveMessageRef = useRef(null);
//     const newNotificationRef = useRef(null);
//     const writeMessagesRef = useRef(writeMessages);

//     useEffect(() => { receiveMessageRef.current = handleReceiveMessage; }, [handleReceiveMessage]);
//     useEffect(() => { newNotificationRef.current = handleNewNotification; }, [handleNewNotification]);
//     useEffect(() => { writeMessagesRef.current = writeMessages; }, [writeMessages]);

//     useEffect(() => {
//         if (!loggedInUserId || !hasSocketUrl) {
//             setSocketStatus(hasSocketUrl ? "disconnected" : "unavailable");
//             return;
//         }

//         configureSocketAuth({
//             token: typeof window !== "undefined" ? localStorage.getItem("token") || "" : "",
//             userId: loggedInUserId,
//         });
//         acquireSocket();

//         const onReceiveMessageStable = (payload) => receiveMessageRef.current?.(payload);
//         const onNewNotificationStable = (payload) => newNotificationRef.current?.(payload);

//         const onConnect = () => {
//             setSocketStatus("connected");
//             syncJoinedRooms();
//         };

//         socket.on("connect", onConnect);
//         socket.on("newMessage", onReceiveMessageStable);
//         socket.on("newNotification", onNewNotificationStable);

//         socket.on("chatCreated", (chat) => {
//             const id = chat?.conversationId || chat?._id;
//             if (!id) return;
//             const prev = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
//             const exists = prev.some((c) => String(c._id || c.id) === String(id));
//             if (!exists) {
//                 writeConversations([normalizeConversation(chat), ...prev]);
//             }
//             ensureJoinedRoom(id);
//         });

//         socket.on("chatListUpdate", (chat) => {
//             const normalized = normalizeConversation(chat);
//             const convId = String(normalized._id ?? normalized.id);
//             if (!convId) return;

//             const prev = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
//             const exists = prev.find((item) => String(item._id ?? item.id) === convId);

//             let next;
//             if (exists) {
//                 const updated = prev.map((item) =>
//                     String(item._id ?? item.id) === convId
//                         ? { ...item, lastMessage: chat.lastMessage, lastActivity: null, updatedAt: chat.lastMessage?.createdAt || item.updatedAt }
//                         : item
//                 );
//                 const latest = updated.find((item) => String(item._id ?? item.id) === convId);
//                 next = [latest, ...updated.filter((item) => String(item._id ?? item.id) !== convId)];
//             } else {
//                 next = [normalized, ...prev];
//             }
//             writeConversations(next);
//         });

//         socket.on("messageUpdated", (payload) => {
//             const msgId = String(payload?._id || payload?.id || "");
//             if (!msgId) return;
//             const convId = String(payload?.conversationId || "");
//             const activeId = String(activeConversationIdRef.current || "");

//             if (activeId && activeId === convId) {
//                 const list = Array.isArray(messagesRef.current) ? messagesRef.current : [];
//                 const updated = list.map((m) =>
//                     String(m?._id || m?.id) === msgId
//                         ? { ...m, text: payload.text, isEdited: true, editedAt: payload.editedAt || new Date().toISOString() }
//                         : m
//                 );
//                 writeMessagesRef.current?.(updated);

//                 const newLast = updated.length > 0 ? updated[updated.length - 1] : null;
//                 if (newLast) {
//                     const prevConvs = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
//                     writeConversations(
//                         prevConvs.map((c) => {
//                             if (String(c?._id ?? c?.id) !== convId) return c;
//                             const prevLast = c?.lastMessage;
//                             if (prevLast && typeof prevLast === "object" && String(prevLast?._id || prevLast?.id || "") === msgId) {
//                                 return { ...c, lastMessage: { ...prevLast, text: payload.text } };
//                             }
//                             return c;
//                         }),
//                     );
//                 }
//             }
//         });

//         socket.on("messageDeleted", (payload) => {
//             const msgId = String(payload?.messageId || payload?._id || "");
//             if (!msgId) return;
//             const convId = String(payload?.conversationId || "");
//             const deletedBy = String(payload?.deletedBy || "");
//             const isSelfDelete = deletedBy === String(loggedInUserId);
//             const isLastMessage = !!payload?.isLastMessage;
//             const activeId = String(activeConversationIdRef.current || "");

//             if (activeId && activeId === convId) {
//                 const msgList = Array.isArray(messagesRef.current) ? messagesRef.current : [];
//                 const targetMsg = msgList.find((m) => String(m?._id || m?.id) === msgId);
//                 if (targetMsg && !targetMsg.isDeleted) {
//                     const updated = msgList.map((m) =>
//                         String(m?._id || m?.id) === msgId
//                             ? { ...m, isDeleted: true, deletedBySelf: isSelfDelete, text: "This message was deleted", attachments: [] }
//                             : m,
//                     );
//                     writeMessagesRef.current?.(updated);
//                 }
//             }

//             if (isLastMessage) {
//                 const sidebarText = isSelfDelete ? "You deleted this message" : "This message was deleted";
//                 const prevConvs = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
//                 writeConversations(
//                     prevConvs.map((c) => {
//                         if (String(c?._id ?? c?.id) !== convId) return c;
//                         return {
//                             ...c,
//                             lastMessage: {
//                                 _id: msgId, text: sidebarText, isDeleted: true, deletedBySelf: isSelfDelete, attachments: [],
//                                 createdAt: c?.lastMessage?.createdAt, senderId: c?.lastMessage?.senderId,
//                             },
//                             lastActivity: null,
//                         };
//                     }),
//                 );
//             }
//         });

//         socket.on("typing", (payload) => {
//             const convId = String(payload?.conversationId || "");
//             const userId = String(payload?.userId || "");
//             const userName = payload?.userName || "Someone";
//             if (!convId || !userId) return;
//             if (userId === String(loggedInUserId)) return;

//             setTypingUsers((prev) => ({ ...prev, [convId]: { userId, userName } }));

//             // Auto-clear after 3s (handled by provider via typingTimersRef)
//         });

//         socket.on("messageSeen", (payload) => {
//             const convId = String(payload?.conversationId || "");
//             const userId = payload?.userId || payload?.seenBy;
//             if (!convId || !userId) return;

//             const activeId = String(activeConversationIdRef.current || "");
//             if (activeId && activeId === convId) {
//                 const list = Array.isArray(messagesRef.current) ? messagesRef.current : [];
//                 const updated = list.map((m) => {
//                     const seenBy = Array.isArray(m?.seenBy) ? m.seenBy : [];
//                     const uidStr = String(typeof userId === "object" ? (userId.userId ?? userId._id ?? userId.id) : userId);
//                     const alreadySeen = seenBy.some((s) => {
//                         const sid = typeof s === "object" ? String(s.userId ?? s._id ?? s.id ?? "") : String(s);
//                         return sid === uidStr;
//                     });
//                     if (alreadySeen) return m;
//                     return { ...m, seenBy: [...seenBy, uidStr] };
//                 });
//                 writeMessagesRef.current?.(updated);
//             }
//         });

//         socket.on("messageReaction", (payload) => {
//             const msgId = String(payload?.messageId || "");
//             const emoji = payload?.emoji;
//             const userId = String(payload?.userId || "");
//             const action = payload?.action;
//             const convId = String(payload?.conversationId || "");
//             if (!msgId || !emoji || !userId) return;
//             if (userId === String(loggedInUserId)) return;

//             setReactions((prev) => {
//                 const msgReactions = prev[msgId] || {};
//                 const users = msgReactions[emoji] || [];
//                 let nextUsers;
//                 if (action === "removed") {
//                     nextUsers = users.filter((u) => u !== userId);
//                 } else {
//                     nextUsers = users.includes(userId) ? users : [...users, userId];
//                 }
//                 const nextMsgReactions = { ...msgReactions };
//                 if (nextUsers.length === 0) delete nextMsgReactions[emoji];
//                 else nextMsgReactions[emoji] = nextUsers;
//                 return { ...prev, [msgId]: nextMsgReactions };
//             });

//             if (action !== "removed" && convId) {
//                 const prevConvs = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
//                 writeConversations(
//                     prevConvs.map((c) => {
//                         if (String(c?._id ?? c?.id) !== convId) return c;
//                         return { ...c, lastActivity: { type: "reaction", emoji, userId } };
//                     }),
//                 );
//             }
//         });

//         return () => {
//             socket.off("connect", onConnect);
//             socket.off("newMessage", onReceiveMessageStable);
//             socket.off("newNotification", onNewNotificationStable);
//             socket.off("chatCreated");
//             socket.off("chatListUpdate");
//             socket.off("messageUpdated");
//             socket.off("messageDeleted");
//             socket.off("typing");
//             socket.off("messageSeen");
//             socket.off("messageReaction");
//             releaseSocket();
//         };
//     }, [loggedInUserId, syncJoinedRooms]);
// }


import { useCallback, useEffect, useRef } from "react";
import socket, {
    acquireSocket,
    configureSocketAuth,
    hasSocketUrl,
    releaseSocket,
} from "../../socket";
import { debugChat } from "../../utils/chatDebug";

export default function useChatSocketHandlers({
    loggedInUserId,
    normalizeConversation,
    conversationsRef,
    messagesRef,
    activeConversationIdRef,
    writeConversations,
    writeMessages,
    setSocketStatus,
    setTypingUsers,
    setReactions,
    syncJoinedRooms,
    ensureJoinedRoom,
    handleReceiveMessage,
    handleNewNotification,
}) {
    const receiveMessageRef = useRef(null);
    const newNotificationRef = useRef(null);
    const writeMessagesRef = useRef(writeMessages);

    useEffect(() => { receiveMessageRef.current = handleReceiveMessage; }, [handleReceiveMessage]);
    useEffect(() => { newNotificationRef.current = handleNewNotification; }, [handleNewNotification]);
    useEffect(() => { writeMessagesRef.current = writeMessages; }, [writeMessages]);

    useEffect(() => {
        if (!loggedInUserId || !hasSocketUrl) {
            setSocketStatus(hasSocketUrl ? "disconnected" : "unavailable");
            return;
        }

        configureSocketAuth({
            token: typeof window !== "undefined" ? localStorage.getItem("token") || "" : "",
            userId: loggedInUserId,
        });
        acquireSocket();

        const onReceiveMessageStable = (payload) => receiveMessageRef.current?.(payload);
        const onNewNotificationStable = (payload) => newNotificationRef.current?.(payload);

        const onConnect = () => {
            setSocketStatus("connected");
            syncJoinedRooms();
        };

        socket.on("connect", onConnect);
        socket.on("newMessage", onReceiveMessageStable);
        socket.on("newNotification", onNewNotificationStable);

        socket.on("chatCreated", (chat) => {
            const id = chat?.conversationId || chat?._id;
            if (!id) return;
            // Join room FIRST so we don't miss any messages
            ensureJoinedRoom(id);
            const prev = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
            const exists = prev.some((c) => String(c._id || c.id) === String(id));
            if (!exists) {
                writeConversations([normalizeConversation(chat), ...prev]);
            }
        });

        socket.on("chatListUpdate", (chat) => {
            const normalized = normalizeConversation(chat);
            const convId = String(normalized._id ?? normalized.id);
            if (!convId) return;

            // Join room early for new conversations
            ensureJoinedRoom(convId);

            const prev = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
            const exists = prev.find((item) => String(item._id ?? item.id) === convId);

            let next;
            if (exists) {
                const updated = prev.map((item) =>
                    String(item._id ?? item.id) === convId
                        ? { ...item, lastMessage: chat.lastMessage, lastActivity: null, updatedAt: chat.lastMessage?.createdAt || item.updatedAt }
                        : item
                );
                const latest = updated.find((item) => String(item._id ?? item.id) === convId);
                next = [latest, ...updated.filter((item) => String(item._id ?? item.id) !== convId)];
            } else {
                next = [normalized, ...prev];
            }
            writeConversations(next);
        });

        socket.on("messageUpdated", (payload) => {
            const msgId = String(payload?._id || payload?.id || "");
            if (!msgId) return;
            const convId = String(payload?.conversationId || "");
            const activeId = String(activeConversationIdRef.current || "");

            if (activeId && activeId === convId) {
                const list = Array.isArray(messagesRef.current) ? messagesRef.current : [];
                const updated = list.map((m) =>
                    String(m?._id || m?.id) === msgId
                        ? { ...m, text: payload.text, isEdited: true, editedAt: payload.editedAt || new Date().toISOString() }
                        : m
                );
                writeMessagesRef.current?.(updated);

                const newLast = updated.length > 0 ? updated[updated.length - 1] : null;
                if (newLast) {
                    const prevConvs = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
                    writeConversations(
                        prevConvs.map((c) => {
                            if (String(c?._id ?? c?.id) !== convId) return c;
                            const prevLast = c?.lastMessage;
                            if (prevLast && typeof prevLast === "object" && String(prevLast?._id || prevLast?.id || "") === msgId) {
                                return { ...c, lastMessage: { ...prevLast, text: payload.text } };
                            }
                            return c;
                        }),
                    );
                }
            }
        });

        socket.on("messageDeleted", (payload) => {
            const msgId = String(payload?.messageId || payload?._id || "");
            if (!msgId) return;
            const convId = String(payload?.conversationId || "");
            const deletedBy = String(payload?.deletedBy || "");
            const isSelfDelete = deletedBy === String(loggedInUserId);
            const isLastMessage = !!payload?.isLastMessage;
            const activeId = String(activeConversationIdRef.current || "");

            if (activeId && activeId === convId) {
                const msgList = Array.isArray(messagesRef.current) ? messagesRef.current : [];
                const targetMsg = msgList.find((m) => String(m?._id || m?.id) === msgId);
                if (targetMsg && !targetMsg.isDeleted) {
                    const updated = msgList.map((m) =>
                        String(m?._id || m?.id) === msgId
                            ? { ...m, isDeleted: true, deletedBySelf: isSelfDelete, text: "This message was deleted", attachments: [] }
                            : m,
                    );
                    writeMessagesRef.current?.(updated);
                }
            }

            if (isLastMessage) {
                const sidebarText = isSelfDelete ? "You deleted this message" : "This message was deleted";
                const prevConvs = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
                writeConversations(
                    prevConvs.map((c) => {
                        if (String(c?._id ?? c?.id) !== convId) return c;
                        return {
                            ...c,
                            lastMessage: {
                                _id: msgId, text: sidebarText, isDeleted: true, deletedBySelf: isSelfDelete, attachments: [],
                                createdAt: c?.lastMessage?.createdAt, senderId: c?.lastMessage?.senderId,
                            },
                            lastActivity: null,
                        };
                    }),
                );
            }
        });

        socket.on("typing", (payload) => {
            const convId = String(payload?.conversationId || "");
            const userId = String(payload?.userId || "");
            const userName = payload?.userName || "Someone";
            if (!convId || !userId) return;
            if (userId === String(loggedInUserId)) return;

            setTypingUsers((prev) => ({ ...prev, [convId]: { userId, userName } }));

            // Auto-clear after 3s (handled by provider via typingTimersRef)
        });

        socket.on("messageSeen", (payload) => {
            const convId = String(payload?.conversationId || "");
            const userId = payload?.userId || payload?.seenBy;
            if (!convId || !userId) return;

            const activeId = String(activeConversationIdRef.current || "");
            if (activeId && activeId === convId) {
                const list = Array.isArray(messagesRef.current) ? messagesRef.current : [];
                const updated = list.map((m) => {
                    const seenBy = Array.isArray(m?.seenBy) ? m.seenBy : [];
                    const uidStr = String(typeof userId === "object" ? (userId.userId ?? userId._id ?? userId.id) : userId);
                    const alreadySeen = seenBy.some((s) => {
                        const sid = typeof s === "object" ? String(s.userId ?? s._id ?? s.id ?? "") : String(s);
                        return sid === uidStr;
                    });
                    if (alreadySeen) return m;
                    return { ...m, seenBy: [...seenBy, uidStr] };
                });
                writeMessagesRef.current?.(updated);
            }
        });

        socket.on("messageReaction", (payload) => {
            const msgId = String(payload?.messageId || "");
            const emoji = payload?.emoji;
            const userId = String(payload?.userId || "");
            const action = payload?.action;
            const convId = String(payload?.conversationId || "");
            if (!msgId || !emoji || !userId) return;
            if (userId === String(loggedInUserId)) return;

            setReactions((prev) => {
                const msgReactions = prev[msgId] || {};
                const users = msgReactions[emoji] || [];
                let nextUsers;
                if (action === "removed") {
                    nextUsers = users.filter((u) => u !== userId);
                } else {
                    nextUsers = users.includes(userId) ? users : [...users, userId];
                }
                const nextMsgReactions = { ...msgReactions };
                if (nextUsers.length === 0) delete nextMsgReactions[emoji];
                else nextMsgReactions[emoji] = nextUsers;
                return { ...prev, [msgId]: nextMsgReactions };
            });

            if (action !== "removed" && convId) {
                const prevConvs = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
                writeConversations(
                    prevConvs.map((c) => {
                        if (String(c?._id ?? c?.id) !== convId) return c;
                        return { ...c, lastActivity: { type: "reaction", emoji, userId } };
                    }),
                );
            }
        });

        return () => {
            socket.off("connect", onConnect);
            socket.off("newMessage", onReceiveMessageStable);
            socket.off("newNotification", onNewNotificationStable);
            socket.off("chatCreated");
            socket.off("chatListUpdate");
            socket.off("messageUpdated");
            socket.off("messageDeleted");
            socket.off("typing");
            socket.off("messageSeen");
            socket.off("messageReaction");
            releaseSocket();
        };
    }, [loggedInUserId, syncJoinedRooms]);
}

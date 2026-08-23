// import { useCallback, useEffect, useRef, useState } from "react";
// import { chatService } from "../../api";
// import socket, { acquireSocket, configureSocketAuth } from "../../socket";
// import { debugChat } from "../../utils/chatDebug";

// export default function useChatMessages({
//     normalizeMessage,
//     loggedInUserId,
//     currentUserName,
//     activeConversationIdRef,
//     conversationsRef,
//     writeConversations,
// }) {
//     const [messages, setMessages] = useState([]);
//     const [messagesLoading, setMessagesLoading] = useState(false);
//     const [messagesError, setMessagesError] = useState(null);
//     const [hasMoreMessages, setHasMoreMessages] = useState(false);
//     const [loadingOlder, setLoadingOlder] = useState(false);
//     const [lastOpenedUnreadCount, setLastOpenedUnreadCount] = useState(0);

//     const loadingOlderRef = useRef(false);
//     const hasMoreRef = useRef(false);
//     const messagesRef = useRef([]);
//     const messagesFetchedForRef = useRef("");
//     const joinedRoomsRef = useRef(new Set());

//     useEffect(() => {
//         messagesRef.current = Array.isArray(messages) ? messages : [];
//     }, [messages]);

//     const writeMessages = useCallback((nextList) => {
//         const list = Array.isArray(nextList) ? nextList : [];
//         messagesRef.current = list;
//         setMessages(list);
//     }, []);

//     const fetchLatestMessages = useCallback(
//         async (conversationId, { background = false } = {}) => {
//             if (!conversationId) return;
//             if (!background) setMessagesLoading(true);
//             setMessagesError(null);
//             try {
//                 const res = await chatService.getMessages(conversationId, { limit: 30 });
//                 const list = res?.data ?? [];
//                 const normalized = Array.isArray(list) ? list.map(normalizeMessage) : [];
//                 setMessages(normalized);
//                 setHasMoreMessages(!!res?.hasMore);
//                 hasMoreRef.current = !!res?.hasMore;
//                 messagesFetchedForRef.current = conversationId;

//                 if (!background && loggedInUserId && normalized.length > 0) {
//                     let unseenCount = 0;
//                     for (let i = normalized.length - 1; i >= 0; i--) {
//                         const m = normalized[i];
//                         const sid = String(m?.senderId || "");
//                         if (sid === String(loggedInUserId) || sid === "system" || m?.type === "system") break;
//                         const seenBy = Array.isArray(m?.seenBy) ? m.seenBy : [];
//                         const seenByMe = seenBy.some((s) => {
//                             const uid = typeof s === "object" ? String(s?.userId ?? s?._id ?? s?.id ?? "") : String(s);
//                             return uid === String(loggedInUserId);
//                         });
//                         if (seenByMe) break;
//                         unseenCount++;
//                     }
//                     if (unseenCount > 0) {
//                         setLastOpenedUnreadCount((prev) => prev > 0 ? prev : unseenCount);
//                     }
//                 }
//             } catch (err) {
//                 if (!background) setMessagesError(err);
//             } finally {
//                 if (!background) setMessagesLoading(false);
//             }
//         },
//         [normalizeMessage, loggedInUserId],
//     );

//     const loadOlderMessages = useCallback(async () => {
//         const conversationId = activeConversationIdRef.current;
//         if (!conversationId || loadingOlderRef.current || !hasMoreRef.current) return;

//         const currentMessages = messagesRef.current || [];
//         if (!currentMessages.length) return;

//         const oldestMsgId = currentMessages[0]?._id || currentMessages[0]?.id;
//         if (!oldestMsgId) return;

//         loadingOlderRef.current = true;
//         setLoadingOlder(true);
//         try {
//             const res = await chatService.getMessages(conversationId, {
//                 limit: 30,
//                 before: oldestMsgId,
//             });
//             const list = res?.data ?? [];
//             const normalized = Array.isArray(list) ? list.map(normalizeMessage) : [];
//             if (normalized.length > 0) {
//                 setMessages((prev) => [...normalized, ...(prev || [])]);
//             }
//             const more = !!res?.hasMore;
//             setHasMoreMessages(more);
//             hasMoreRef.current = more;
//         } catch {
//             // Silent fail for older messages
//         } finally {
//             loadingOlderRef.current = false;
//             setLoadingOlder(false);
//         }
//     }, [normalizeMessage, activeConversationIdRef]);

//     const refetchMessages = useCallback(
//         (opts) => fetchLatestMessages(activeConversationIdRef.current, opts),
//         [fetchLatestMessages, activeConversationIdRef],
//     );

//     const syncSidebarLastMessage = useCallback(
//         (convId, updatedMessages) => {
//             const prevConversations = Array.isArray(conversationsRef.current)
//                 ? conversationsRef.current
//                 : [];
//             const newLast =
//                 updatedMessages.length > 0
//                     ? updatedMessages[updatedMessages.length - 1]
//                     : null;
//             writeConversations(
//                 prevConversations.map((c) => {
//                     if (String(c?._id ?? c?.id) !== String(convId)) return c;
//                     return {
//                         ...c,
//                         lastMessage: newLast
//                             ? { text: newLast.text, createdAt: newLast.createdAt }
//                             : { text: "", createdAt: c?.createdAt },
//                         updatedAt: newLast?.createdAt ?? c?.updatedAt,
//                     };
//                 }),
//             );
//         },
//         [writeConversations, conversationsRef],
//     );

//     const sendMessage = useCallback(
//         async (payload) => {
//             const conversationId = activeConversationIdRef.current;
//             if (!conversationId) {
//                 throw new Error("No active conversation selected.");
//             }

//             const text = typeof payload === "string" ? payload : payload?.text;
//             const files =
//                 payload && typeof payload === "object" && Array.isArray(payload.files)
//                     ? payload.files
//                     : [];
//             const replyTo =
//                 payload && typeof payload === "object" ? payload?.replyTo : null;

//             const trimmedText = String(text ?? "").trim();
//             if (!trimmedText && !files.length) return false;

//             const token =
//                 typeof window !== "undefined" ? localStorage.getItem("token") : null;

//             if (!token) {
//                 throw new Error("Authentication token missing.");
//             }

//             configureSocketAuth({ token, userId: loggedInUserId });
//             acquireSocket();

//             const roomId = String(conversationId);

//             if (socket.connected) {
//                 if (!joinedRoomsRef.current.has(roomId)) {
//                     socket.emit("joinConversation", roomId);
//                     joinedRoomsRef.current.add(roomId);
//                 }
//             } else {
//                 try { socket.connect(); } catch {
//                     debugChat("Failed to connect socket", null, "[CHAT_PROVIDER]");
//                 }
//             }

//             const optimisticId = `temp-${Date.now()}-${Math.random()
//                 .toString(36)
//                 .slice(2, 8)}`;

//             const optimisticMessage = normalizeMessage({
//                 tempId: optimisticId,
//                 conversationId: roomId,
//                 senderId: loggedInUserId,
//                 senderName: currentUserName || "You",
//                 text: trimmedText,
//                 files,
//                 createdAt: new Date().toISOString(),
//                 updatedAt: new Date().toISOString(),
//                 seenBy: [],
//                 pending: true,
//             });

//             const prevMsgs = Array.isArray(messagesRef.current)
//                 ? messagesRef.current
//                 : [];
//             writeMessages([...prevMsgs, optimisticMessage]);

//             const prevConversations = Array.isArray(conversationsRef.current)
//                 ? conversationsRef.current
//                 : [];
//             if (prevConversations.length) {
//                 const nextConversations = prevConversations.map((c) => {
//                     const cid = c?.id ?? c?._id;
//                     if (String(cid) !== roomId) return c;

//                     const prevLast = c?.lastMessage;
//                     const nextLast =
//                         prevLast && typeof prevLast === "object"
//                             ? { ...prevLast, text: trimmedText || prevLast?.text || "", createdAt: optimisticMessage.createdAt }
//                             : trimmedText || prevLast || "";

//                     const prevMsgs = Array.isArray(c?.messages) ? c.messages : [];
//                     const nextMsgs = [...prevMsgs.slice(-19), optimisticMessage];

//                     return { ...c, lastMessage: nextLast, updatedAt: optimisticMessage.createdAt, messages: nextMsgs };
//                 });
//                 writeConversations(nextConversations);
//             }

//             try {
//                 await chatService.sendMessage({
//                     conversationId: roomId,
//                     text: trimmedText,
//                     files,
//                     replyTo: replyTo || undefined,
//                 });
//                 return true;
//             } catch (err) {
//                 const snapshot = Array.isArray(messagesRef.current)
//                     ? messagesRef.current
//                     : [];
//                 writeMessages(
//                     snapshot.map((m) =>
//                         String(m?.id) === String(optimisticId)
//                             ? { ...m, pending: false, failed: true }
//                             : m,
//                     ),
//                 );
//                 throw err;
//             }
//         },
//         [
//             activeConversationIdRef,
//             conversationsRef,
//             currentUserName,
//             loggedInUserId,
//             normalizeMessage,
//             writeConversations,
//             writeMessages,
//         ],
//     );

//     const editMessage = useCallback(
//         async (message, nextText) => {
//             const activeConversationId = activeConversationIdRef.current;
//             if (!activeConversationId) return false;
//             const messageId = message?._id || message?.id;
//             if (!messageId) return false;
//             const msgIdStr = String(messageId);

//             const before = message?.text;
//             const prevMessages = Array.isArray(messagesRef.current) ? messagesRef.current : [];
//             const prevConversations = Array.isArray(conversationsRef.current)
//                 ? conversationsRef.current
//                 : [];

//             const optimistic = prevMessages.map((m) =>
//                 String(m?._id || m?.id) === msgIdStr
//                     ? { ...m, text: nextText, isEdited: true, editedAt: new Date().toISOString() }
//                     : m,
//             );
//             writeMessages(optimistic);
//             syncSidebarLastMessage(activeConversationId, optimistic);

//             try {
//                 await chatService.editMessage({ messageId: msgIdStr, text: nextText });
//                 return true;
//             } catch {
//                 const rolledBack = prevMessages.map((m) =>
//                     String(m?._id || m?.id) === msgIdStr ? { ...m, text: before } : m,
//                 );
//                 writeMessages(rolledBack);
//                 writeConversations(prevConversations);
//                 return false;
//             }
//         },
//         [activeConversationIdRef, conversationsRef, syncSidebarLastMessage, writeConversations, writeMessages],
//     );

//     const deleteMessage = useCallback(
//         async (message) => {
//             const activeConversationId = activeConversationIdRef.current;
//             if (!activeConversationId) return false;
//             const messageId = message?._id || message?.id;
//             if (!messageId) return false;
//             const msgIdStr = String(messageId);

//             const snapshot = Array.isArray(messagesRef.current) ? messagesRef.current : [];
//             const prevConversations = Array.isArray(conversationsRef.current)
//                 ? conversationsRef.current
//                 : [];

//             const optimistic = snapshot.map((m) =>
//                 String(m?._id || m?.id) === msgIdStr
//                     ? { ...m, isDeleted: true, deletedBySelf: true, text: "This message was deleted", attachments: [] }
//                     : m,
//             );
//             writeMessages(optimistic);

//             const lastMsg = snapshot.length > 0 ? snapshot[snapshot.length - 1] : null;
//             const isLastMsg = lastMsg && String(lastMsg._id || lastMsg.id) === msgIdStr;

//             const prevConvs = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
//             writeConversations(
//                 prevConvs.map((c) => {
//                     if (String(c?._id ?? c?.id) !== activeConversationId) return c;

//                     if (isLastMsg) {
//                         return {
//                             ...c,
//                             lastMessage: {
//                                 _id: msgIdStr, text: "You deleted this message",
//                                 isDeleted: true, deletedBySelf: true, attachments: [],
//                                 createdAt: lastMsg?.createdAt || c?.lastMessage?.createdAt,
//                                 senderId: lastMsg?.senderId || c?.lastMessage?.senderId,
//                             },
//                             lastActivity: null,
//                         };
//                     }

//                     const prevLastId = String(c?.lastMessage?._id || c?.lastMessage?.id || "");
//                     if (prevLastId === msgIdStr) {
//                         return {
//                             ...c,
//                             lastMessage: {
//                                 _id: msgIdStr, text: "You deleted this message",
//                                 isDeleted: true, deletedBySelf: true, attachments: [],
//                                 createdAt: c?.lastMessage?.createdAt,
//                                 senderId: c?.lastMessage?.senderId,
//                             },
//                             lastActivity: null,
//                         };
//                     }

//                     return c;
//                 }),
//             );

//             try {
//                 await chatService.deleteMessage({ messageId: msgIdStr });
//                 return true;
//             } catch {
//                 writeMessages(snapshot);
//                 writeConversations(prevConversations);
//                 return false;
//             }
//         },
//         [activeConversationIdRef, conversationsRef, writeConversations, writeMessages],
//     );

//     return {
//         messages,
//         setMessages,
//         messagesLoading,
//         messagesError,
//         hasMoreMessages,
//         loadingOlder,
//         lastOpenedUnreadCount,
//         setLastOpenedUnreadCount,
//         messagesRef,
//         joinedRoomsRef,
//         writeMessages,
//         fetchLatestMessages,
//         loadOlderMessages,
//         refetchMessages,
//         sendMessage,
//         editMessage,
//         deleteMessage,
//     };
// }

import { useCallback, useEffect, useRef, useState } from "react";
import { chatService } from "../../api";
import socket, { acquireSocket, configureSocketAuth } from "../../socket";
import { debugChat } from "../../utils/chatDebug";

export default function useChatMessages({
    normalizeMessage,
    loggedInUserId,
    currentUserName,
    activeConversationIdRef,
    conversationsRef,
    writeConversations,
}) {
    const [messages, setMessages] = useState([]);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [messagesError, setMessagesError] = useState(null);
    const [hasMoreMessages, setHasMoreMessages] = useState(false);
    const [loadingOlder, setLoadingOlder] = useState(false);
    const [lastOpenedUnreadCount, setLastOpenedUnreadCount] = useState(0);

    const loadingOlderRef = useRef(false);
    const hasMoreRef = useRef(false);
    const messagesRef = useRef([]);
    const messagesFetchedForRef = useRef("");
    const joinedRoomsRef = useRef(new Set());

    useEffect(() => {
        messagesRef.current = Array.isArray(messages) ? messages : [];
    }, [messages]);

    const writeMessages = useCallback((nextList) => {
        const list = Array.isArray(nextList) ? nextList : [];
        messagesRef.current = list;
        setMessages(list);
    }, []);

    const fetchLatestMessages = useCallback(
        async (conversationId, { background = false } = {}) => {
            if (!conversationId) return;
            if (!background) setMessagesLoading(true);
            setMessagesError(null);
            try {
                const res = await chatService.getMessages(conversationId, { limit: 30 });

                // Discard result if user switched to a different conversation during fetch
                const currentConvId = activeConversationIdRef.current;
                if (currentConvId && String(currentConvId) !== String(conversationId)) {
                    return;
                }

                const list = res?.data ?? [];
                const normalized = Array.isArray(list) ? list.map(normalizeMessage) : [];
                setMessages(normalized);
                setHasMoreMessages(!!res?.hasMore);
                hasMoreRef.current = !!res?.hasMore;
                messagesFetchedForRef.current = conversationId;

                if (!background && loggedInUserId && normalized.length > 0) {
                    let unseenCount = 0;
                    for (let i = normalized.length - 1; i >= 0; i--) {
                        const m = normalized[i];
                        const sid = String(m?.senderId || "");
                        if (sid === String(loggedInUserId) || sid === "system" || m?.type === "system") break;
                        const seenBy = Array.isArray(m?.seenBy) ? m.seenBy : [];
                        const seenByMe = seenBy.some((s) => {
                            const uid = typeof s === "object" ? String(s?.userId ?? s?._id ?? s?.id ?? "") : String(s);
                            return uid === String(loggedInUserId);
                        });
                        if (seenByMe) break;
                        unseenCount++;
                    }
                    if (unseenCount > 0) {
                        setLastOpenedUnreadCount((prev) => prev > 0 ? prev : unseenCount);
                    }
                }
            } catch (err) {
                if (!background) setMessagesError(err);
            } finally {
                if (!background) setMessagesLoading(false);
            }
        },
        [normalizeMessage, loggedInUserId],
    );

    const MAX_LOADED_MESSAGES = 500;

    const loadOlderMessages = useCallback(async () => {
        const conversationId = activeConversationIdRef.current;
        if (!conversationId || loadingOlderRef.current || !hasMoreRef.current) return;

        const currentMessages = messagesRef.current || [];
        if (!currentMessages.length) return;

        // Stop loading if we already have too many messages in memory
        if (currentMessages.length >= MAX_LOADED_MESSAGES) {
            setHasMoreMessages(false);
            hasMoreRef.current = false;
            return;
        }

        const oldestMsgId = currentMessages[0]?._id || currentMessages[0]?.id;
        if (!oldestMsgId) return;

        loadingOlderRef.current = true;
        setLoadingOlder(true);
        try {
            const res = await chatService.getMessages(conversationId, {
                limit: 30,
                before: oldestMsgId,
            });
            // Discard if user switched conversations during fetch
            if (String(activeConversationIdRef.current) !== String(conversationId)) return;

            const list = res?.data ?? [];
            const normalized = Array.isArray(list) ? list.map(normalizeMessage) : [];
            if (normalized.length > 0) {
                setMessages((prev) => [...normalized, ...(prev || [])]);
            }
            // Stop if API returned fewer than requested (truly at the end) or empty
            const more = normalized.length >= 30 && !!res?.hasMore;
            setHasMoreMessages(more);
            hasMoreRef.current = more;
        } catch {
            // Silent fail for older messages
        } finally {
            loadingOlderRef.current = false;
            setLoadingOlder(false);
        }
    }, [normalizeMessage, activeConversationIdRef]);

    const refetchMessages = useCallback(
        (opts) => fetchLatestMessages(activeConversationIdRef.current, opts),
        [fetchLatestMessages, activeConversationIdRef],
    );

    const syncSidebarLastMessage = useCallback(
        (convId, updatedMessages) => {
            const prevConversations = Array.isArray(conversationsRef.current)
                ? conversationsRef.current
                : [];
            const newLast =
                updatedMessages.length > 0
                    ? updatedMessages[updatedMessages.length - 1]
                    : null;
            writeConversations(
                prevConversations.map((c) => {
                    if (String(c?._id ?? c?.id) !== String(convId)) return c;
                    return {
                        ...c,
                        lastMessage: newLast
                            ? { text: newLast.text, createdAt: newLast.createdAt }
                            : { text: "", createdAt: c?.createdAt },
                        updatedAt: newLast?.createdAt ?? c?.updatedAt,
                    };
                }),
            );
        },
        [writeConversations, conversationsRef],
    );

    const sendMessage = useCallback(
        async (payload) => {
            const conversationId = activeConversationIdRef.current;
            if (!conversationId) {
                throw new Error("No active conversation selected.");
            }

            const text = typeof payload === "string" ? payload : payload?.text;
            const files =
                payload && typeof payload === "object" && Array.isArray(payload.files)
                    ? payload.files
                    : [];
            const replyTo =
                payload && typeof payload === "object" ? payload?.replyTo : null;

            const trimmedText = String(text ?? "").trim();
            if (!trimmedText && !files.length) return false;

            const token =
                typeof window !== "undefined" ? localStorage.getItem("token") : null;

            if (!token) {
                throw new Error("Authentication token missing.");
            }

            configureSocketAuth({ token, userId: loggedInUserId });
            acquireSocket();

            const roomId = String(conversationId);

            if (socket.connected) {
                if (!joinedRoomsRef.current.has(roomId)) {
                    socket.emit("joinConversation", roomId);
                    joinedRoomsRef.current.add(roomId);
                }
            } else {
                try { socket.connect(); } catch {
                    debugChat("Failed to connect socket", null, "[CHAT_PROVIDER]");
                }
            }

            const optimisticId = `temp-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}`;

            const optimisticMessage = normalizeMessage({
                tempId: optimisticId,
                conversationId: roomId,
                senderId: loggedInUserId,
                senderName: currentUserName || "You",
                text: trimmedText,
                files,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                seenBy: [],
                pending: true,
            });

            const prevMsgs = Array.isArray(messagesRef.current)
                ? messagesRef.current
                : [];
            writeMessages([...prevMsgs, optimisticMessage]);

            const prevConversations = Array.isArray(conversationsRef.current)
                ? conversationsRef.current
                : [];
            if (prevConversations.length) {
                const nextConversations = prevConversations.map((c) => {
                    const cid = c?.id ?? c?._id;
                    if (String(cid) !== roomId) return c;

                    const prevLast = c?.lastMessage;
                    const nextLast =
                        prevLast && typeof prevLast === "object"
                            ? { ...prevLast, text: trimmedText || prevLast?.text || "", createdAt: optimisticMessage.createdAt }
                            : trimmedText || prevLast || "";

                    const prevMsgs = Array.isArray(c?.messages) ? c.messages : [];
                    const nextMsgs = [...prevMsgs.slice(-19), optimisticMessage];

                    return { ...c, lastMessage: nextLast, updatedAt: optimisticMessage.createdAt, messages: nextMsgs };
                });
                writeConversations(nextConversations);
            }

            try {
                await chatService.sendMessage({
                    conversationId: roomId,
                    text: trimmedText,
                    files,
                    replyTo: replyTo || undefined,
                });
                return true;
            } catch (err) {
                const snapshot = Array.isArray(messagesRef.current)
                    ? messagesRef.current
                    : [];
                writeMessages(
                    snapshot.map((m) =>
                        String(m?.id) === String(optimisticId)
                            ? { ...m, pending: false, failed: true }
                            : m,
                    ),
                );
                throw err;
            }
        },
        [
            activeConversationIdRef,
            conversationsRef,
            currentUserName,
            loggedInUserId,
            normalizeMessage,
            writeConversations,
            writeMessages,
        ],
    );

    const editMessage = useCallback(
        async (message, nextText) => {
            const activeConversationId = activeConversationIdRef.current;
            if (!activeConversationId) return false;
            const messageId = message?._id || message?.id;
            if (!messageId) return false;
            const msgIdStr = String(messageId);

            const before = message?.text;
            const prevMessages = Array.isArray(messagesRef.current) ? messagesRef.current : [];
            const prevConversations = Array.isArray(conversationsRef.current)
                ? conversationsRef.current
                : [];

            const optimistic = prevMessages.map((m) =>
                String(m?._id || m?.id) === msgIdStr
                    ? { ...m, text: nextText, isEdited: true, editedAt: new Date().toISOString() }
                    : m,
            );
            writeMessages(optimistic);
            syncSidebarLastMessage(activeConversationId, optimistic);

            try {
                await chatService.editMessage({ messageId: msgIdStr, text: nextText });
                return true;
            } catch {
                const rolledBack = prevMessages.map((m) =>
                    String(m?._id || m?.id) === msgIdStr ? { ...m, text: before } : m,
                );
                writeMessages(rolledBack);
                writeConversations(prevConversations);
                return false;
            }
        },
        [activeConversationIdRef, conversationsRef, syncSidebarLastMessage, writeConversations, writeMessages],
    );

    const deleteMessage = useCallback(
        async (message) => {
            const activeConversationId = activeConversationIdRef.current;
            if (!activeConversationId) return false;
            const messageId = message?._id || message?.id;
            if (!messageId) return false;
            const msgIdStr = String(messageId);

            const snapshot = Array.isArray(messagesRef.current) ? messagesRef.current : [];
            const prevConversations = Array.isArray(conversationsRef.current)
                ? conversationsRef.current
                : [];

            const optimistic = snapshot.map((m) =>
                String(m?._id || m?.id) === msgIdStr
                    ? { ...m, isDeleted: true, deletedBySelf: true, text: "This message was deleted", attachments: [] }
                    : m,
            );
            writeMessages(optimistic);

            const lastMsg = snapshot.length > 0 ? snapshot[snapshot.length - 1] : null;
            const isLastMsg = lastMsg && String(lastMsg._id || lastMsg.id) === msgIdStr;

            const prevConvs = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
            writeConversations(
                prevConvs.map((c) => {
                    if (String(c?._id ?? c?.id) !== activeConversationId) return c;

                    if (isLastMsg) {
                        return {
                            ...c,
                            lastMessage: {
                                _id: msgIdStr, text: "You deleted this message",
                                isDeleted: true, deletedBySelf: true, attachments: [],
                                createdAt: lastMsg?.createdAt || c?.lastMessage?.createdAt,
                                senderId: lastMsg?.senderId || c?.lastMessage?.senderId,
                            },
                            lastActivity: null,
                        };
                    }

                    const prevLastId = String(c?.lastMessage?._id || c?.lastMessage?.id || "");
                    if (prevLastId === msgIdStr) {
                        return {
                            ...c,
                            lastMessage: {
                                _id: msgIdStr, text: "You deleted this message",
                                isDeleted: true, deletedBySelf: true, attachments: [],
                                createdAt: c?.lastMessage?.createdAt,
                                senderId: c?.lastMessage?.senderId,
                            },
                            lastActivity: null,
                        };
                    }

                    return c;
                }),
            );

            try {
                await chatService.deleteMessage({ messageId: msgIdStr });
                return true;
            } catch {
                writeMessages(snapshot);
                writeConversations(prevConversations);
                return false;
            }
        },
        [activeConversationIdRef, conversationsRef, writeConversations, writeMessages],
    );

    const retryMessage = useCallback(
        async (failedMsg) => {
            if (!failedMsg?.failed) return;
            const msgId = failedMsg?.id || failedMsg?._id || failedMsg?.tempId;
            if (!msgId) return;

            const convId = failedMsg?.conversationId || activeConversationIdRef.current;
            if (!convId) return;

            // Mark as pending again
            writeMessages(
                (messagesRef.current || []).map((m) =>
                    String(m?.id || m?._id) === String(msgId)
                        ? { ...m, pending: true, failed: false }
                        : m,
                ),
            );

            try {
                await chatService.sendMessage({
                    conversationId: convId,
                    text: failedMsg?.text || "",
                    files: failedMsg?.files || [],
                    replyTo: failedMsg?.replyTo?._id || failedMsg?.replyTo?.id || undefined,
                });
                // Remove the retry message (server will echo back via socket)
                writeMessages(
                    (messagesRef.current || []).filter((m) =>
                        String(m?.id || m?._id) !== String(msgId),
                    ),
                );
            } catch {
                // Mark as failed again
                writeMessages(
                    (messagesRef.current || []).map((m) =>
                        String(m?.id || m?._id) === String(msgId)
                            ? { ...m, pending: false, failed: true }
                            : m,
                    ),
                );
            }
        },
        [activeConversationIdRef, messagesRef, writeMessages],
    );

    return {
        messages,
        setMessages,
        messagesLoading,
        messagesError,
        hasMoreMessages,
        loadingOlder,
        lastOpenedUnreadCount,
        setLastOpenedUnreadCount,
        messagesRef,
        joinedRoomsRef,
        writeMessages,
        fetchLatestMessages,
        loadOlderMessages,
        refetchMessages,
        sendMessage,
        retryMessage,
        editMessage,
        deleteMessage,
    };
}

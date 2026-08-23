

// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import useSmartFetch from "../../hooks/useSmartFetch";
// import { chatService } from "../../api";
// import { useProfile } from "../../context/useProfile";
// import { getLoggedInUserId } from "./chatUtils";
// import { ChatWidgetContext } from "./ChatWidgetContext";
// import socket, { hasSocketUrl } from "../../socket";
// import useOnlinePresence from "./useOnlinePresence";
// import { debugChat, summarizeUnread } from "../../utils/chatDebug";
// import useWebRTC from "./useWebRTC";
// import useChatAudio from "./useChatAudio";
// import useMessageNormalization from "./useMessageNormalization";
// import useChatMessages from "./useChatMessages";
// import useChatSocketHandlers from "./useChatSocketHandlers";

// export default function ChatWidgetProvider({ enabled = true, children }) {
//   const { profile } = useProfile();
//   const loggedInUserId = getLoggedInUserId(profile);
//   const currentUserName =
//     (profile?.firstName && String(profile.firstName).trim()) ||
//     (profile?.name && String(profile.name).trim()) ||
//     (profile?.email && String(profile.email).trim()) ||
//     "You";

//   // ─── Extracted hooks ───
//   const { unlockSound, requestNotificationSound } = useChatAudio();
//   const { normalizeMessage, normalizeConversation } = useMessageNormalization(loggedInUserId, currentUserName);
//   const onlineUsers = useOnlinePresence();

//   // ─── UI state ───
//   const [open, setOpen] = useState(false);
//   const [chatPageActive, setChatPageActive] = useState(false);
//   const [activeConversationId, setActiveConversationId] = useState("");
//   const [highlightConversationId, setHighlightConversationId] = useState("");
//   const [unreadByConversationId, setUnreadByConversationId] = useState({});
//   const [showSearch, setShowSearch] = useState(false);
//   const [socketStatus, setSocketStatus] = useState(
//     hasSocketUrl ? "disconnected" : "unavailable",
//   );
//   const [typingUsers, setTypingUsers] = useState({});
//   const [reactions, setReactions] = useState(() => {
//     try {
//       const raw = localStorage.getItem("hrms-chat:reactions");
//       return raw ? JSON.parse(raw) : {};
//     } catch { return {}; }
//   });

//   const [pinnedConversations, setPinnedConversations] = useState(() => {
//     try { return new Set(JSON.parse(localStorage.getItem("hrms-chat:pinned") || "[]")); } catch { return new Set(); }
//   });
//   const [mutedConversations, setMutedConversations] = useState(() => {
//     try { return new Set(JSON.parse(localStorage.getItem("hrms-chat:muted") || "[]")); } catch { return new Set(); }
//   });

//   const togglePinConversation = useCallback((convId) => {
//     setPinnedConversations((prev) => {
//       const next = new Set(prev);
//       if (next.has(convId)) next.delete(convId); else next.add(convId);
//       localStorage.setItem("hrms-chat:pinned", JSON.stringify([...next]));
//       return next;
//     });
//   }, []);

//   const toggleMuteConversation = useCallback((convId) => {
//     setMutedConversations((prev) => {
//       const next = new Set(prev);
//       if (next.has(convId)) next.delete(convId); else next.add(convId);
//       localStorage.setItem("hrms-chat:muted", JSON.stringify([...next]));
//       return next;
//     });
//   }, []);

//   // ─── Refs ───
//   const typingTimersRef = useRef({});
//   const activeConversationIdRef = useRef("");
//   const openRef = useRef(false);
//   const chatPageActiveRef = useRef(false);
//   const recentlySelectedConvRef = useRef(null); // suppress unread during switch
//   const conversationsRef = useRef([]);
//   const recentMessageKeysRef = useRef(new Set());
//   const highlightTimerRef = useRef(0);
//   const lastReceiveMessageAtRef = useRef(0);
//   const lastBackendEventAtRef = useRef(0);
//   const lastMissingConversationRefetchAtRef = useRef(0);

//   activeConversationIdRef.current = activeConversationId;

//   useEffect(() => { openRef.current = !!open; }, [open]);
//   useEffect(() => { chatPageActiveRef.current = !!chatPageActive; }, [chatPageActive]);

//   // ─── Conversations list ───
//   const {
//     data: conversations,
//     loading: listLoading,
//     error: listError,
//     refetch: refetchList,
//     setData: setConversations,
//   } = useSmartFetch({
//     pageKey: "chat.list",
//     enabled: !!loggedInUserId && enabled,
//     fetcher: chatService.listChats,
//     select: (res) => {
//       const list = res?.data ?? [];
//       return Array.isArray(list) ? list.map(normalizeConversation) : [];
//     },
//     minFetchInterval: hasSocketUrl ? 24 * 60 * 60 * 1000 : 60 * 1000,
//   });

//   useEffect(() => {
//     conversationsRef.current = Array.isArray(conversations) ? conversations : [];
//     debugChat("conversations list updated", { count: conversationsRef.current.length }, "[CHAT_PROVIDER]");
//   }, [conversations]);

//   const refetchListDebug = useCallback(
//     (opts) => {
//       debugChat("refetchList() called", opts || null, "[CHAT_PROVIDER]");
//       return refetchList(opts);
//     },
//     [refetchList],
//   );

//   const writeConversations = useCallback(
//     (nextList) => {
//       const list = Array.isArray(nextList) ? nextList : [];
//       conversationsRef.current = list;
//       setConversations(list);
//     },
//     [setConversations],
//   );

//   // ─── Messages (extracted hook) ───
//   const chatMessages = useChatMessages({
//     normalizeMessage,
//     loggedInUserId,
//     currentUserName,
//     activeConversationIdRef,
//     conversationsRef,
//     writeConversations,
//   });

//   const {
//     messages, setMessages, messagesLoading, messagesError,
//     hasMoreMessages, loadingOlder, lastOpenedUnreadCount, setLastOpenedUnreadCount,
//     messagesRef, joinedRoomsRef, writeMessages,
//     fetchLatestMessages, loadOlderMessages, refetchMessages,
//     sendMessage, retryMessage, editMessage, deleteMessage,
//   } = chatMessages;

//   const refetchMessagesRef = useRef(refetchMessages);
//   useEffect(() => { refetchMessagesRef.current = refetchMessages; }, [refetchMessages]);

//   // ─── Reactions persistence (capped to prevent bloat) ───
//   useEffect(() => {
//     try {
//       const keys = Object.keys(reactions);
//       if (keys.length === 0) {
//         localStorage.removeItem("hrms-chat:reactions");
//         return;
//       }
//       // Keep only the most recent 200 message reactions to prevent localStorage bloat
//       if (keys.length > 200) {
//         const trimmed = {};
//         keys.slice(-200).forEach((k) => { trimmed[k] = reactions[k]; });
//         setReactions(trimmed);
//         return; // will re-trigger this effect with trimmed data
//       }
//       localStorage.setItem("hrms-chat:reactions", JSON.stringify(reactions));
//     } catch { /* */ }
//   }, [reactions]);

//   // Merge reactions from API messages
//   useEffect(() => {
//     if (!Array.isArray(messages) || !messages.length) return;
//     const fromApi = {};
//     let hasNew = false;
//     for (const m of messages) {
//       const msgId = m?._id || m?.id;
//       const apiReactions = m?.reactions;
//       if (!msgId || !apiReactions) continue;

//       if (Array.isArray(apiReactions)) {
//         for (const r of apiReactions) {
//           if (!r?.emoji || !r?.userId) continue;
//           if (!fromApi[msgId]) fromApi[msgId] = {};
//           if (!fromApi[msgId][r.emoji]) fromApi[msgId][r.emoji] = [];
//           const uid = String(r.userId);
//           if (!fromApi[msgId][r.emoji].includes(uid)) {
//             fromApi[msgId][r.emoji].push(uid);
//           }
//           hasNew = true;
//         }
//       } else if (typeof apiReactions === "object") {
//         for (const [emoji, val] of Object.entries(apiReactions)) {
//           if (Array.isArray(val) && val.length > 0) {
//             if (!fromApi[msgId]) fromApi[msgId] = {};
//             fromApi[msgId][emoji] = val.map(String);
//             hasNew = true;
//           }
//         }
//       }
//     }
//     if (hasNew) {
//       setReactions((prev) => {
//         const merged = { ...prev };
//         for (const [msgId, emojis] of Object.entries(fromApi)) {
//           merged[msgId] = { ...(merged[msgId] || {}), ...emojis };
//         }
//         return merged;
//       });
//     }
//   }, [messages]);

//   // ─── Conversation changes -> fetch messages ───
//   useEffect(() => {
//     if (activeConversationId) {
//       fetchLatestMessages(activeConversationId);
//     } else {
//       setMessages([]);
//     }
//   }, [activeConversationId, fetchLatestMessages, setMessages]);

//   // Periodic background refetch (updates seenBy / blue ticks)
//   useEffect(() => {
//     if (!activeConversationId || !chatPageActive || !open) return;
//     const interval = setInterval(() => {
//       refetchMessagesRef.current?.({ background: true });
//     }, 20000);
//     return () => clearInterval(interval);
//   }, [activeConversationId, chatPageActive, open]);

//   // ─── Unread counts persistence ───
//   const unreadStorageKey = useMemo(
//     () => loggedInUserId ? `hrms-chat:unread:${String(loggedInUserId)}` : "",
//     [loggedInUserId],
//   );

//   const loadedUnreadForUserIdRef = useRef("");

//   useEffect(() => {
//     if (!unreadStorageKey) {
//       loadedUnreadForUserIdRef.current = "";
//       setUnreadByConversationId({});
//       return;
//     }
//     if (loadedUnreadForUserIdRef.current === unreadStorageKey) return;
//     loadedUnreadForUserIdRef.current = unreadStorageKey;

//     try {
//       const raw = localStorage.getItem(unreadStorageKey);
//       if (!raw) { setUnreadByConversationId({}); return; }
//       const parsed = JSON.parse(raw);
//       if (!parsed || typeof parsed !== "object") { setUnreadByConversationId({}); return; }
//       const next = {};
//       for (const [k, v] of Object.entries(parsed)) {
//         const n = Number(v) || 0;
//         if (n > 0) next[String(k)] = n;
//       }
//       setUnreadByConversationId(next);
//     } catch { setUnreadByConversationId({}); }
//   }, [unreadStorageKey]);

//   useEffect(() => {
//     if (!unreadStorageKey) return;
//     try {
//       const cleaned = {};
//       for (const [k, v] of Object.entries(unreadByConversationId || {})) {
//         const n = Number(v) || 0;
//         if (n > 0) cleaned[String(k)] = n;
//       }
//       if (!Object.keys(cleaned).length) localStorage.removeItem(unreadStorageKey);
//       else localStorage.setItem(unreadStorageKey, JSON.stringify(cleaned));
//     } catch {
//       debugChat("Failed to persist unread counts", { unreadStorageKey }, "[CHAT_PROVIDER]");
//     }
//   }, [unreadByConversationId, unreadStorageKey]);

//   useEffect(() => {
//     debugChat("unreadByConversationId updated", summarizeUnread(unreadByConversationId), "[CHAT_PROVIDER]");
//   }, [unreadByConversationId]);

//   // ─── Room management ───
//   const ensureJoinedRoom = useCallback((conversationId) => {
//     if (!hasSocketUrl || !socket.connected) return;
//     const roomId = conversationId ? String(conversationId) : "";
//     if (!roomId || joinedRoomsRef.current.has(roomId)) return;
//     try {
//       socket.emit("joinConversation", roomId);
//       joinedRoomsRef.current.add(roomId);
//     } catch {
//       debugChat("Failed to join conversation room", { roomId }, "[CHAT_PROVIDER]");
//     }
//   }, [joinedRoomsRef]);

//   const syncJoinedRooms = useCallback(() => {
//     if (!socket.connected) return;
//     const target = new Set(
//       (conversationsRef.current || [])
//         .map((c) => String(c?.id ?? c?._id))
//         .filter(Boolean),
//     );
//     const joined = joinedRoomsRef.current;
//     for (const roomId of Array.from(target)) {
//       if (joined.has(roomId)) continue;
//       socket.emit("joinConversation", roomId);
//       joined.add(roomId);
//     }
//   }, [joinedRoomsRef]);

//   const lastSyncRoomsAtRef = useRef(0);
//   useEffect(() => {
//     if (!hasSocketUrl || !socket.connected) return;
//     const now = Date.now();
//     if (now - lastSyncRoomsAtRef.current < 3000) return;
//     lastSyncRoomsAtRef.current = now;
//     syncJoinedRooms();
//   }, [conversations, syncJoinedRooms]);

//   // ─── Incoming message handler ───
//   const applyIncomingMessage = useCallback(
//     (incoming) => {
//       if (!incoming || typeof incoming !== "object") return;
//       const nextIncoming = normalizeMessage(incoming);
//       const convIdRaw = nextIncoming?.conversationId ?? null;
//       const convId = convIdRaw != null ? String(convIdRaw) : "";
//       if (!convId) return;

//       if (!joinedRoomsRef.current.has(convId)) ensureJoinedRoom(convId);

//       const existsInSidebar = (conversationsRef.current || []).some(
//         (c) => String(c?._id ?? c?.id) === convId,
//       );

//       if (!existsInSidebar) {
//         const newConversation = normalizeConversation({
//           _id: convId, id: convId, conversationId: convId, isGroup: false,
//           user: { userId: nextIncoming.senderId, name: nextIncoming.senderName },
//           members: [{ userId: nextIncoming.senderId, name: nextIncoming.senderName }],
//           lastMessage: nextIncoming, updatedAt: nextIncoming.createdAt, messages: [nextIncoming],
//         });
//         writeConversations([newConversation, ...(conversationsRef.current || [])]);
//       }

//       const activeId = activeConversationIdRef.current;
//       const isViewingConversation =
//         openRef.current && chatPageActiveRef.current && String(activeId) === convId;

//       if (isViewingConversation) {
//         const list = Array.isArray(messagesRef.current) ? messagesRef.current : [];
//         const exactServerIdExists =
//           nextIncoming?.id != null && list.some((m) => String(m?.id) === String(nextIncoming.id));

//         if (exactServerIdExists) {
//           writeMessages(list.map((m) =>
//             String(m?.id) === String(nextIncoming.id)
//               ? { ...m, ...nextIncoming, pending: false, failed: false }
//               : m,
//           ));
//         } else {
//           // Match optimistic (pending) messages by sender + text + conversation
//           // Use multiple strategies: tempId match, then text+sender match
//           const optimisticIndex = list.findIndex((m) => {
//             if (m?.pending !== true) return false;
//             if (String(m?.conversationId) !== convId) return false;
//             if (String(m?.senderId) !== String(nextIncoming?.senderId)) return false;

//             // Strategy 1: tempId match (if server echoes it back)
//             if (m?.tempId && nextIncoming?.tempId && m.tempId === nextIncoming.tempId) return true;

//             // Strategy 2: text match (most reliable for optimistic matching)
//             const mText = String(m?.text ?? "").trim();
//             const inText = String(nextIncoming?.text ?? "").trim();
//             if (mText && inText && mText === inText) return true;

//             return false;
//           });
//           if (optimisticIndex >= 0) {
//             const next = [...list];
//             next[optimisticIndex] = {
//               ...next[optimisticIndex],
//               ...nextIncoming,
//               pending: false,
//               failed: false,
//               tempId: undefined, // clear tempId after match
//             };
//             writeMessages(next);
//           } else {
//             // Final dedup: check if exact same text+sender already exists (within last 60s)
//             const incomingTime = nextIncoming?.createdAt ? new Date(nextIncoming.createdAt).getTime() : Date.now();
//             const isDupe = list.some((m) => {
//               if (String(m?.senderId) !== String(nextIncoming?.senderId)) return false;
//               if (String(m?.text ?? "").trim() !== String(nextIncoming?.text ?? "").trim()) return false;
//               const mTime = m?.createdAt ? new Date(m.createdAt).getTime() : 0;
//               return mTime && Math.abs(incomingTime - mTime) < 5000;
//             });
//             if (!isDupe) {
//               writeMessages([...list, nextIncoming]);
//             }
//           }
//         }
//       }

//       // Update sidebar conversation
//       const prevConversations = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
//       if (!prevConversations.length) return;

//       let found = false;
//       const next = prevConversations.map((c) => {
//         if (String(c?._id ?? c?.id) !== convId) return c;
//         found = true;

//         const prevLast = c?.lastMessage;
//         const nextLast =
//           prevLast && typeof prevLast === "object"
//             ? { ...prevLast, text: nextIncoming?.text ?? prevLast?.text ?? "", createdAt: nextIncoming?.createdAt ?? nextIncoming?.updatedAt ?? prevLast?.createdAt ?? null }
//             : nextIncoming?.text ?? prevLast ?? "";

//         const prevMsgs = Array.isArray(c?.messages) ? c.messages : [];
//         const incomingIdStr = nextIncoming?.id != null ? String(nextIncoming.id) : "";
//         const hasExact = incomingIdStr && prevMsgs.some((m) => String(m?.id ?? m?._id) === incomingIdStr);

//         let nextMsgs;
//         if (hasExact) {
//           nextMsgs = prevMsgs.map((m) =>
//             String(m?.id ?? m?._id) === incomingIdStr
//               ? { ...m, ...nextIncoming, pending: false, failed: false }
//               : m,
//           );
//         } else {
//           const sidebarIncomingTime = nextIncoming?.createdAt ? new Date(nextIncoming.createdAt).getTime() : 0;
//           const optIdx = prevMsgs.findIndex(
//             (m) => {
//               if (m?.pending !== true) return false;
//               if (String(m?.conversationId) !== convId) return false;
//               if (String(m?.senderId) !== String(nextIncoming?.senderId)) return false;
//               if (String(m?.text ?? "").trim() !== String(nextIncoming?.text ?? "").trim()) return false;
//               const mTime = m?.createdAt ? new Date(m.createdAt).getTime() : 0;
//               return !sidebarIncomingTime || !mTime || Math.abs(sidebarIncomingTime - mTime) < 30000;
//             },
//           );
//           if (optIdx >= 0) {
//             nextMsgs = [...prevMsgs];
//             nextMsgs[optIdx] = { ...nextMsgs[optIdx], ...nextIncoming, pending: false, failed: false };
//           } else {
//             nextMsgs = [...prevMsgs, nextIncoming];
//           }
//         }

//         return {
//           ...c, lastMessage: nextLast, lastActivity: null,
//           updatedAt: nextIncoming?.createdAt ?? nextIncoming?.updatedAt ?? c?.updatedAt,
//           messages: nextMsgs.slice(-20),
//         };
//       });

//       if (found) writeConversations(next);
//     },
//     [normalizeMessage, normalizeConversation, writeConversations, writeMessages, ensureJoinedRoom, joinedRoomsRef, messagesRef],
//   );

//   // ─── New message handler (called by socket) ───
//   const handleNewMessage = useCallback(
//     (payload) => {
//       lastReceiveMessageAtRef.current = Date.now();
//       lastBackendEventAtRef.current = Date.now();

//       const message = normalizeMessage(payload);
//       if (!message?.conversationId) return;

//       const convId = String(message.conversationId);
//       const activeId = String(activeConversationIdRef.current || "");
//       const isActive = openRef.current && chatPageActiveRef.current && activeId && activeId === convId;

//       ensureJoinedRoom(convId);
//       applyIncomingMessage(message);

//       // Clear typing indicator when a message arrives from the typing user
//       setTypingUsers((prev) => {
//         if (!prev[convId]) return prev;
//         const next = { ...prev };
//         delete next[convId];
//         return next;
//       });

//       const isOwnMessage =
//         message?.senderId != null && loggedInUserId != null && String(message.senderId) === String(loggedInUserId);
//       const isSystemMessage =
//         message?.type === "system" || String(message?.senderId || "") === "system" || message?.isSystem === true;

//       if (isActive && !isOwnMessage && socket.connected && loggedInUserId) {
//         socket.emit("messageSeen", { conversationId: convId, userId: loggedInUserId });
//       }

//       // Dedup
//       const textKeyPart = String(message?.text ?? "").trim();
//       const messageDedupeKey =
//         message?.id != null && String(message.id)
//           ? `msg:${String(message.id)}`
//           : `msg:${convId}:${String(message?.senderId ?? "")}:${String(message?.createdAt ?? "")}:${textKeyPart}`;

//       const seenKeys = recentMessageKeysRef.current;
//       if (seenKeys.size > 2000) seenKeys.clear();
//       const isDuplicate = seenKeys.has(messageDedupeKey);
//       if (!isDuplicate) seenKeys.add(messageDedupeKey);

//       // Sound — skip for own, system, and muted conversations
//       const isMutedConv = mutedConversations.has(convId);
//       if (!isOwnMessage && !isSystemMessage && !isDuplicate && !isMutedConv) {
//         const shouldPlaySound = document.hidden || !isActive;
//         if (shouldPlaySound) {
//           const soundKey = message?.id ?? `${convId}-${message?.createdAt || Date.now()}-${String(message?.senderId ?? "u")}`;
//           requestNotificationSound(soundKey);
//         }
//       }

//       // Unread — skip for own, system, duplicate, and recently selected conversations
//       const isRecentlySelected = recentlySelectedConvRef.current === convId;
//       if (!isOwnMessage && !isSystemMessage && !isActive && !isDuplicate && !isRecentlySelected) {
//         setUnreadByConversationId((prev) => ({
//           ...(prev || {}),
//           [convId]: Number(prev?.[convId] || 0) + 1,
//         }));
//       }
//     },
//     [applyIncomingMessage, loggedInUserId, normalizeMessage, requestNotificationSound, ensureJoinedRoom],
//   );

//   const handleReceiveMessage = handleNewMessage;

//   const handleNewNotification = useCallback(
//     (notif) => {
//       const convId = notif?.conversationId || notif?.chatId || notif?.conversation?._id || null;
//       if (!convId) return;

//       const existsInSidebar = (conversationsRef.current || []).some(
//         (c) => String(c?._id ?? c?.id) === String(convId),
//       );
//       const soundKey = `notif-${convId}-${notif?.id || Date.now()}`;
//       if (document.hidden) requestNotificationSound(soundKey);
//       if (existsInSidebar) return;

//       const now = Date.now();
//       if (now - lastMissingConversationRefetchAtRef.current < 15000) return;
//       lastMissingConversationRefetchAtRef.current = now;
//       refetchListDebug({ background: true });
//     },
//     [refetchListDebug, requestNotificationSound],
//   );

//   // ─── Socket handlers (extracted hook) ───
//   useChatSocketHandlers({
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
//   });

//   // ─── Typing timer cleanup on unmount ───
//   useEffect(() => {
//     return () => { Object.values(typingTimersRef.current).forEach(clearTimeout); };
//   }, []);

//   // Typing auto-clear — only reset timer for changed conversations, not all
//   useEffect(() => {
//     const entries = Object.entries(typingUsers);
//     if (!entries.length) return;

//     entries.forEach(([convId]) => {
//       // Clear existing timer for this conversation (prevents orphans)
//       if (typingTimersRef.current[convId]) {
//         clearTimeout(typingTimersRef.current[convId]);
//       }
//       // Set new 3s auto-clear timer
//       typingTimersRef.current[convId] = setTimeout(() => {
//         delete typingTimersRef.current[convId];
//         setTypingUsers((prev) => {
//           if (!prev[convId]) return prev;
//           const next = { ...prev };
//           delete next[convId];
//           return next;
//         });
//       }, 3000);
//     });

//     // Clean up timers for conversations no longer typing
//     Object.keys(typingTimersRef.current).forEach((convId) => {
//       if (!typingUsers[convId]) {
//         clearTimeout(typingTimersRef.current[convId]);
//         delete typingTimersRef.current[convId];
//       }
//     });
//   }, [typingUsers]);

//   // ─── Background sync: refetch on app resume after idle ───
//   useEffect(() => {
//     let lastHidden = 0;
//     const handleVisibility = () => {
//       if (document.hidden) {
//         lastHidden = Date.now();
//       } else {
//         // If tab was hidden for more than 30 seconds, refetch
//         const idleMs = Date.now() - lastHidden;
//         if (lastHidden > 0 && idleMs > 30000) {
//           refetchList?.({ background: true });
//           const activeId = activeConversationIdRef.current;
//           if (activeId) {
//             refetchMessages?.({ background: true });
//           }
//         }
//       }
//     };
//     document.addEventListener("visibilitychange", handleVisibility);
//     return () => document.removeEventListener("visibilitychange", handleVisibility);
//   }, [refetchList, refetchMessages]);

//   // ─── Computed values ───
//   const activeConversation = useMemo(() => {
//     if (!Array.isArray(conversations) || !activeConversationId) return null;
//     return conversations.find((c) => String(c?.id ?? c?._id) === String(activeConversationId));
//   }, [activeConversationId, conversations]);

//   const hasAnyUnread = useMemo(
//     () => Object.values(unreadByConversationId || {}).some((v) => (Number(v) || 0) > 0),
//     [unreadByConversationId],
//   );

//   const unreadTotalCount = useMemo(() => {
//     return Object.values(unreadByConversationId || {}).reduce((sum, v) => sum + (Number(v) || 0), 0);
//   }, [unreadByConversationId]);

//   const visibleConversations = useMemo(() => {
//     const list = Array.isArray(conversations) ? conversations : [];
//     const filtered = loggedInUserId
//       ? list.filter((c) => {
//         // Filter out meeting room conversations from the chat sidebar
//         const gName = (c?.groupName || "").trim();
//         if (c?.isGroup && (gName.startsWith("Call with ") || gName === "Group Meeting" || gName === "Meeting Chat")) {
//           return false;
//         }
//         if (c?.isGroup) return true;
//         if (c?.isSelfChat) return true;
//         if (c?.user?.userId) {
//           const members = Array.isArray(c?.members) ? c.members : [];
//           if (members.length <= 1 && String(c.user.userId) === String(loggedInUserId)) return true;
//           return String(c.user.userId) !== String(loggedInUserId);
//         }
//         const members = Array.isArray(c?.members) ? c.members : [];
//         if (!members.length) return true;
//         if (members.length === 1) return true;
//         return members.some((m) => String(m?.userId ?? m?.id ?? m?._id) !== String(loggedInUserId));
//       })
//       : list;

//     return [...filtered].sort((a, b) => {
//       const aId = String(a?._id ?? a?.id);
//       const bId = String(b?._id ?? b?.id);
//       const aPinned = pinnedConversations.has(aId) ? 1 : 0;
//       const bPinned = pinnedConversations.has(bId) ? 1 : 0;
//       if (aPinned !== bPinned) return bPinned - aPinned; // pinned first
//       return new Date(b?.updatedAt || b?.createdAt || 0) - new Date(a?.updatedAt || a?.createdAt || 0);
//     });
//   }, [conversations, loggedInUserId, pinnedConversations]);

//   const activeTypingUser = useMemo(() => {
//     if (!activeConversationId) return null;
//     return typingUsers[activeConversationId] || null;
//   }, [activeConversationId, typingUsers]);

//   // ─── Body overflow lock ───
//   useEffect(() => {
//     if (!enabled || !open) return;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => { document.body.style.overflow = prevOverflow; };
//   }, [enabled, open]);

//   // ─── Highlight timer cleanup ───
//   useEffect(() => {
//     return () => {
//       if (highlightTimerRef.current) { window.clearTimeout(highlightTimerRef.current); highlightTimerRef.current = 0; }
//     };
//   }, []);

//   // ─── Actions ───
//   const openChat = useCallback(() => {
//     if (!enabled) return;
//     unlockSound("openChat()", { lazy: false });
//     setOpen(true);
//     ensureJoinedRoom(activeConversationIdRef.current);
//   }, [enabled, ensureJoinedRoom, unlockSound]);

//   const clearActiveConversation = useCallback(() => {
//     setActiveConversationId("");
//     setChatPageActive(false);
//   }, []);

//   const closeChat = useCallback(() => {
//     setOpen(false);
//     setShowSearch(false);
//     clearActiveConversation();
//   }, [clearActiveConversation]);

//   const toggleChat = useCallback(() => {
//     if (!enabled) return;
//     setOpen((prev) => {
//       const next = !prev;
//       if (next) {
//         unlockSound("toggleChat()", { lazy: false });
//         ensureJoinedRoom(activeConversationIdRef.current);
//       } else {
//         clearActiveConversation();
//       }
//       return next;
//     });
//     setShowSearch(false);
//   }, [clearActiveConversation, enabled, ensureJoinedRoom, unlockSound]);

//   const selectConversation = useCallback(
//     (conversationId) => {
//       const id = conversationId ? String(conversationId) : null;
//       const prevUnread = Number(unreadByConversationId?.[id] || 0);
//       setLastOpenedUnreadCount(prevUnread);
//       setActiveConversationId(id);
//       setChatPageActive(true);
//       ensureJoinedRoom(id);

//       // Suppress unread increments for this conversation during switch
//       recentlySelectedConvRef.current = id;
//       setTimeout(() => {
//         if (recentlySelectedConvRef.current === id) recentlySelectedConvRef.current = null;
//       }, 1000);

//       if (id && socket.connected && loggedInUserId) {
//         socket.emit("messageSeen", { conversationId: id, userId: loggedInUserId });
//       }

//       setUnreadByConversationId((prev) => {
//         if (!prev?.[id]) return prev;
//         const next = { ...prev };
//         delete next[id];
//         return next;
//       });
//       setShowSearch(false);
//     },
//     [ensureJoinedRoom, loggedInUserId, unreadByConversationId, setLastOpenedUnreadCount],
//   );

//   const upsertConversation = useCallback(
//     (conversation) => {
//       const key = conversation?._id ?? conversation?.id;
//       if (!key) return;
//       const prevConversations = conversationsRef.current || [];
//       const idx = prevConversations.findIndex((c) => String(c?._id ?? c?.id) === String(key));
//       const next =
//         idx === -1
//           ? [conversation, ...prevConversations]
//           : prevConversations.map((c) =>
//             String(c?._id ?? c?.id) === String(key) ? { ...c, ...conversation } : c,
//           );
//       writeConversations(next);
//     },
//     [writeConversations],
//   );

//   const flashHighlightConversation = useCallback(
//     (conversationId, durationMs = 2500) => {
//       const id = conversationId ? String(conversationId) : "";
//       if (!id) return;
//       setHighlightConversationId(id);
//       if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
//       highlightTimerRef.current = window.setTimeout(
//         () => { setHighlightConversationId((prev) => String(prev) === id ? "" : prev); highlightTimerRef.current = 0; },
//         Math.max(250, Number(durationMs) || 2500),
//       );
//     },
//     [],
//   );

//   const onConversationCreated = useCallback(
//     async (arg) => {
//       const conversationId = typeof arg === "string" ? arg : arg?.conversationId || "";
//       const conversation = typeof arg === "object" ? arg?.conversation : null;
//       if (conversation) upsertConversation(conversation);
//       if (conversationId) {
//         setActiveConversationId(String(conversationId));
//         setChatPageActive(true);
//         ensureJoinedRoom(String(conversationId));
//         flashHighlightConversation(String(conversationId), 2500);
//       }
//       setOpen(true);
//       setShowSearch(false);
//     },
//     [ensureJoinedRoom, flashHighlightConversation, upsertConversation],
//   );

//   const emitTyping = useCallback(() => {
//     const convId = activeConversationIdRef.current;
//     if (!convId || !socket.connected) return;
//     socket.emit("typing", {
//       conversationId: convId,
//       userId: loggedInUserId,
//       userName: currentUserName || "You",
//     });
//   }, [currentUserName, loggedInUserId]);

//   const toggleReaction = useCallback(
//     (messageId, emoji) => {
//       if (!messageId || !emoji) return;
//       const uid = String(loggedInUserId || "me");
//       setReactions((prev) => {
//         const msgReactions = prev[messageId] || {};
//         const users = msgReactions[emoji] || [];
//         const has = users.includes(uid);
//         const nextUsers = has ? users.filter((u) => u !== uid) : [...users, uid];
//         const nextMsgReactions = { ...msgReactions };
//         if (nextUsers.length === 0) delete nextMsgReactions[emoji];
//         else nextMsgReactions[emoji] = nextUsers;
//         return { ...prev, [messageId]: nextMsgReactions };
//       });

//       if (socket.connected) {
//         socket.emit("messageReaction", {
//           conversationId: activeConversationIdRef.current,
//           messageId, emoji, userId: uid, action: "toggle",
//         });
//       }
//     },
//     [loggedInUserId],
//   );

//   // ─── Call functionality ───
//   const webRTC = useWebRTC(loggedInUserId);
//   const [callMinimized, setCallMinimized] = useState(false);

//   // ─── Context value ───
//   const value = useMemo(
//     () => ({
//       enabled, open, setOpen, openChat, closeChat, toggleChat,
//       chatPageActive, setChatPageActive,
//       conversations: visibleConversations, activeConversation,
//       activeConversationId, setActiveConversationId, clearActiveConversation,
//       highlightConversationId, flashHighlightConversation,
//       unreadByConversationId, setUnreadByConversationId,
//       hasAnyUnread, unreadTotalCount,
//       listLoading, listError,
//       messages, messagesLoading, messagesError,
//       hasMoreMessages, loadingOlder, loadOlderMessages,
//       lastOpenedUnreadCount,
//       showSearch, setShowSearch,
//       selectConversation, onConversationCreated,
//       sendMessage, retryMessage, editMessage, deleteMessage,
//       loggedInUserId, socketStatus,
//       emitTyping, activeTypingUser,
//       reactions, toggleReaction,
//       syncJoinedRooms, ensureJoinedRoom,
//       requestNotificationSound,
//       handleReceiveMessage, handleNewNotification,
//       applyIncomingMessage, upsertConversation,
//       refetchList, refetchMessages,
//       setConversations, setMessages,
//       onlineUsers,
//       pinnedConversations, mutedConversations,
//       togglePinConversation, toggleMuteConversation,
//       call: webRTC,
//       callMinimized, setCallMinimized,
//     }),
//     [
//       activeConversation, activeConversationId, activeTypingUser,
//       applyIncomingMessage, chatPageActive, closeChat, clearActiveConversation,
//       deleteMessage, editMessage, emitTyping, enabled, ensureJoinedRoom,
//       flashHighlightConversation, handleNewNotification, handleReceiveMessage,
//       hasAnyUnread, hasMoreMessages, highlightConversationId,
//       listError, listLoading, loadOlderMessages, loadingOlder, loggedInUserId,
//       lastOpenedUnreadCount, messages, messagesError, messagesLoading,
//       reactions, onConversationCreated, open, openChat,
//       refetchList, refetchMessages, requestNotificationSound,
//       selectConversation, sendMessage, retryMessage, toggleReaction,
//       setConversations, setMessages, setChatPageActive, setOpen, setShowSearch,
//       setUnreadByConversationId, showSearch, socketStatus, syncJoinedRooms,
//       toggleChat, unreadByConversationId, unreadTotalCount,
//       onlineUsers, upsertConversation, visibleConversations, webRTC, callMinimized,
//       pinnedConversations, mutedConversations, togglePinConversation, toggleMuteConversation,
//     ],
//   );

//   return (
//     <ChatWidgetContext.Provider value={value}>
//       {children}
//     </ChatWidgetContext.Provider>
//   );
// }


import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useSmartFetch from "../../hooks/useSmartFetch";
import { chatService } from "../../api";
import { useProfile } from "../../context/useProfile";
import { getLoggedInUserId } from "./chatUtils";
import { ChatWidgetContext } from "./ChatWidgetContext";
import socket, { hasSocketUrl } from "../../socket";
import useOnlinePresence from "./useOnlinePresence";
import { debugChat, summarizeUnread } from "../../utils/chatDebug";
import useWebRTC from "./useWebRTC";
import useChatAudio from "./useChatAudio";
import useMessageNormalization from "./useMessageNormalization";
import useChatMessages from "./useChatMessages";
import useChatSocketHandlers from "./useChatSocketHandlers";

export default function ChatWidgetProvider({ enabled = true, children }) {
  const { profile } = useProfile();
  const loggedInUserId = getLoggedInUserId(profile);
  const currentUserName =
    (profile?.firstName && String(profile.firstName).trim()) ||
    (profile?.name && String(profile.name).trim()) ||
    (profile?.email && String(profile.email).trim()) ||
    "You";

  // ─── Extracted hooks ───
  const { unlockSound, requestNotificationSound } = useChatAudio();
  const { normalizeMessage, normalizeConversation } = useMessageNormalization(loggedInUserId, currentUserName);
  const onlineUsers = useOnlinePresence();

  // ─── UI state ───
  const [open, setOpen] = useState(false);
  const [chatPageActive, setChatPageActive] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState("");
  const [highlightConversationId, setHighlightConversationId] = useState("");
  const [unreadByConversationId, setUnreadByConversationId] = useState({});
  const [showSearch, setShowSearch] = useState(false);
  const [socketStatus, setSocketStatus] = useState(
    hasSocketUrl ? "disconnected" : "unavailable",
  );
  const [typingUsers, setTypingUsers] = useState({});
  const [reactions, setReactions] = useState(() => {
    try {
      const raw = localStorage.getItem("hrms-chat:reactions");
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  });

  const [pinnedConversations, setPinnedConversations] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem("hrms-chat:pinned") || "[]")); } catch { return new Set(); }
  });
  const [mutedConversations, setMutedConversations] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem("hrms-chat:muted") || "[]")); } catch { return new Set(); }
  });

  const togglePinConversation = useCallback((convId) => {
    setPinnedConversations((prev) => {
      const next = new Set(prev);
      if (next.has(convId)) next.delete(convId); else next.add(convId);
      localStorage.setItem("hrms-chat:pinned", JSON.stringify([...next]));
      return next;
    });
  }, []);

  const toggleMuteConversation = useCallback((convId) => {
    setMutedConversations((prev) => {
      const next = new Set(prev);
      if (next.has(convId)) next.delete(convId); else next.add(convId);
      localStorage.setItem("hrms-chat:muted", JSON.stringify([...next]));
      return next;
    });
  }, []);

  // ─── Refs ───
  const typingTimersRef = useRef({});
  const activeConversationIdRef = useRef("");
  const openRef = useRef(false);
  const chatPageActiveRef = useRef(false);
  const recentlySelectedConvRef = useRef(null); // suppress unread during switch
  const conversationsRef = useRef([]);
  const recentMessageKeysRef = useRef(new Set());
  const highlightTimerRef = useRef(0);
  const lastReceiveMessageAtRef = useRef(0);
  const lastBackendEventAtRef = useRef(0);
  const lastMissingConversationRefetchAtRef = useRef(0);

  activeConversationIdRef.current = activeConversationId;

  useEffect(() => { openRef.current = !!open; }, [open]);
  useEffect(() => { chatPageActiveRef.current = !!chatPageActive; }, [chatPageActive]);

  // ─── Conversations list ───
  const {
    data: conversations,
    loading: listLoading,
    error: listError,
    refetch: refetchList,
    setData: setConversations,
  } = useSmartFetch({
    pageKey: "chat.list",
    enabled: !!loggedInUserId && enabled,
    fetcher: chatService.listChats,
    select: (res) => {
      const list = res?.data ?? [];
      return Array.isArray(list) ? list.map(normalizeConversation) : [];
    },
    minFetchInterval: hasSocketUrl ? 24 * 60 * 60 * 1000 : 60 * 1000,
  });

  useEffect(() => {
    conversationsRef.current = Array.isArray(conversations) ? conversations : [];
    debugChat("conversations list updated", { count: conversationsRef.current.length }, "[CHAT_PROVIDER]");
  }, [conversations]);

  const refetchListDebug = useCallback(
    (opts) => {
      debugChat("refetchList() called", opts || null, "[CHAT_PROVIDER]");
      return refetchList(opts);
    },
    [refetchList],
  );

  const writeConversations = useCallback(
    (nextList) => {
      const list = Array.isArray(nextList) ? nextList : [];
      conversationsRef.current = list;
      setConversations(list);
    },
    [setConversations],
  );

  // ─── Messages (extracted hook) ───
  const chatMessages = useChatMessages({
    normalizeMessage,
    loggedInUserId,
    currentUserName,
    activeConversationIdRef,
    conversationsRef,
    writeConversations,
  });

  const {
    messages, setMessages, messagesLoading, messagesError,
    hasMoreMessages, loadingOlder, lastOpenedUnreadCount, setLastOpenedUnreadCount,
    messagesRef, joinedRoomsRef, writeMessages,
    fetchLatestMessages, loadOlderMessages, refetchMessages,
    sendMessage, retryMessage, editMessage, deleteMessage,
  } = chatMessages;

  const refetchMessagesRef = useRef(refetchMessages);
  useEffect(() => { refetchMessagesRef.current = refetchMessages; }, [refetchMessages]);

  // ─── Reactions persistence (capped to prevent bloat) ───
  useEffect(() => {
    try {
      const keys = Object.keys(reactions);
      if (keys.length === 0) {
        localStorage.removeItem("hrms-chat:reactions");
        return;
      }
      // Keep only the most recent 200 message reactions to prevent localStorage bloat
      if (keys.length > 200) {
        const trimmed = {};
        keys.slice(-200).forEach((k) => { trimmed[k] = reactions[k]; });
        setReactions(trimmed);
        return; // will re-trigger this effect with trimmed data
      }
      localStorage.setItem("hrms-chat:reactions", JSON.stringify(reactions));
    } catch { /* */ }
  }, [reactions]);

  // Merge reactions from API messages
  useEffect(() => {
    if (!Array.isArray(messages) || !messages.length) return;
    const fromApi = {};
    let hasNew = false;
    for (const m of messages) {
      const msgId = m?._id || m?.id;
      const apiReactions = m?.reactions;
      if (!msgId || !apiReactions) continue;

      if (Array.isArray(apiReactions)) {
        for (const r of apiReactions) {
          if (!r?.emoji || !r?.userId) continue;
          if (!fromApi[msgId]) fromApi[msgId] = {};
          if (!fromApi[msgId][r.emoji]) fromApi[msgId][r.emoji] = [];
          const uid = String(r.userId);
          if (!fromApi[msgId][r.emoji].includes(uid)) {
            fromApi[msgId][r.emoji].push(uid);
          }
          hasNew = true;
        }
      } else if (typeof apiReactions === "object") {
        for (const [emoji, val] of Object.entries(apiReactions)) {
          if (Array.isArray(val) && val.length > 0) {
            if (!fromApi[msgId]) fromApi[msgId] = {};
            fromApi[msgId][emoji] = val.map(String);
            hasNew = true;
          }
        }
      }
    }
    if (hasNew) {
      setReactions((prev) => {
        const merged = { ...prev };
        for (const [msgId, emojis] of Object.entries(fromApi)) {
          merged[msgId] = { ...(merged[msgId] || {}), ...emojis };
        }
        return merged;
      });
    }
  }, [messages]);

  // ─── Conversation changes -> fetch messages ───
  useEffect(() => {
    if (activeConversationId) {
      fetchLatestMessages(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId, fetchLatestMessages, setMessages]);

  // Periodic background refetch (updates seenBy / blue ticks)
  useEffect(() => {
    if (!activeConversationId || !chatPageActive || !open) return;
    const interval = setInterval(() => {
      refetchMessagesRef.current?.({ background: true });
    }, 20000);
    return () => clearInterval(interval);
  }, [activeConversationId, chatPageActive, open]);

  // ─── Unread counts persistence ───
  const unreadStorageKey = useMemo(
    () => loggedInUserId ? `hrms-chat:unread:${String(loggedInUserId)}` : "",
    [loggedInUserId],
  );

  const loadedUnreadForUserIdRef = useRef("");

  useEffect(() => {
    if (!unreadStorageKey) {
      loadedUnreadForUserIdRef.current = "";
      setUnreadByConversationId({});
      return;
    }
    if (loadedUnreadForUserIdRef.current === unreadStorageKey) return;
    loadedUnreadForUserIdRef.current = unreadStorageKey;

    try {
      const raw = localStorage.getItem(unreadStorageKey);
      if (!raw) { setUnreadByConversationId({}); return; }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") { setUnreadByConversationId({}); return; }
      const next = {};
      for (const [k, v] of Object.entries(parsed)) {
        const n = Number(v) || 0;
        if (n > 0) next[String(k)] = n;
      }
      setUnreadByConversationId(next);
    } catch { setUnreadByConversationId({}); }
  }, [unreadStorageKey]);

  useEffect(() => {
    if (!unreadStorageKey) return;
    try {
      const cleaned = {};
      for (const [k, v] of Object.entries(unreadByConversationId || {})) {
        const n = Number(v) || 0;
        if (n > 0) cleaned[String(k)] = n;
      }
      if (!Object.keys(cleaned).length) localStorage.removeItem(unreadStorageKey);
      else localStorage.setItem(unreadStorageKey, JSON.stringify(cleaned));
    } catch {
      debugChat("Failed to persist unread counts", { unreadStorageKey }, "[CHAT_PROVIDER]");
    }
  }, [unreadByConversationId, unreadStorageKey]);

  useEffect(() => {
    debugChat("unreadByConversationId updated", summarizeUnread(unreadByConversationId), "[CHAT_PROVIDER]");
  }, [unreadByConversationId]);

  // ─── Room management ───
  const ensureJoinedRoom = useCallback((conversationId) => {
    if (!hasSocketUrl || !socket.connected) return;
    const roomId = conversationId ? String(conversationId) : "";
    if (!roomId || joinedRoomsRef.current.has(roomId)) return;
    try {
      socket.emit("joinConversation", roomId);
      joinedRoomsRef.current.add(roomId);
    } catch {
      debugChat("Failed to join conversation room", { roomId }, "[CHAT_PROVIDER]");
    }
  }, [joinedRoomsRef]);

  const syncJoinedRooms = useCallback(() => {
    if (!socket.connected) return;
    const target = new Set(
      (conversationsRef.current || [])
        .map((c) => String(c?.id ?? c?._id))
        .filter(Boolean),
    );
    const joined = joinedRoomsRef.current;
    for (const roomId of Array.from(target)) {
      if (joined.has(roomId)) continue;
      socket.emit("joinConversation", roomId);
      joined.add(roomId);
    }
  }, [joinedRoomsRef]);

  const lastSyncRoomsAtRef = useRef(0);
  useEffect(() => {
    if (!hasSocketUrl || !socket.connected) return;
    const now = Date.now();
    if (now - lastSyncRoomsAtRef.current < 3000) return;
    lastSyncRoomsAtRef.current = now;
    syncJoinedRooms();
  }, [conversations, syncJoinedRooms]);

  // ─── Incoming message handler ───
  const applyIncomingMessage = useCallback(
    (incoming) => {
      if (!incoming || typeof incoming !== "object") return;
      const nextIncoming = normalizeMessage(incoming);
      const convIdRaw = nextIncoming?.conversationId ?? null;
      const convId = convIdRaw != null ? String(convIdRaw) : "";
      if (!convId) return;

      if (!joinedRoomsRef.current.has(convId)) ensureJoinedRoom(convId);

      const existsInSidebar = (conversationsRef.current || []).some(
        (c) => String(c?._id ?? c?.id) === convId,
      );

      if (!existsInSidebar) {
        const newConversation = normalizeConversation({
          _id: convId, id: convId, conversationId: convId, isGroup: false,
          user: { userId: nextIncoming.senderId, name: nextIncoming.senderName },
          members: [{ userId: nextIncoming.senderId, name: nextIncoming.senderName }],
          lastMessage: nextIncoming, updatedAt: nextIncoming.createdAt, messages: [nextIncoming],
        });
        writeConversations([newConversation, ...(conversationsRef.current || [])]);
      }

      const activeId = activeConversationIdRef.current;
      const isViewingConversation =
        openRef.current && chatPageActiveRef.current && String(activeId) === convId;

      if (isViewingConversation) {
        const list = Array.isArray(messagesRef.current) ? messagesRef.current : [];
        const exactServerIdExists =
          nextIncoming?.id != null && list.some((m) => String(m?.id) === String(nextIncoming.id));

        if (exactServerIdExists) {
          writeMessages(list.map((m) =>
            String(m?.id) === String(nextIncoming.id)
              ? { ...m, ...nextIncoming, pending: false, failed: false }
              : m,
          ));
        } else {
          // Match optimistic (pending) messages by sender + text + conversation
          // Use multiple strategies: tempId match, then text+sender match
          const optimisticIndex = list.findIndex((m) => {
            if (m?.pending !== true) return false;
            if (String(m?.conversationId) !== convId) return false;
            if (String(m?.senderId) !== String(nextIncoming?.senderId)) return false;

            // Strategy 1: tempId match (if server echoes it back)
            if (m?.tempId && nextIncoming?.tempId && m.tempId === nextIncoming.tempId) return true;

            // Strategy 2: text match (most reliable for optimistic matching)
            const mText = String(m?.text ?? "").trim();
            const inText = String(nextIncoming?.text ?? "").trim();
            if (mText && inText && mText === inText) return true;

            return false;
          });
          if (optimisticIndex >= 0) {
            const next = [...list];
            next[optimisticIndex] = {
              ...next[optimisticIndex],
              ...nextIncoming,
              pending: false,
              failed: false,
              tempId: undefined, // clear tempId after match
            };
            writeMessages(next);
          } else {
            // Final dedup: check if exact same text+sender already exists (within last 60s)
            const incomingTime = nextIncoming?.createdAt ? new Date(nextIncoming.createdAt).getTime() : Date.now();
            const isDupe = list.some((m) => {
              if (String(m?.senderId) !== String(nextIncoming?.senderId)) return false;
              if (String(m?.text ?? "").trim() !== String(nextIncoming?.text ?? "").trim()) return false;
              const mTime = m?.createdAt ? new Date(m.createdAt).getTime() : 0;
              return mTime && Math.abs(incomingTime - mTime) < 5000;
            });
            if (!isDupe) {
              writeMessages([...list, nextIncoming]);
            }
          }
        }
      }

      // Update sidebar conversation
      const prevConversations = Array.isArray(conversationsRef.current) ? conversationsRef.current : [];
      if (!prevConversations.length) return;

      let found = false;
      const next = prevConversations.map((c) => {
        if (String(c?._id ?? c?.id) !== convId) return c;
        found = true;

        const prevLast = c?.lastMessage;
        const nextLast =
          prevLast && typeof prevLast === "object"
            ? { ...prevLast, text: nextIncoming?.text ?? prevLast?.text ?? "", createdAt: nextIncoming?.createdAt ?? nextIncoming?.updatedAt ?? prevLast?.createdAt ?? null }
            : nextIncoming?.text ?? prevLast ?? "";

        const prevMsgs = Array.isArray(c?.messages) ? c.messages : [];
        const incomingIdStr = nextIncoming?.id != null ? String(nextIncoming.id) : "";
        const hasExact = incomingIdStr && prevMsgs.some((m) => String(m?.id ?? m?._id) === incomingIdStr);

        let nextMsgs;
        if (hasExact) {
          nextMsgs = prevMsgs.map((m) =>
            String(m?.id ?? m?._id) === incomingIdStr
              ? { ...m, ...nextIncoming, pending: false, failed: false }
              : m,
          );
        } else {
          const sidebarIncomingTime = nextIncoming?.createdAt ? new Date(nextIncoming.createdAt).getTime() : 0;
          const optIdx = prevMsgs.findIndex(
            (m) => {
              if (m?.pending !== true) return false;
              if (String(m?.conversationId) !== convId) return false;
              if (String(m?.senderId) !== String(nextIncoming?.senderId)) return false;
              if (String(m?.text ?? "").trim() !== String(nextIncoming?.text ?? "").trim()) return false;
              const mTime = m?.createdAt ? new Date(m.createdAt).getTime() : 0;
              return !sidebarIncomingTime || !mTime || Math.abs(sidebarIncomingTime - mTime) < 30000;
            },
          );
          if (optIdx >= 0) {
            nextMsgs = [...prevMsgs];
            nextMsgs[optIdx] = { ...nextMsgs[optIdx], ...nextIncoming, pending: false, failed: false };
          } else {
            nextMsgs = [...prevMsgs, nextIncoming];
          }
        }

        return {
          ...c, lastMessage: nextLast, lastActivity: null,
          updatedAt: nextIncoming?.createdAt ?? nextIncoming?.updatedAt ?? c?.updatedAt,
          messages: nextMsgs.slice(-20),
        };
      });

      if (found) writeConversations(next);
    },
    [normalizeMessage, normalizeConversation, writeConversations, writeMessages, ensureJoinedRoom, joinedRoomsRef, messagesRef],
  );

  // ─── New message handler (called by socket) ───
  const handleNewMessage = useCallback(
    (payload) => {
      lastReceiveMessageAtRef.current = Date.now();
      lastBackendEventAtRef.current = Date.now();

      const message = normalizeMessage(payload);
      if (!message?.conversationId) return;

      const convId = String(message.conversationId);
      const activeId = String(activeConversationIdRef.current || "");
      const isActive = openRef.current && chatPageActiveRef.current && activeId && activeId === convId;

      ensureJoinedRoom(convId);
      applyIncomingMessage(message);

      // Clear typing indicator when a message arrives from the typing user
      setTypingUsers((prev) => {
        if (!prev[convId]) return prev;
        const next = { ...prev };
        delete next[convId];
        return next;
      });

      const isOwnMessage =
        message?.senderId != null && loggedInUserId != null && String(message.senderId) === String(loggedInUserId);
      const isSystemMessage =
        message?.type === "system" || String(message?.senderId || "") === "system" || message?.isSystem === true;

      if (isActive && !isOwnMessage && socket.connected && loggedInUserId) {
        socket.emit("messageSeen", { conversationId: convId, userId: loggedInUserId });
      }

      // Dedup
      const textKeyPart = String(message?.text ?? "").trim();
      const messageDedupeKey =
        message?.id != null && String(message.id)
          ? `msg:${String(message.id)}`
          : `msg:${convId}:${String(message?.senderId ?? "")}:${String(message?.createdAt ?? "")}:${textKeyPart}`;

      const seenKeys = recentMessageKeysRef.current;
      if (seenKeys.size > 2000) seenKeys.clear();
      const isDuplicate = seenKeys.has(messageDedupeKey);
      if (!isDuplicate) seenKeys.add(messageDedupeKey);

      // Sound — skip for own, system, and muted conversations
      const isMutedConv = mutedConversations.has(convId);
      if (!isOwnMessage && !isSystemMessage && !isDuplicate && !isMutedConv) {
        const shouldPlaySound = document.hidden || !isActive;
        if (shouldPlaySound) {
          const soundKey = message?.id ?? `${convId}-${message?.createdAt || Date.now()}-${String(message?.senderId ?? "u")}`;
          requestNotificationSound(soundKey);
        }
      }

      // Unread — skip for own, system, duplicate, and recently selected conversations
      const isRecentlySelected = recentlySelectedConvRef.current === convId;
      if (!isOwnMessage && !isSystemMessage && !isActive && !isDuplicate && !isRecentlySelected) {
        setUnreadByConversationId((prev) => ({
          ...(prev || {}),
          [convId]: Number(prev?.[convId] || 0) + 1,
        }));
      }
    },
    [applyIncomingMessage, loggedInUserId, normalizeMessage, requestNotificationSound, ensureJoinedRoom],
  );

  const handleReceiveMessage = handleNewMessage;

  const handleNewNotification = useCallback(
    (notif) => {
      const convId = notif?.conversationId || notif?.chatId || notif?.conversation?._id || null;
      if (!convId) return;

      const existsInSidebar = (conversationsRef.current || []).some(
        (c) => String(c?._id ?? c?.id) === String(convId),
      );
      const soundKey = `notif-${convId}-${notif?.id || Date.now()}`;
      if (document.hidden) requestNotificationSound(soundKey);
      if (existsInSidebar) return;

      const now = Date.now();
      if (now - lastMissingConversationRefetchAtRef.current < 15000) return;
      lastMissingConversationRefetchAtRef.current = now;
      refetchListDebug({ background: true });
    },
    [refetchListDebug, requestNotificationSound],
  );

  // ─── Socket handlers (extracted hook) ───
  useChatSocketHandlers({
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
  });

  // ─── Typing timer cleanup on unmount ───
  useEffect(() => {
    return () => { Object.values(typingTimersRef.current).forEach(clearTimeout); };
  }, []);

  // Typing auto-clear — only reset timer for changed conversations, not all
  useEffect(() => {
    const entries = Object.entries(typingUsers);
    if (!entries.length) return;

    entries.forEach(([convId]) => {
      // Clear existing timer for this conversation (prevents orphans)
      if (typingTimersRef.current[convId]) {
        clearTimeout(typingTimersRef.current[convId]);
      }
      // Set new 3s auto-clear timer
      typingTimersRef.current[convId] = setTimeout(() => {
        delete typingTimersRef.current[convId];
        setTypingUsers((prev) => {
          if (!prev[convId]) return prev;
          const next = { ...prev };
          delete next[convId];
          return next;
        });
      }, 3000);
    });

    // Clean up timers for conversations no longer typing
    Object.keys(typingTimersRef.current).forEach((convId) => {
      if (!typingUsers[convId]) {
        clearTimeout(typingTimersRef.current[convId]);
        delete typingTimersRef.current[convId];
      }
    });
  }, [typingUsers]);

  // ─── Background sync: refetch on app resume after idle ───
  useEffect(() => {
    let lastHidden = 0;
    const handleVisibility = () => {
      if (document.hidden) {
        lastHidden = Date.now();
      } else {
        // If tab was hidden for more than 30 seconds, refetch
        const idleMs = Date.now() - lastHidden;
        if (lastHidden > 0 && idleMs > 30000) {
          refetchList?.({ background: true });
          const activeId = activeConversationIdRef.current;
          if (activeId) {
            refetchMessages?.({ background: true });
          }
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [refetchList, refetchMessages]);

  // ─── Computed values ───
  const activeConversation = useMemo(() => {
    if (!Array.isArray(conversations) || !activeConversationId) return null;
    return conversations.find((c) => String(c?.id ?? c?._id) === String(activeConversationId));
  }, [activeConversationId, conversations]);

  const hasAnyUnread = useMemo(
    () => Object.values(unreadByConversationId || {}).some((v) => (Number(v) || 0) > 0),
    [unreadByConversationId],
  );

  const unreadTotalCount = useMemo(() => {
    return Object.values(unreadByConversationId || {}).reduce((sum, v) => sum + (Number(v) || 0), 0);
  }, [unreadByConversationId]);

  const visibleConversations = useMemo(() => {
    const list = Array.isArray(conversations) ? conversations : [];
    const filtered = loggedInUserId
      ? list.filter((c) => {
        // Filter out meeting room conversations from the chat sidebar
        const gName = (c?.groupName || "").trim();
        if (c?.isGroup && (gName.startsWith("Call with ") || gName === "Group Meeting" || gName === "Meeting Chat")) {
          return false;
        }
        if (c?.isGroup) return true;
        if (c?.isSelfChat) return true;
        if (c?.user?.userId) {
          const members = Array.isArray(c?.members) ? c.members : [];
          if (members.length <= 1 && String(c.user.userId) === String(loggedInUserId)) return true;
          return String(c.user.userId) !== String(loggedInUserId);
        }
        const members = Array.isArray(c?.members) ? c.members : [];
        if (!members.length) return true;
        if (members.length === 1) return true;
        return members.some((m) => String(m?.userId ?? m?.id ?? m?._id) !== String(loggedInUserId));
      })
      : list;

    return [...filtered].sort((a, b) => {
      const aId = String(a?._id ?? a?.id);
      const bId = String(b?._id ?? b?.id);
      const aPinned = pinnedConversations.has(aId) ? 1 : 0;
      const bPinned = pinnedConversations.has(bId) ? 1 : 0;
      if (aPinned !== bPinned) return bPinned - aPinned; // pinned first
      return new Date(b?.updatedAt || b?.createdAt || 0) - new Date(a?.updatedAt || a?.createdAt || 0);
    });
  }, [conversations, loggedInUserId, pinnedConversations]);

  const activeTypingUser = useMemo(() => {
    if (!activeConversationId) return null;
    return typingUsers[activeConversationId] || null;
  }, [activeConversationId, typingUsers]);

  // ─── Body overflow lock ───
  useEffect(() => {
    if (!enabled || !open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prevOverflow; };
  }, [enabled, open]);

  // ─── Highlight timer cleanup ───
  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) { window.clearTimeout(highlightTimerRef.current); highlightTimerRef.current = 0; }
    };
  }, []);

  // ─── Actions ───
  const openChat = useCallback(() => {
    if (!enabled) return;
    unlockSound("openChat()", { lazy: false });
    setOpen(true);
    ensureJoinedRoom(activeConversationIdRef.current);
  }, [enabled, ensureJoinedRoom, unlockSound]);

  const clearActiveConversation = useCallback(() => {
    setActiveConversationId("");
    setChatPageActive(false);
  }, []);

  const closeChat = useCallback(() => {
    setOpen(false);
    setShowSearch(false);
    clearActiveConversation();
  }, [clearActiveConversation]);

  const toggleChat = useCallback(() => {
    if (!enabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        unlockSound("toggleChat()", { lazy: false });
        ensureJoinedRoom(activeConversationIdRef.current);
      } else {
        clearActiveConversation();
      }
      return next;
    });
    setShowSearch(false);
  }, [clearActiveConversation, enabled, ensureJoinedRoom, unlockSound]);

  const selectConversation = useCallback(
    (conversationId) => {
      const id = conversationId ? String(conversationId) : null;
      const prevUnread = Number(unreadByConversationId?.[id] || 0);
      setLastOpenedUnreadCount(prevUnread);
      setActiveConversationId(id);
      setChatPageActive(true);
      ensureJoinedRoom(id);

      // Suppress unread increments for this conversation during switch
      recentlySelectedConvRef.current = id;
      setTimeout(() => {
        if (recentlySelectedConvRef.current === id) recentlySelectedConvRef.current = null;
      }, 1000);

      if (id && socket.connected && loggedInUserId) {
        socket.emit("messageSeen", { conversationId: id, userId: loggedInUserId });
      }

      setUnreadByConversationId((prev) => {
        if (!prev?.[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setShowSearch(false);
    },
    [ensureJoinedRoom, loggedInUserId, unreadByConversationId, setLastOpenedUnreadCount],
  );

  const upsertConversation = useCallback(
    (conversation) => {
      const key = conversation?._id ?? conversation?.id;
      if (!key) return;
      const prevConversations = conversationsRef.current || [];
      const idx = prevConversations.findIndex((c) => String(c?._id ?? c?.id) === String(key));
      const next =
        idx === -1
          ? [conversation, ...prevConversations]
          : prevConversations.map((c) =>
            String(c?._id ?? c?.id) === String(key) ? { ...c, ...conversation } : c,
          );
      writeConversations(next);
    },
    [writeConversations],
  );

  const removeConversation = useCallback(
    (convId) => {
      const prev = conversationsRef.current || [];
      writeConversations(prev.filter((c) => String(c?._id ?? c?.id) !== String(convId)));
    },
    [writeConversations],
  );

  const updateConversationField = useCallback(
    (convId, updates) => {
      const prev = conversationsRef.current || [];
      writeConversations(prev.map((c) =>
        String(c?._id ?? c?.id) === String(convId) ? { ...c, ...updates } : c
      ));
    },
    [writeConversations],
  );

  const flashHighlightConversation = useCallback(
    (conversationId, durationMs = 2500) => {
      const id = conversationId ? String(conversationId) : "";
      if (!id) return;
      setHighlightConversationId(id);
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = window.setTimeout(
        () => { setHighlightConversationId((prev) => String(prev) === id ? "" : prev); highlightTimerRef.current = 0; },
        Math.max(250, Number(durationMs) || 2500),
      );
    },
    [],
  );

  const onConversationCreated = useCallback(
    async (arg) => {
      const conversationId = typeof arg === "string" ? arg : arg?.conversationId || "";
      const conversation = typeof arg === "object" ? arg?.conversation : null;
      if (conversation) upsertConversation(conversation);
      if (conversationId) {
        setActiveConversationId(String(conversationId));
        setChatPageActive(true);
        ensureJoinedRoom(String(conversationId));
        flashHighlightConversation(String(conversationId), 2500);
      }
      setOpen(true);
      setShowSearch(false);
    },
    [ensureJoinedRoom, flashHighlightConversation, upsertConversation],
  );

  const emitTyping = useCallback(() => {
    const convId = activeConversationIdRef.current;
    if (!convId || !socket.connected) return;
    socket.emit("typing", {
      conversationId: convId,
      userId: loggedInUserId,
      userName: currentUserName || "You",
    });
  }, [currentUserName, loggedInUserId]);

  const toggleReaction = useCallback(
    (messageId, emoji) => {
      if (!messageId || !emoji) return;
      const uid = String(loggedInUserId || "me");
      setReactions((prev) => {
        const msgReactions = prev[messageId] || {};
        const users = msgReactions[emoji] || [];
        const has = users.includes(uid);
        const nextUsers = has ? users.filter((u) => u !== uid) : [...users, uid];
        const nextMsgReactions = { ...msgReactions };
        if (nextUsers.length === 0) delete nextMsgReactions[emoji];
        else nextMsgReactions[emoji] = nextUsers;
        return { ...prev, [messageId]: nextMsgReactions };
      });

      if (socket.connected) {
        socket.emit("messageReaction", {
          conversationId: activeConversationIdRef.current,
          messageId, emoji, userId: uid, action: "toggle",
        });
      }
    },
    [loggedInUserId],
  );

  // ─── Call functionality ───
  const webRTC = useWebRTC(loggedInUserId);
  const [callMinimized, setCallMinimized] = useState(false);

  // ─── Context value ───
  const value = useMemo(
    () => ({
      enabled, open, setOpen, openChat, closeChat, toggleChat,
      chatPageActive, setChatPageActive,
      conversations: visibleConversations, activeConversation,
      activeConversationId, setActiveConversationId, clearActiveConversation,
      highlightConversationId, flashHighlightConversation,
      unreadByConversationId, setUnreadByConversationId,
      hasAnyUnread, unreadTotalCount,
      listLoading, listError,
      messages, messagesLoading, messagesError,
      hasMoreMessages, loadingOlder, loadOlderMessages,
      lastOpenedUnreadCount,
      showSearch, setShowSearch,
      selectConversation, onConversationCreated,
      sendMessage, retryMessage, editMessage, deleteMessage,
      loggedInUserId, socketStatus,
      emitTyping, activeTypingUser,
      reactions, toggleReaction,
      syncJoinedRooms, ensureJoinedRoom,
      requestNotificationSound,
      handleReceiveMessage, handleNewNotification,
      applyIncomingMessage, upsertConversation,
      refetchList, refetchMessages,
      setConversations, setMessages,
      onlineUsers,
      pinnedConversations, mutedConversations,
      togglePinConversation, toggleMuteConversation,
      call: webRTC,
      callMinimized, setCallMinimized,
      removeConversation, updateConversationField,
    }),
    [
      activeConversation, activeConversationId, activeTypingUser,
      applyIncomingMessage, chatPageActive, closeChat, clearActiveConversation,
      deleteMessage, editMessage, emitTyping, enabled, ensureJoinedRoom,
      flashHighlightConversation, handleNewNotification, handleReceiveMessage,
      hasAnyUnread, hasMoreMessages, highlightConversationId,
      listError, listLoading, loadOlderMessages, loadingOlder, loggedInUserId,
      lastOpenedUnreadCount, messages, messagesError, messagesLoading,
      reactions, onConversationCreated, open, openChat,
      refetchList, refetchMessages, requestNotificationSound,
      selectConversation, sendMessage, retryMessage, toggleReaction,
      setConversations, setMessages, setChatPageActive, setOpen, setShowSearch,
      setUnreadByConversationId, showSearch, socketStatus, syncJoinedRooms,
      toggleChat, unreadByConversationId, unreadTotalCount,
      onlineUsers, upsertConversation, removeConversation, updateConversationField, visibleConversations, webRTC, callMinimized,
      pinnedConversations, mutedConversations, togglePinConversation, toggleMuteConversation,
    ],
  );

  return (
    <ChatWidgetContext.Provider value={value}>
      {children}
    </ChatWidgetContext.Provider>
  );
}

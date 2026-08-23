import { useCallback } from "react";

export default function useMessageNormalization(loggedInUserId, currentUserName) {
    const normalizeMessage = useCallback(
        (message) => {
            if (!message || typeof message !== "object") return message;

            const senderIdRaw =
                message?.senderId ??
                message?.from ??
                message?.fromUserId ??
                message?.userId ??
                message?.sender?.userId ??
                message?.sender?.id ??
                message?.user?._id ??
                null;

            const senderId =
                senderIdRaw && typeof senderIdRaw === "object"
                    ? (senderIdRaw.userId ?? senderIdRaw.id ?? senderIdRaw._id ?? null)
                    : senderIdRaw;

            const senderName =
                message?.senderName ??
                message?.fromName ??
                message?.sender?.name ??
                message?.sender?.fullName ??
                message?.sender?.firstName ??
                message?.user?.name ??
                message?.user?.fullName ??
                message?.user?.firstName ??
                null;

            const normalizedIdRaw =
                message?.id ?? message?._id ?? message?.tempId ?? null;
            const normalizedIdFromObj =
                normalizedIdRaw && typeof normalizedIdRaw === "object"
                    ? (normalizedIdRaw.id ?? normalizedIdRaw._id ?? normalizedIdRaw.tempId ?? null)
                    : normalizedIdRaw;
            // Fallback: generate a stable ID from content to prevent null keys
            const normalizedId = normalizedIdFromObj
                || `gen-${String(message?.conversationId || "")}-${String(message?.senderId || "")}-${String(message?.createdAt || Date.now())}`;

            const normalizedConversationIdRaw =
                message?.conversationId ??
                message?.chatId ??
                message?.conversation?.id ??
                message?.conversation?._id ??
                message?.conversation ??
                null;

            const normalizedConversationId =
                normalizedConversationIdRaw &&
                    typeof normalizedConversationIdRaw === "object"
                    ? (normalizedConversationIdRaw.conversationId ??
                        normalizedConversationIdRaw.chatId ??
                        normalizedConversationIdRaw.id ??
                        normalizedConversationIdRaw._id ??
                        null)
                    : normalizedConversationIdRaw;

            const textRaw = message?.text ?? message?.message ?? "";
            const normalizedText =
                typeof textRaw === "string"
                    ? textRaw
                    : typeof textRaw === "number"
                        ? String(textRaw)
                        : "";

            return {
                ...message,
                id: normalizedId,
                _id: message?._id ?? normalizedId,
                conversationId: normalizedConversationId,
                senderId,
                senderName:
                    senderId != null &&
                        loggedInUserId != null &&
                        String(senderId) === String(loggedInUserId)
                        ? currentUserName || senderName || "You"
                        : typeof senderName === "string" && senderName
                            ? senderName
                            : senderName != null
                                ? String(senderName)
                                : "Unknown",
                text: normalizedText,
                createdAt: message?.createdAt ?? message?.updatedAt ?? null,
                updatedAt: message?.updatedAt ?? message?.createdAt ?? null,
                seenBy: Array.isArray(message?.seenBy)
                    ? message.seenBy
                    : Array.isArray(message?.readBy)
                        ? message.readBy
                        : Array.isArray(message?.seen)
                            ? message.seen
                            : [],
                reactions: message?.reactions || message?.emoji || null,
            };
        },
        [currentUserName, loggedInUserId],
    );

    const normalizeConversation = useCallback((chat) => {
        const id = chat?.id ?? chat?._id ?? chat?.conversationId ?? null;
        const directUser = chat?.user ?? null;

        return {
            ...chat,
            id,
            _id: chat?._id ?? id,
            members: Array.isArray(chat?.members)
                ? chat.members.map((m) =>
                    typeof m === "string" ? { userId: m } : m
                )
                : directUser
                    ? [directUser]
                    : [],
            updatedAt:
                chat?.updatedAt ??
                chat?.lastMessage?.createdAt ??
                chat?.createdAt ??
                new Date().toISOString(),
        };
    }, []);

    return { normalizeMessage, normalizeConversation };
}

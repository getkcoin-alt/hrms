import { useCallback, useEffect, useState } from "react";
import socket, { hasSocketUrl } from "../../socket";

export default function useOnlinePresence() {
    const [onlineUserIds, setOnlineUserIds] = useState(new Set());

    useEffect(() => {
        if (!hasSocketUrl) return;

        const handleOnlineUsers = ({ userIds }) => {
            if (Array.isArray(userIds)) {
                setOnlineUserIds(new Set(userIds.map(String)));
            }
        };

        const handleUserOnline = ({ userId }) => {
            if (!userId) return;
            setOnlineUserIds((prev) => {
                const next = new Set(prev);
                next.add(String(userId));
                return next;
            });
        };

        const handleUserOffline = ({ userId }) => {
            if (!userId) return;
            setOnlineUserIds((prev) => {
                const next = new Set(prev);
                next.delete(String(userId));
                return next;
            });
        };

        socket.on("online-users", handleOnlineUsers);
        socket.on("user-online", handleUserOnline);
        socket.on("user-offline", handleUserOffline);

        // Request current online users list
        if (socket.connected) {
            socket.emit("get-online-users");
        }

        const onConnect = () => {
            socket.emit("get-online-users");
        };
        socket.on("connect", onConnect);

        return () => {
            socket.off("online-users", handleOnlineUsers);
            socket.off("user-online", handleUserOnline);
            socket.off("user-offline", handleUserOffline);
            socket.off("connect", onConnect);
        };
    }, []);

    const isOnline = useCallback(
        (userId) => onlineUserIds.has(String(userId)),
        [onlineUserIds],
    );

    return { onlineUserIds, isOnline };
}

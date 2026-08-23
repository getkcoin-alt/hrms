

// src/socket.js
import { io } from "socket.io-client";
import { debugChat, maskToken } from "./utils/chatDebug";
import { STANDALONE_MODE } from "./config/runtime";

const DEFAULT_SOCKET_WS_URL = "";

const resolveSocketConfig = (raw) => {
  const input = String(raw || "").trim() || DEFAULT_SOCKET_WS_URL;

  if (!input) {
    return { origin: "", path: "/socket.io", configured: false };
  }

  try {
    const url = new URL(input);
    // LIKELY ROOT CAUSE (if you connect but never receive events):
    // the Socket.IO `path` (and/or server namespace) is wrong. Socket.IO can connect to a server
    // but you won't receive room-based events (e.g. `receiveMessage`) if you never actually join
    // the same rooms on the same server path.
    const httpProtocol =
      url.protocol === "wss:"
        ? "https:"
        : url.protocol === "ws:"
          ? "http:"
          : url.protocol;

    const origin = `${httpProtocol}//${url.host}`;
    const path =
      String(url.pathname || "/socket.io")
        .replace(/\/+$/, "")
        .trim() || "/socket.io";

    return { origin, path, configured: true };
  } catch {
    return { origin: "", path: "/socket.io", configured: false };
  }
};

const {
  origin: SOCKET_ORIGIN,
  path: SOCKET_PATH,
  configured: hasConfiguredSocketUrl,
} = resolveSocketConfig(import.meta?.env?.VITE_CHAT_SOCKET_URL);

const hasSocketUrl = !STANDALONE_MODE && hasConfiguredSocketUrl;

debugChat(
  "Resolved socket config",
  {
    envUrl: String(import.meta?.env?.VITE_CHAT_SOCKET_URL || "").trim() || null,
    fallbackUrl: DEFAULT_SOCKET_WS_URL,
    origin: SOCKET_ORIGIN,
    path: SOCKET_PATH,
    configured: hasSocketUrl,
  },
  "[CHAT_SOCKET]",
);

const socket = io(STANDALONE_MODE ? "http://localhost" : SOCKET_ORIGIN, {
  path: SOCKET_PATH,
  transports: ["websocket"],
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 3000,
  reconnectionDelayMax: 8000,
});

let connectionUsers = 0;
let didAttachManagerDebug = false;

export const configureSocketAuth = ({ token, userId } = {}) => {
  socket.auth = {
    ...(socket.auth || {}),
    token: token || "",
    userId: userId || "",
  };

  debugChat(
    "configureSocketAuth()",
    { userId: userId || "", token: maskToken(token) },
    "[CHAT_SOCKET]",
  );
};

const attachManagerDebug = () => {
  if (didAttachManagerDebug) return;
  didAttachManagerDebug = true;

  try {
    socket.io?.on?.("reconnect_attempt", (attempt) => {
      debugChat(
        "manager reconnect_attempt",
        { attempt, connected: socket.connected, id: socket.id || null },
        "[CHAT_SOCKET]",
      );
    });
    socket.io?.on?.("reconnect", (attempt) => {
      debugChat(
        "manager reconnect",
        { attempt, connected: socket.connected, id: socket.id || null },
        "[CHAT_SOCKET]",
      );
    });
    socket.io?.on?.("reconnect_error", (err) => {
      debugChat("manager reconnect_error", err, "[CHAT_SOCKET]");
    });
    socket.io?.on?.("reconnect_failed", () => {
      debugChat("manager reconnect_failed", null, "[CHAT_SOCKET]");
    });
    socket.io?.on?.("error", (err) => {
      debugChat("manager error", err, "[CHAT_SOCKET]");
    });
    socket.on("socketReady", (data) => console.log("socketReady", data));
    socket.on("joinAck", (data) => console.log("joinAck", data));
    socket.on("joinConversationAck", (data) =>
      console.log("joinConversationAck", data)
    );
    socket.on("leaveConversationAck", (data) =>
      console.log("leaveConversationAck", data)
    );
    socket.on("sendMessageAck", (data) => console.log("sendMessageAck", data));
    const engine = socket.io?.engine;
    if (engine?.on) {
      engine.on("upgrade", (transport) => {
        debugChat(
          "engine upgrade",
          { transport: transport?.name || null },
          "[CHAT_SOCKET]",
        );
      });
      engine.on("close", (reason) => {
        debugChat("engine close", { reason }, "[CHAT_SOCKET]");
      });
      engine.on("error", (err) => {
        debugChat("engine error", err, "[CHAT_SOCKET]");
      });
    }
  } catch (err) {
    debugChat("attachManagerDebug failed", err, "[CHAT_SOCKET]");
  }
};

let isConnecting = false;

export const acquireSocket = () => {
  if (!hasSocketUrl) return 0;
  connectionUsers += 1;

  attachManagerDebug();
  debugChat(
    "acquireSocket()",
    { connectionUsers, connected: socket.connected, connecting: isConnecting, id: socket.id || null },
    "[CHAT_SOCKET]",
  );

  if (!socket.connected && !isConnecting) {
    try {
      isConnecting = true;
      debugChat(
        "Before socket.connect()",
        { connectionUsers, origin: SOCKET_ORIGIN, path: SOCKET_PATH },
        "[CHAT_SOCKET]",
      );
      socket.connect();
      debugChat(
        "After socket.connect() attempt",
        { connectionUsers, connected: socket.connected, id: socket.id || null },
        "[CHAT_SOCKET]",
      );
    } catch {
      debugChat("socket.connect() threw", null, "[CHAT_SOCKET]");
    }
  }

  return connectionUsers;
};

// Reset connecting flag on connect/disconnect/error
socket.on("connect", () => { isConnecting = false; });
socket.on("disconnect", () => { isConnecting = false; });
socket.on("connect_error", () => { isConnecting = false; });

export const releaseSocket = () => {
  connectionUsers = Math.max(0, connectionUsers - 1);

  debugChat(
    "releaseSocket()",
    { connectionUsers, connected: socket.connected, id: socket.id || null },
    "[CHAT_SOCKET]",
  );

  if (connectionUsers > 0) return connectionUsers;

  if (socket.connected || socket.active) {
    try {
      debugChat(
        "Before socket.disconnect()",
        { connectionUsers, id: socket.id || null },
        "[CHAT_SOCKET]",
      );
      socket.disconnect();
    } catch {
      debugChat("socket.disconnect() threw", null, "[CHAT_SOCKET]");
    }
  }

  return connectionUsers;
};

export default socket;
export { hasSocketUrl };

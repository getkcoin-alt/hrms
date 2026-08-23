export const maskToken = (token) => {
  const raw = String(token || "");
  if (!raw) return "";
  if (raw.length <= 10) return `${raw.slice(0, 3)}…${raw.slice(-2)}`;
  return `${raw.slice(0, 6)}…${raw.slice(-4)}`;
};

export const summarizeUnread = (unreadByConversationId) => {
  const map = unreadByConversationId && typeof unreadByConversationId === "object"
    ? unreadByConversationId
    : {};
  const entries = Object.entries(map)
    .filter(([, v]) => Number(v) > 0)
    .map(([k, v]) => [String(k), Number(v)]);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  return {
    total,
    conversationsWithUnread: entries.length,
    sample: entries.slice(0, 10),
  };
};

// Temporary debug helper: keep as a simple wrapper so it can be turned off easily later.
export const debugChat = (label, data, prefix = "[CHAT_DEBUG]") => {
  try {
    // Keep it filterable and safe for large payloads.
    if (data === undefined) {
      console.log(`${prefix} ${label}`);
      return;
    }
    console.log(`${prefix} ${label}`, data);
  } catch {
    // ignore
  }
};

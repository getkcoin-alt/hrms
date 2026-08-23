

// export const getLoggedInUserId = (profile) => {
//   const fromProfile =
//     profile?.userId ??
//     profile?.employeeId ??
//     profile?.adminId ??
//     profile?.id ??
//     profile?._id ??
//     null;

//   if (fromProfile != null) return fromProfile;

//   // Fallback: decode JWT payload (no verification) to extract a stable identifier.
//   // This app's Profile API doesn't include `userId`, but chat APIs use numeric string ids.
//   try {
//     const token =
//       (typeof window !== "undefined" && localStorage.getItem("token")) || "";
//     const parts = token.split(".");
//     if (parts.length < 2) return null;
//     const payloadRaw = parts[1].replace(/-/g, "+").replace(/_/g, "/");
//     const json = decodeURIComponent(
//       atob(payloadRaw)
//         .split("")
//         .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
//         .join(""),
//     );
//     const payload = JSON.parse(json);
//     return (
//       payload.userId ??
//       payload.employeeId ??
//       payload.adminId ??
//       payload.id ??
//       payload._id ??
//       payload.sub ??
//       null
//     );
//   } catch {
//     return null;
//   }
// };

// export const getOtherMember = (conversation, loggedInUserId) => {
//   const members = conversation?.members || [];
//   if (!loggedInUserId) return members[0] || null;
//   return members.find((m) => String(m?.userId) !== String(loggedInUserId)) || members[0] || null;
// };

// export const getConversationTitle = (conversation, loggedInUserId) => {
//   if (!conversation) return "";
//   if (conversation.isGroup) return conversation.groupName || "Group";
//   const other = getOtherMember(conversation, loggedInUserId);
//   return other?.name || other?.email || "Chat";
// };

// export const getConversationPhoto = (conversation, loggedInUserId) => {
//   if (!conversation) return null;
//   if (conversation.isGroup) return null;
//   // Try members array first, then direct user object
//   const other = getOtherMember(conversation, loggedInUserId);
//   return other?.photo || conversation?.user?.photo || null;
// };

// export const formatTime = (dateLike) => {
//   if (!dateLike) return "";
//   const date = dateLike instanceof Date ? dateLike : new Date(dateLike);
//   if (Number.isNaN(date.getTime())) return "";
//   return new Intl.DateTimeFormat(undefined, {
//     hour: "2-digit",
//     minute: "2-digit",
//   }).format(date);
// };

// export const isWithinMinutes = (dateLike, minutes) => {
//   if (!dateLike) return false;
//   const date = dateLike instanceof Date ? dateLike : new Date(dateLike);
//   if (Number.isNaN(date.getTime())) return false;
//   return Date.now() - date.getTime() <= minutes * 60 * 1000;
// };

// export const getLastMessageMeta = (conversation) => {
//   const messages = conversation?.messages;
//   const lastFromArray = Array.isArray(messages) && messages.length
//     ? messages[messages.length - 1]
//     : null;

//   const lastId = lastFromArray?._id || null;
//   const lastSenderId = lastFromArray?.senderId || null;
//   const lastSeenBy = Array.isArray(lastFromArray?.seenBy) ? lastFromArray.seenBy : null;
//   const lastCreatedAt = lastFromArray?.createdAt || conversation?.updatedAt || conversation?.createdAt || null;
//   const lastText = conversation?.lastMessage ?? lastFromArray?.text ?? "";

//   return { lastId, lastSenderId, lastSeenBy, lastCreatedAt, lastText };
// };




export const getLoggedInUserId = (profile) => {
  const fromProfile =
    profile?.userId ??
    profile?.employeeId ??
    profile?.adminId ??
    profile?.id ??
    profile?._id ??
    null;

  if (fromProfile != null) return fromProfile;

  // Fallback: decode JWT payload (no verification) to extract a stable identifier.
  // This app's Profile API doesn't include `userId`, but chat APIs use numeric string ids.
  try {
    const token =
      (typeof window !== "undefined" && localStorage.getItem("token")) || "";
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payloadRaw = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(payloadRaw)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    const payload = JSON.parse(json);
    return (
      payload.userId ??
      payload.employeeId ??
      payload.adminId ??
      payload.id ??
      payload._id ??
      payload.sub ??
      null
    );
  } catch {
    return null;
  }
};

export const getOtherMember = (conversation, loggedInUserId) => {
  const members = conversation?.members || [];
  if (!loggedInUserId) return members[0] || null;
  return members.find((m) => String(m?.userId) !== String(loggedInUserId)) || members[0] || null;
};

export const getConversationTitle = (conversation, loggedInUserId) => {
  if (!conversation) return "";
  if (conversation.isGroup) return conversation.groupName || "Group";
  const other = getOtherMember(conversation, loggedInUserId);
  const directUser = conversation?.user;
  const name = other?.name || other?.fullName || other?.firstName
    || directUser?.name || directUser?.fullName || directUser?.firstName
    || other?.email || directUser?.email;
  if (name) return name;
  // Member exists but has no name/email — likely a deleted user
  if (other?.userId || directUser?.userId) return "Deleted User";
  return "Chat";
};

export const getConversationPhoto = (conversation, loggedInUserId) => {
  if (!conversation) return null;
  if (conversation.isGroup) return null;
  // Try members array first, then direct user object
  const other = getOtherMember(conversation, loggedInUserId);
  return other?.photo || conversation?.user?.photo || null;
};

export const formatTime = (dateLike) => {
  if (!dateLike) return "";
  const date = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const isWithinMinutes = (dateLike, minutes) => {
  if (!dateLike) return false;
  const date = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (Number.isNaN(date.getTime())) return false;
  return Date.now() - date.getTime() <= minutes * 60 * 1000;
};

export const getLastMessageMeta = (conversation) => {
  const messages = conversation?.messages;
  const lastFromArray = Array.isArray(messages) && messages.length
    ? messages[messages.length - 1]
    : null;

  const lastId = lastFromArray?._id || null;
  const lastSenderId = lastFromArray?.senderId || null;
  const lastSeenBy = Array.isArray(lastFromArray?.seenBy) ? lastFromArray.seenBy : null;
  const lastCreatedAt = lastFromArray?.createdAt || conversation?.updatedAt || conversation?.createdAt || null;
  const lastText = conversation?.lastMessage ?? lastFromArray?.text ?? "";

  return { lastId, lastSenderId, lastSeenBy, lastCreatedAt, lastText };
};

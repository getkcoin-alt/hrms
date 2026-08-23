

// import { Avatar, Box, Menu, MenuItem, ListItemIcon, ListItemText, Divider, Typography } from "@mui/material";
// import PushPinIcon from "@mui/icons-material/PushPin";
// import VolumeOffIcon from "@mui/icons-material/VolumeOff";
// import VolumeUpIcon from "@mui/icons-material/VolumeUp";
// import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
// import { useState } from "react";
// import { formatTime, getConversationPhoto, getConversationTitle } from "./chatUtils";

// export default function ConversationListItem({
//   conversation,
//   loggedInUserId,
//   active = false,
//   highlighted = false,
//   hasUnread = false,
//   unreadCount = 0,
//   onlineStatus = "online",
//   isPinned = false,
//   isMuted = false,
//   onTogglePin,
//   onToggleMute,
//   onClearChat,
//   onDeleteConversation,
//   onClick,
// }) {
//   const [ctxMenu, setCtxMenu] = useState(null);
//   const title = getConversationTitle(conversation, loggedInUserId);
//   const photo = getConversationPhoto(conversation, loggedInUserId);
//   const safeUnreadCount = Number(unreadCount) || 0;
//   const lastMessageObj = conversation?.lastMessage;
//   const isSelfChat = conversation?.isSelfChat;

//   const getLastMessagePreview = () => {
//     if (typeof lastMessageObj === "string") return lastMessageObj || "Start chatting...";
//     if (!lastMessageObj) return "Start chatting...";

//     const text = lastMessageObj.text || "";
//     const attachments = lastMessageObj.attachments;

//     if (Array.isArray(attachments) && attachments.length > 0 && !text.trim()) {
//       const first = attachments[0];
//       const type = first?.type || "";
//       if (type === "image" || type.startsWith("image")) return "\u{1F4F7} Photo";
//       if (type === "video" || type.startsWith("video")) return "\u{1F3AC} Video";
//       if (type === "audio" || type.startsWith("audio")) return "\u{1F3B5} Audio";
//       return "\u{1F4CE} File";
//     }

//     if (Array.isArray(attachments) && attachments.length > 0 && text.trim()) {
//       return `\u{1F4CE} ${text}`;
//     }

//     return text || "-";
//   };

//   const lastActivity = conversation?.lastActivity;
//   const isLastMsgDeleted = !!(lastMessageObj?.isDeleted);

//   const lastMessageText = lastActivity?.type === "reaction"
//     ? `Reacted ${lastActivity.emoji}`
//     : getLastMessagePreview();

//   const lastTime = conversation?.updatedAt || conversation?.createdAt;

//   const statusColor =
//     onlineStatus === "online" ? "#22c55e" :
//       onlineStatus === "away" ? "#f59e0b" :
//         "#94a3b8";

//   return (
//     <Box
//       onClick={onClick}
//       onContextMenu={(e) => { e.preventDefault(); setCtxMenu({ mouseX: e.clientX, mouseY: e.clientY }); }}
//       sx={{
//         display: "flex",
//         gap: 1.5,
//         px: 1.5,
//         py: 1.25,
//         borderRadius: 2.5,
//         cursor: "pointer",
//         position: "relative",
//         backgroundColor: active
//           ? "rgba(99,102,241,0.08)"
//           : highlighted
//             ? "rgba(139,92,246,0.06)"
//             : "transparent",
//         transition: "all 180ms cubic-bezier(0.4,0,0.2,1)",
//         "&::before": active
//           ? {
//             content: '""',
//             position: "absolute",
//             left: 0,
//             top: "50%",
//             transform: "translateY(-50%)",
//             width: 3,
//             height: 28,
//             borderRadius: 4,
//             background: "linear-gradient(180deg, #6366f1 0%, #8b5cf6 100%)",
//           }
//           : {},
//         "&:hover": {
//           backgroundColor: active
//             ? "rgba(99,102,241,0.1)"
//             : "rgba(0,0,0,0.03)",
//         },
//       }}
//     >
//       <Box sx={{ position: "relative", flexShrink: 0 }}>
//         <Avatar
//           src={photo ? String(photo) : undefined}
//           sx={{
//             width: 50,
//             height: 50,
//             borderRadius: "50%",
//             bgcolor: active ? "rgba(99,102,241,0.10)" : "#f8fafc",
//             color: active ? "#6366f1" : "#64748b",
//             fontSize: 16,
//             fontWeight: 600,
//             border: active
//               ? "1px solid rgba(99,102,241,0.2)"
//               : "1px solid rgba(0,0,0,0.06)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             transition: "all 160ms ease",
//           }}
//         >
//           {title?.[0]?.toUpperCase?.() || "C"}
//         </Avatar>
//         {/* Online status dot */}
//         <Box
//           sx={{
//             position: "absolute",
//             bottom: 1,
//             left: 1,
//             width: 12,
//             height: 12,
//             borderRadius: "50%",
//             backgroundColor: statusColor,
//             border: "2.5px solid #fafbfc",
//           }}
//         />
//       </Box>

//       <Box sx={{ minWidth: 0, flex: 1 }}>
//         <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
//           <Typography
//             variant="body2"
//             noWrap
//             sx={{
//               flex: 1,
//               fontWeight: hasUnread ? 700 : 500,
//               color: active ? "#4338ca" : "#1e293b",
//               fontSize: "0.875rem",
//               letterSpacing: -0.1,
//             }}
//           >
//             {isSelfChat ? `${title} (You)` : title}
//           </Typography>
//           <Typography
//             variant="caption"
//             noWrap
//             sx={{
//               flexShrink: 0,
//               color: hasUnread ? "#6366f1" : "#94a3b8",
//               fontSize: "0.68rem",
//               fontWeight: hasUnread ? 600 : 400,
//             }}
//           >
//             {formatTime(lastTime)}
//           </Typography>
//         </Box>

//         <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: 0.25 }}>
//           <Typography
//             variant="caption"
//             noWrap
//             display="block"
//             sx={{
//               flex: 1,
//               color: isLastMsgDeleted
//                 ? "#b0b8c4"
//                 : lastActivity?.type === "reaction"
//                   ? "#6366f1"
//                   : hasUnread ? "#475569" : "#94a3b8",
//               fontWeight: lastActivity?.type === "reaction" ? 600 : hasUnread ? 500 : 400,
//               fontStyle: isLastMsgDeleted ? "italic" : "normal",
//               fontSize: "0.78rem",
//             }}
//           >
//             {lastMessageText}
//           </Typography>
//           {hasUnread && safeUnreadCount > 0 && (
//             <Box
//               aria-label={`${safeUnreadCount > 99 ? "99+" : safeUnreadCount} unread message${safeUnreadCount === 1 ? "" : "s"}`}
//               role="status"
//               sx={{
//                 minWidth: 20,
//                 height: 20,
//                 borderRadius: 99,
//                 background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 px: 0.6,
//                 flexShrink: 0,
//               }}
//             >
//               <Typography
//                 sx={{
//                   color: "#fff",
//                   fontSize: "0.65rem",
//                   fontWeight: 700,
//                   lineHeight: 1,
//                 }}
//               >
//                 {safeUnreadCount > 99 ? "99+" : safeUnreadCount}
//               </Typography>
//             </Box>
//           )}
//         </Box>
//         {/* Pin & mute indicators */}
//         {(isPinned || isMuted) && (
//           <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", flexShrink: 0 }}>
//             {isPinned && <PushPinIcon sx={{ fontSize: 13, color: "#6366f1", transform: "rotate(45deg)" }} />}
//             {isMuted && <VolumeOffIcon sx={{ fontSize: 13, color: "#94a3b8" }} />}
//           </Box>
//         )}
//       </Box>

//       {/* Right-click context menu */}
//       <Menu
//         open={!!ctxMenu}
//         onClose={() => setCtxMenu(null)}
//         anchorReference="anchorPosition"
//         anchorPosition={ctxMenu ? { top: ctxMenu.mouseY, left: ctxMenu.mouseX } : undefined}
//         PaperProps={{ sx: { borderRadius: 2, minWidth: 150, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" } }}
//       >
//         {onTogglePin && (
//           <MenuItem dense onClick={() => { onTogglePin(); setCtxMenu(null); }}>
//             <ListItemIcon><PushPinIcon fontSize="small" sx={{ color: isPinned ? "#6366f1" : undefined }} /></ListItemIcon>
//             <ListItemText>{isPinned ? "Unpin" : "Pin"}</ListItemText>
//           </MenuItem>
//         )}
//         {onToggleMute && (
//           <MenuItem dense onClick={() => { onToggleMute(); setCtxMenu(null); }}>
//             <ListItemIcon>{isMuted ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}</ListItemIcon>
//             <ListItemText>{isMuted ? "Unmute" : "Mute"}</ListItemText>
//           </MenuItem>
//         )}
//         {(onClearChat || onDeleteConversation) && <Divider sx={{ my: 0.5 }} />}
//         {onClearChat && (
//           <MenuItem dense onClick={() => { onClearChat(); setCtxMenu(null); }}>
//             <ListItemIcon><DeleteSweepIcon fontSize="small" sx={{ color: "#f59e0b" }} /></ListItemIcon>
//             <ListItemText>Clear Chat</ListItemText>
//           </MenuItem>
//         )}
//         {onDeleteConversation && (
//           <MenuItem dense onClick={() => { onDeleteConversation(); setCtxMenu(null); }}>
//             <ListItemIcon><DeleteOutlineIcon fontSize="small" sx={{ color: "#ef4444" }} /></ListItemIcon>
//             <ListItemText>{conversation?.isGroup ? "Leave Group" : "Delete Chat"}</ListItemText>
//           </MenuItem>
//         )}
//       </Menu>
//     </Box>
//   );
// }


import { Avatar, Box, Menu, MenuItem, ListItemIcon, ListItemText, Divider, Typography } from "@mui/material";
import PushPinIcon from "@mui/icons-material/PushPin";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useState } from "react";
import { formatTime, getConversationPhoto, getConversationTitle } from "./chatUtils";

export default function ConversationListItem({
  conversation,
  loggedInUserId,
  active = false,
  highlighted = false,
  hasUnread = false,
  unreadCount = 0,
  onlineStatus = "offline",
  isPinned = false,
  isMuted = false,
  onTogglePin,
  onToggleMute,
  onClearChat,
  onDeleteConversation,
  onClick,
}) {
  const [ctxMenu, setCtxMenu] = useState(null);
  const title = getConversationTitle(conversation, loggedInUserId);
  const photo = getConversationPhoto(conversation, loggedInUserId);
  const safeUnreadCount = Number(unreadCount) || 0;
  const lastMessageObj = conversation?.lastMessage;
  const isSelfChat = conversation?.isSelfChat;

  const getLastMessagePreview = () => {
    if (typeof lastMessageObj === "string") return lastMessageObj || "No messages yet";
    if (!lastMessageObj) return "No messages yet";

    const text = lastMessageObj.text || "";
    const attachments = lastMessageObj.attachments;

    if (Array.isArray(attachments) && attachments.length > 0 && !text.trim()) {
      const first = attachments[0];
      const type = first?.type || "";
      if (type === "image" || type.startsWith("image")) return "\u{1F4F7} Photo";
      if (type === "video" || type.startsWith("video")) return "\u{1F3AC} Video";
      if (type === "audio" || type.startsWith("audio")) return "\u{1F3B5} Audio";
      return "\u{1F4CE} File";
    }

    if (Array.isArray(attachments) && attachments.length > 0 && text.trim()) {
      return `\u{1F4CE} ${text}`;
    }

    return text || "-";
  };

  const lastActivity = conversation?.lastActivity;
  const isLastMsgDeleted = !!(lastMessageObj?.isDeleted);

  const lastMessageText = lastActivity?.type === "reaction"
    ? `Reacted ${lastActivity.emoji}`
    : getLastMessagePreview();

  const lastTime = conversation?.updatedAt || conversation?.createdAt;

  const statusColor =
    onlineStatus === "online" ? "#22c55e" :
      onlineStatus === "away" ? "#f59e0b" :
        "#94a3b8";

  return (
    <Box
      onClick={onClick}
      onContextMenu={(e) => { e.preventDefault(); setCtxMenu({ mouseX: e.clientX, mouseY: e.clientY }); }}
      sx={{
        display: "flex",
        gap: 1.5,
        px: 1.5,
        py: 1.25,
        borderRadius: 2.5,
        cursor: "pointer",
        position: "relative",
        backgroundColor: active
          ? "rgba(99,102,241,0.08)"
          : highlighted
            ? "rgba(139,92,246,0.06)"
            : "transparent",
        transition: "all 180ms cubic-bezier(0.4,0,0.2,1)",
        "&::before": active
          ? {
            content: '""',
            position: "absolute",
            left: 0,
            top: "50%",
            transform: "translateY(-50%)",
            width: 3,
            height: 28,
            borderRadius: 4,
            background: "linear-gradient(180deg, #6366f1 0%, #8b5cf6 100%)",
          }
          : {},
        "&:hover": {
          backgroundColor: active
            ? "rgba(99,102,241,0.1)"
            : "rgba(0,0,0,0.03)",
        },
      }}
    >
      <Box sx={{ position: "relative", flexShrink: 0 }}>
        <Avatar
          src={photo ? String(photo) : undefined}
          sx={{
            width: 50,
            height: 50,
            borderRadius: "50%",
            bgcolor: active ? "rgba(99,102,241,0.10)" : "#f8fafc",
            color: active ? "#6366f1" : "#64748b",
            fontSize: 16,
            fontWeight: 600,
            border: active
              ? "1px solid rgba(99,102,241,0.2)"
              : "1px solid rgba(0,0,0,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 160ms ease",
          }}
        >
          {title?.[0]?.toUpperCase?.() || "C"}
        </Avatar>
        {/* Online status dot — only for 1-on-1 chats */}
        {!conversation?.isGroup && (
          <Box
            sx={{
              position: "absolute",
              bottom: 1,
              left: 1,
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: statusColor,
              border: "2.5px solid #fafbfc",
            }}
          />
        )}
      </Box>

      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          <Typography
            variant="body2"
            noWrap
            sx={{
              flex: 1,
              fontWeight: hasUnread ? 700 : 500,
              color: active ? "#4338ca" : "#1e293b",
              fontSize: "0.875rem",
              letterSpacing: -0.1,
            }}
          >
            {isSelfChat ? `${title} (You)` : title}
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{
              flexShrink: 0,
              color: hasUnread ? "#6366f1" : "#94a3b8",
              fontSize: "0.68rem",
              fontWeight: hasUnread ? 600 : 400,
            }}
          >
            {formatTime(lastTime)}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: 0.25 }}>
          <Typography
            variant="caption"
            noWrap
            display="block"
            sx={{
              flex: 1,
              color: isLastMsgDeleted
                ? "#b0b8c4"
                : lastActivity?.type === "reaction"
                  ? "#6366f1"
                  : hasUnread ? "#475569" : "#94a3b8",
              fontWeight: lastActivity?.type === "reaction" ? 600 : hasUnread ? 500 : 400,
              fontStyle: isLastMsgDeleted ? "italic" : "normal",
              fontSize: "0.78rem",
            }}
          >
            {lastMessageText}
          </Typography>
          {hasUnread && safeUnreadCount > 0 && (
            <Box
              aria-label={`${safeUnreadCount > 99 ? "99+" : safeUnreadCount} unread message${safeUnreadCount === 1 ? "" : "s"}`}
              role="status"
              sx={{
                minWidth: 20,
                height: 20,
                borderRadius: 99,
                background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                px: 0.6,
                flexShrink: 0,
              }}
            >
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  lineHeight: 1,
                }}
              >
                {safeUnreadCount > 99 ? "99+" : safeUnreadCount}
              </Typography>
            </Box>
          )}
        </Box>
        {/* Pin & mute indicators */}
        {(isPinned || isMuted) && (
          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", flexShrink: 0 }}>
            {isPinned && <PushPinIcon sx={{ fontSize: 13, color: "#6366f1", transform: "rotate(45deg)" }} />}
            {isMuted && <VolumeOffIcon sx={{ fontSize: 13, color: "#94a3b8" }} />}
          </Box>
        )}
      </Box>

      {/* Right-click context menu */}
      <Menu
        open={!!ctxMenu}
        onClose={() => setCtxMenu(null)}
        anchorReference="anchorPosition"
        anchorPosition={ctxMenu ? { top: ctxMenu.mouseY, left: ctxMenu.mouseX } : undefined}
        PaperProps={{ sx: { borderRadius: 2, minWidth: 150, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" } }}
      >
        {onTogglePin && (
          <MenuItem dense onClick={() => { onTogglePin(); setCtxMenu(null); }}>
            <ListItemIcon><PushPinIcon fontSize="small" sx={{ color: isPinned ? "#6366f1" : undefined }} /></ListItemIcon>
            <ListItemText>{isPinned ? "Unpin" : "Pin"}</ListItemText>
          </MenuItem>
        )}
        {onToggleMute && (
          <MenuItem dense onClick={() => { onToggleMute(); setCtxMenu(null); }}>
            <ListItemIcon>{isMuted ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}</ListItemIcon>
            <ListItemText>{isMuted ? "Unmute" : "Mute"}</ListItemText>
          </MenuItem>
        )}
        {(onClearChat || onDeleteConversation) && <Divider sx={{ my: 0.5 }} />}
        {onClearChat && (
          <MenuItem dense onClick={() => { onClearChat(); setCtxMenu(null); }}>
            <ListItemIcon><DeleteSweepIcon fontSize="small" sx={{ color: "#f59e0b" }} /></ListItemIcon>
            <ListItemText>Clear Chat</ListItemText>
          </MenuItem>
        )}
        {onDeleteConversation && (
          <MenuItem dense onClick={() => { onDeleteConversation(); setCtxMenu(null); }}>
            <ListItemIcon><DeleteOutlineIcon fontSize="small" sx={{ color: "#ef4444" }} /></ListItemIcon>
            <ListItemText>{conversation?.isGroup ? "Leave Group" : "Delete Chat"}</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </Box>
  );
}

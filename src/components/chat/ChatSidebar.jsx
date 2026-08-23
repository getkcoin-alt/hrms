

// import { Box, Button, IconButton, InputBase, Skeleton, Typography } from "@mui/material";
// import SearchIcon from "@mui/icons-material/Search";
// import CloseIcon from "@mui/icons-material/Close";
// import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
// import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
// import SendIcon from "@mui/icons-material/Send";
// import ConversationListItem from "./ConversationListItem";
// import UserSearchDropdown from "./UserSearchDropdown";
// import { useEffect, useMemo, useRef, useState } from "react";
// import { debugChat, summarizeUnread } from "../../utils/chatDebug";
// import { getConversationTitle, getOtherMember } from "./chatUtils";
// import { SCRIZA_AI_CONVERSATION_ID } from "./chatConstants";

// function ScrizaAIListItem({ active, onClick }) {
//   return (
//     <Box
//       onClick={onClick}
//       sx={{
//         display: "flex",
//         gap: 1.5,
//         px: 1.5,
//         py: 1.25,
//         mx: 1,
//         borderRadius: 2.5,
//         cursor: "pointer",
//         position: "relative",
//         backgroundColor: active ? "rgba(51,71,224,0.08)" : "transparent",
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
//             background: "linear-gradient(180deg, #3347e0 0%, #4f5bf7 100%)",
//           }
//           : {},
//         "&:hover": {
//           backgroundColor: active ? "rgba(51,71,224,0.1)" : "rgba(0,0,0,0.03)",
//         },
//       }}
//     >
//       <Box sx={{ position: "relative", flexShrink: 0 }}>
//         <Box
//           sx={{
//             width: 50,
//             height: 50,
//             borderRadius: "50%",
//             background: "linear-gradient(135deg, #3347e0 0%, #4f5bf7 100%)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//           }}
//         >
//           <SendIcon sx={{ fontSize: 22, color: "#fff", transform: "rotate(-30deg)" }} />
//         </Box>
//         <Box
//           sx={{
//             position: "absolute",
//             bottom: 2,
//             left: 2,
//             width: 10,
//             height: 10,
//             borderRadius: "50%",
//             backgroundColor: "#3b82f6",
//             border: "2px solid #fafbfc",
//           }}
//         />
//       </Box>
//       <Box sx={{ minWidth: 0, flex: 1, display: "flex", alignItems: "center" }}>
//         <Typography
//           variant="body2"
//           noWrap
//           sx={{
//             fontWeight: 700,
//             color: active ? "#2537b0" : "#1e293b",
//             fontSize: "0.875rem",
//             letterSpacing: -0.1,
//           }}
//         >
//           Scriza AI Assistance
//         </Typography>
//       </Box>
//     </Box>
//   );
// }

// export default function ChatSidebar({
//   conversations,
//   loading,
//   loggedInUserId,
//   activeConversationId,
//   highlightConversationId,
//   unreadByConversationId,
//   onSelectConversation,
//   showSearch,
//   setShowSearch,
//   onConversationCreated,
//   onSelectScrizaAI,
//   userRole,
//   onlineUsers,
//   pinnedConversations,
//   mutedConversations,
//   onTogglePin,
//   onToggleMute,
//   onClearChat,
//   onDeleteConversation,
// }) {
//   const [filterText, setFilterText] = useState("");
//   const searchInputRef = useRef(null);

//   useEffect(() => {
//     debugChat(
//       "ChatSidebar render info",
//       {
//         conversationsRendered: Array.isArray(conversations)
//           ? conversations.length
//           : 0,
//         activeConversationId: activeConversationId || null,
//         highlightConversationId: highlightConversationId || null,
//         unread: summarizeUnread(unreadByConversationId),
//       },
//       "[CHAT_SIDEBAR]",
//     );
//   }, [
//     activeConversationId,
//     conversations,
//     highlightConversationId,
//     unreadByConversationId,
//   ]);

//   // Pre-compute titles once when conversations change (not on every keystroke)
//   const titleMap = useMemo(() => {
//     if (!Array.isArray(conversations)) return new Map();
//     const map = new Map();
//     conversations.forEach((c) => {
//       const id = c?._id ?? c?.id;
//       if (id) map.set(String(id), (getConversationTitle(c, loggedInUserId) || "").toLowerCase());
//     });
//     return map;
//   }, [conversations, loggedInUserId]);

//   const filteredConversations = useMemo(() => {
//     if (!filterText.trim() || !Array.isArray(conversations)) return conversations;
//     const q = filterText.trim().toLowerCase();
//     return conversations.filter((c) => {
//       const id = String(c?._id ?? c?.id);
//       return (titleMap.get(id) || "").includes(q);
//     });
//   }, [conversations, filterText, titleMap]);

//   const handlePlusClick = () => {
//     setShowSearch((p) => !p);
//     if (!showSearch) {
//       setTimeout(() => searchInputRef.current?.focus(), 100);
//     }
//   };

//   const isAdmin = userRole === "admin" || userRole === "super_admin";

//   return (
//     <Box
//       sx={{
//         width: { xs: "100%", md: 340 },
//         borderRight: { xs: "none", md: "1px solid rgba(0,0,0,0.06)" },
//         display: "flex",
//         flexDirection: "column",
//         minHeight: 0,
//         backgroundColor: "#fafbfc",
//       }}
//     >
//       {/* Meeting Room Header */}
//       <Box
//         sx={{
//           px: 2,
//           py: 1.5,
//           display: "flex",
//           alignItems: "center",
//           gap: 1.5,
//           borderBottom: "1px solid rgba(0,0,0,0.06)",
//         }}
//       >
//         <Box
//           sx={{
//             width: 36,
//             height: 36,
//             borderRadius: 1.5,
//             background: "rgba(99,102,241,0.12)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             flexShrink: 0,
//           }}
//         >
//           <MeetingRoomIcon sx={{ fontSize: 20, color: "#6366f1" }} />
//         </Box>
//         <Typography
//           variant="subtitle2"
//           sx={{
//             fontWeight: 700,
//             color: "#1e293b",
//             fontSize: "0.95rem",
//           }}
//         >
//           Meeting Room
//         </Typography>
//       </Box>

//       {/* Search bar + "+ Add" button */}
//       <Box
//         sx={{
//           px: 1.5,
//           py: 1.25,
//           display: "flex",
//           alignItems: "center",
//           gap: 0.75,
//           borderBottom: "1px solid rgba(0,0,0,0.05)",
//         }}
//       >
//         <Box
//           onClick={() => searchInputRef.current?.focus()}
//           sx={{
//             flex: 1,
//             display: "flex",
//             alignItems: "center",
//             gap: 1,
//             backgroundColor: "#f1f5f9",
//             borderRadius: 2,
//             px: 1.5,
//             py: 0.6,
//             cursor: "text",
//             transition: "background-color 180ms ease",
//             "&:focus-within": {
//               backgroundColor: "#e8ecf2",
//             },
//           }}
//         >
//           <SearchIcon sx={{ color: "#94a3b8", fontSize: 18 }} />
//           <InputBase
//             inputRef={searchInputRef}
//             value={filterText}
//             onChange={(e) => setFilterText(e.target.value)}
//             placeholder="Search"
//             sx={{
//               flex: 1,
//               fontSize: "0.82rem",
//               color: "#1e293b",
//               "& input::placeholder": {
//                 color: "#94a3b8",
//                 opacity: 1,
//               },
//             }}
//           />
//           {filterText && (
//             <CloseIcon
//               onClick={(e) => {
//                 e.stopPropagation();
//                 setFilterText("");
//                 searchInputRef.current?.focus();
//               }}
//               sx={{
//                 color: "#94a3b8",
//                 fontSize: 16,
//                 cursor: "pointer",
//                 "&:hover": { color: "#64748b" },
//               }}
//             />
//           )}
//         </Box>
//         <Button
//           onClick={handlePlusClick}
//           variant={showSearch ? "contained" : "outlined"}
//           size="small"
//           sx={{
//             minWidth: "auto",
//             px: 1.5,
//             py: 0.5,
//             borderRadius: 99,
//             textTransform: "none",
//             fontWeight: 600,
//             fontSize: "0.78rem",
//             whiteSpace: "nowrap",
//             ...(showSearch
//               ? {
//                 backgroundColor: "#6366f1",
//                 color: "#fff",
//                 "&:hover": { backgroundColor: "#4f46e5" },
//               }
//               : {
//                 borderColor: "rgba(0,0,0,0.15)",
//                 color: "#475569",
//                 "&:hover": {
//                   borderColor: "#6366f1",
//                   color: "#6366f1",
//                   backgroundColor: "rgba(99,102,241,0.04)",
//                 },
//               }),
//           }}
//         >
//           {showSearch ? "Close" : "+ Add"}
//         </Button>
//       </Box>

//       {/* User search dropdown (new chat mode) */}
//       {showSearch && (
//         <Box
//           sx={{
//             px: 1.5,
//             py: 1.25,
//             borderBottom: "1px solid rgba(0,0,0,0.05)",
//             backgroundColor: "#f8f9fb",
//           }}
//         >
//           <UserSearchDropdown onConversationCreated={onConversationCreated} />
//         </Box>
//       )}

//       {/* Conversation list */}
//       <Box
//         sx={{
//           px: 1,
//           py: 0.5,
//           overflowY: "auto",
//           flex: 1,
//           minHeight: 0,
//           "&::-webkit-scrollbar": { width: 4 },
//           "&::-webkit-scrollbar-track": { background: "transparent" },
//           "&::-webkit-scrollbar-thumb": {
//             background: "rgba(0,0,0,0.1)",
//             borderRadius: 4,
//           },
//           "&::-webkit-scrollbar-thumb:hover": {
//             background: "rgba(0,0,0,0.18)",
//           },
//         }}
//       >
//         {/* Scriza AI Assistance - admin only, requires HR Automation feature */}
//         {!loading && isAdmin && onSelectScrizaAI && (
//           <ScrizaAIListItem
//             active={activeConversationId === SCRIZA_AI_CONVERSATION_ID}
//             onClick={() => onSelectScrizaAI()}
//           />
//         )}

//         {loading ? (
//           <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, p: 1 }}>
//             {Array.from({ length: 7 }).map((_, idx) => (
//               <Box
//                 key={idx}
//                 sx={{
//                   display: "flex",
//                   gap: 1.5,
//                   px: 1.5,
//                   py: 1.25,
//                   borderRadius: 2.5,
//                 }}
//               >
//                 <Skeleton
//                   variant="circular"
//                   width={50}
//                   height={50}
//                   sx={{ bgcolor: "rgba(0,0,0,0.06)" }}
//                 />
//                 <Box sx={{ flex: 1, pt: 0.5 }}>
//                   <Skeleton width="55%" height={14} sx={{ bgcolor: "rgba(0,0,0,0.06)", borderRadius: 1 }} />
//                   <Skeleton width="80%" height={12} sx={{ mt: 0.75, bgcolor: "rgba(0,0,0,0.04)", borderRadius: 1 }} />
//                 </Box>
//               </Box>
//             ))}
//           </Box>
//         ) : filteredConversations?.length ? (
//           <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
//             {filteredConversations.map((conversation) => {
//               const conversationId = conversation?.id ?? conversation?._id;
//               const unreadCount = Number(
//                 unreadByConversationId?.[conversationId] || 0,
//               );

//               const otherMember = getOtherMember(conversation, loggedInUserId);
//               const otherUserId = otherMember?.userId;
//               const isOnline = otherUserId && onlineUsers?.isOnline
//                 ? onlineUsers.isOnline(otherUserId)
//                 : false;

//               return (
//                 <ConversationListItem
//                   key={conversationId}
//                   conversation={conversation}
//                   loggedInUserId={loggedInUserId}
//                   active={
//                     String(activeConversationId) === String(conversationId)
//                   }
//                   highlighted={
//                     String(highlightConversationId) === String(conversationId)
//                   }
//                   unreadCount={unreadCount}
//                   hasUnread={unreadCount > 0}
//                   onlineStatus={isOnline ? "online" : "offline"}
//                   isPinned={pinnedConversations?.has?.(conversationId)}
//                   isMuted={mutedConversations?.has?.(conversationId)}
//                   onTogglePin={onTogglePin ? () => onTogglePin(conversationId) : undefined}
//                   onToggleMute={onToggleMute ? () => onToggleMute(conversationId) : undefined}
//                   onClearChat={onClearChat ? () => onClearChat(conversationId) : undefined}
//                   onDeleteConversation={onDeleteConversation ? () => onDeleteConversation(conversationId, conversation) : undefined}
//                   onClick={() => onSelectConversation(conversationId)}
//                 />
//               );
//             })}
//           </Box>
//         ) : filterText.trim() ? (
//           <Box sx={{ px: 2, py: 4, textAlign: "center" }}>
//             <Typography variant="body2" sx={{ color: "#94a3b8" }}>
//               No chats matching "{filterText}"
//             </Typography>
//           </Box>
//         ) : (
//           <Box sx={{ px: 2, py: 6, textAlign: "center" }}>
//             <Box
//               sx={{
//                 width: 56,
//                 height: 56,
//                 borderRadius: 99,
//                 background: "rgba(99,102,241,0.08)",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 mx: "auto",
//                 mb: 2,
//               }}
//             >
//               <ChatBubbleOutlineIcon sx={{ color: "#6366f1", fontSize: 24 }} />
//             </Box>
//             <Typography variant="body2" fontWeight={600} sx={{ color: "#334155" }}>
//               No conversations yet
//             </Typography>
//             <Typography variant="caption" sx={{ color: "#94a3b8", mt: 0.5, display: "block" }}>
//               Click + Add to start messaging
//             </Typography>
//           </Box>
//         )}
//       </Box>
//     </Box>
//   );
// }


import { Box, Button, IconButton, InputBase, Skeleton, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import SendIcon from "@mui/icons-material/Send";
import ConversationListItem from "./ConversationListItem";
import UserSearchDropdown from "./UserSearchDropdown";
import { useEffect, useMemo, useRef, useState } from "react";
import { debugChat, summarizeUnread } from "../../utils/chatDebug";
import { getConversationTitle, getOtherMember } from "./chatUtils";
import { SCRIZA_AI_CONVERSATION_ID } from "./chatConstants";

function ScrizaAIListItem({ active, onClick }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        display: "flex",
        gap: 1.5,
        px: 1.5,
        py: 1.25,
        mx: 1,
        borderRadius: 2.5,
        cursor: "pointer",
        position: "relative",
        backgroundColor: active ? "rgba(51,71,224,0.08)" : "transparent",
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
            background: "linear-gradient(180deg, #3347e0 0%, #4f5bf7 100%)",
          }
          : {},
        "&:hover": {
          backgroundColor: active ? "rgba(51,71,224,0.1)" : "rgba(0,0,0,0.03)",
        },
      }}
    >
      <Box sx={{ position: "relative", flexShrink: 0 }}>
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #3347e0 0%, #4f5bf7 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SendIcon sx={{ fontSize: 22, color: "#fff", transform: "rotate(-30deg)" }} />
        </Box>
        <Box
          sx={{
            position: "absolute",
            bottom: 2,
            left: 2,
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: "#3b82f6",
            border: "2px solid #fafbfc",
          }}
        />
      </Box>
      <Box sx={{ minWidth: 0, flex: 1, display: "flex", alignItems: "center" }}>
        <Typography
          variant="body2"
          noWrap
          sx={{
            fontWeight: 700,
            color: active ? "#2537b0" : "#1e293b",
            fontSize: "0.875rem",
            letterSpacing: -0.1,
          }}
        >
          Scriza AI Assistance
        </Typography>
      </Box>
    </Box>
  );
}

export default function ChatSidebar({
  conversations,
  loading,
  loggedInUserId,
  activeConversationId,
  highlightConversationId,
  unreadByConversationId,
  onSelectConversation,
  showSearch,
  setShowSearch,
  onConversationCreated,
  onSelectScrizaAI,
  userRole,
  onlineUsers,
  pinnedConversations,
  mutedConversations,
  onTogglePin,
  onToggleMute,
  onClearChat,
  onDeleteConversation,
}) {
  const [filterText, setFilterText] = useState("");
  const searchInputRef = useRef(null);

  useEffect(() => {
    debugChat(
      "ChatSidebar render info",
      {
        conversationsRendered: Array.isArray(conversations)
          ? conversations.length
          : 0,
        activeConversationId: activeConversationId || null,
        highlightConversationId: highlightConversationId || null,
        unread: summarizeUnread(unreadByConversationId),
      },
      "[CHAT_SIDEBAR]",
    );
  }, [
    activeConversationId,
    conversations,
    highlightConversationId,
    unreadByConversationId,
  ]);

  // Pre-compute titles once when conversations change (not on every keystroke)
  const titleMap = useMemo(() => {
    if (!Array.isArray(conversations)) return new Map();
    const map = new Map();
    conversations.forEach((c) => {
      const id = c?._id ?? c?.id;
      if (id) map.set(String(id), (getConversationTitle(c, loggedInUserId) || "").toLowerCase());
    });
    return map;
  }, [conversations, loggedInUserId]);

  const filteredConversations = useMemo(() => {
    if (!filterText.trim() || !Array.isArray(conversations)) return conversations;
    const q = filterText.trim().toLowerCase();
    return conversations.filter((c) => {
      const id = String(c?._id ?? c?.id);
      return (titleMap.get(id) || "").includes(q);
    });
  }, [conversations, filterText, titleMap]);

  const handlePlusClick = () => {
    setShowSearch((p) => !p);
  };

  const isAdmin = userRole === "admin" || userRole === "super_admin";

  return (
    <Box
      sx={{
        width: { xs: "100%", md: 340 },
        borderRight: { xs: "none", md: "1px solid rgba(0,0,0,0.06)" },
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        backgroundColor: "#fafbfc",
      }}
    >
      {/* Meeting Room Header */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          borderBottom: "1px solid rgba(0,0,0,0.06)",
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            background: "rgba(99,102,241,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <MeetingRoomIcon sx={{ fontSize: 20, color: "#6366f1" }} />
        </Box>
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 700,
            color: "#1e293b",
            fontSize: "0.95rem",
          }}
        >
          Meeting Room
        </Typography>
      </Box>

      {/* Search bar + "+ Add" button */}
      <Box
        sx={{
          px: 1.5,
          py: 1.25,
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          borderBottom: "1px solid rgba(0,0,0,0.05)",
        }}
      >
        <Box
          onClick={() => searchInputRef.current?.focus()}
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 1,
            backgroundColor: "#f1f5f9",
            borderRadius: 2,
            px: 1.5,
            py: 0.6,
            cursor: "text",
            transition: "background-color 180ms ease",
            "&:focus-within": {
              backgroundColor: "#e8ecf2",
            },
          }}
        >
          <SearchIcon sx={{ color: "#94a3b8", fontSize: 18 }} />
          <InputBase
            inputRef={searchInputRef}
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search"
            sx={{
              flex: 1,
              fontSize: "0.82rem",
              color: "#1e293b",
              "& input::placeholder": {
                color: "#94a3b8",
                opacity: 1,
              },
            }}
          />
          {filterText && (
            <CloseIcon
              onClick={(e) => {
                e.stopPropagation();
                setFilterText("");
                searchInputRef.current?.focus();
              }}
              sx={{
                color: "#94a3b8",
                fontSize: 16,
                cursor: "pointer",
                "&:hover": { color: "#64748b" },
              }}
            />
          )}
        </Box>
        <Button
          onClick={handlePlusClick}
          variant={showSearch ? "contained" : "outlined"}
          size="small"
          sx={{
            minWidth: "auto",
            px: 1.5,
            py: 0.5,
            borderRadius: 99,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.78rem",
            whiteSpace: "nowrap",
            ...(showSearch
              ? {
                backgroundColor: "#6366f1",
                color: "#fff",
                "&:hover": { backgroundColor: "#4f46e5" },
              }
              : {
                borderColor: "rgba(0,0,0,0.15)",
                color: "#475569",
                "&:hover": {
                  borderColor: "#6366f1",
                  color: "#6366f1",
                  backgroundColor: "rgba(99,102,241,0.04)",
                },
              }),
          }}
        >
          {showSearch ? "Close" : "+ Add"}
        </Button>
      </Box>

      {/* User search dropdown (new chat mode) */}
      {showSearch && (
        <Box
          sx={{
            px: 1.5,
            py: 1.25,
            borderBottom: "1px solid rgba(0,0,0,0.05)",
            backgroundColor: "#f8f9fb",
          }}
        >
          <UserSearchDropdown onConversationCreated={onConversationCreated} />
        </Box>
      )}

      {/* Conversation list */}
      <Box
        sx={{
          px: 1,
          py: 0.5,
          overflowY: "auto",
          flex: 1,
          minHeight: 0,
          "&::-webkit-scrollbar": { width: 4 },
          "&::-webkit-scrollbar-track": { background: "transparent" },
          "&::-webkit-scrollbar-thumb": {
            background: "rgba(0,0,0,0.1)",
            borderRadius: 4,
          },
          "&::-webkit-scrollbar-thumb:hover": {
            background: "rgba(0,0,0,0.18)",
          },
        }}
      >
        {/* Scriza AI Assistance - admin only, requires HR Automation feature */}
        {!loading && isAdmin && onSelectScrizaAI && (
          <ScrizaAIListItem
            active={activeConversationId === SCRIZA_AI_CONVERSATION_ID}
            onClick={() => onSelectScrizaAI()}
          />
        )}

        {loading ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, p: 1 }}>
            {Array.from({ length: 7 }).map((_, idx) => (
              <Box
                key={idx}
                sx={{
                  display: "flex",
                  gap: 1.5,
                  px: 1.5,
                  py: 1.25,
                  borderRadius: 2.5,
                }}
              >
                <Skeleton
                  variant="circular"
                  width={50}
                  height={50}
                  sx={{ bgcolor: "rgba(0,0,0,0.06)" }}
                />
                <Box sx={{ flex: 1, pt: 0.5 }}>
                  <Skeleton width="55%" height={14} sx={{ bgcolor: "rgba(0,0,0,0.06)", borderRadius: 1 }} />
                  <Skeleton width="80%" height={12} sx={{ mt: 0.75, bgcolor: "rgba(0,0,0,0.04)", borderRadius: 1 }} />
                </Box>
              </Box>
            ))}
          </Box>
        ) : filteredConversations?.length ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
            {filteredConversations.map((conversation) => {
              const conversationId = conversation?.id ?? conversation?._id;
              const unreadCount = Number(
                unreadByConversationId?.[conversationId] || 0,
              );

              const otherMember = getOtherMember(conversation, loggedInUserId);
              const otherUserId = otherMember?.userId;
              const isOnline = otherUserId && onlineUsers?.isOnline
                ? onlineUsers.isOnline(otherUserId)
                : false;

              return (
                <ConversationListItem
                  key={conversationId}
                  conversation={conversation}
                  loggedInUserId={loggedInUserId}
                  active={
                    String(activeConversationId) === String(conversationId)
                  }
                  highlighted={
                    String(highlightConversationId) === String(conversationId)
                  }
                  unreadCount={unreadCount}
                  hasUnread={unreadCount > 0}
                  onlineStatus={isOnline ? "online" : "offline"}
                  isPinned={pinnedConversations?.has?.(conversationId)}
                  isMuted={mutedConversations?.has?.(conversationId)}
                  onTogglePin={onTogglePin ? () => onTogglePin(conversationId) : undefined}
                  onToggleMute={onToggleMute ? () => onToggleMute(conversationId) : undefined}
                  onClearChat={onClearChat ? () => onClearChat(conversationId) : undefined}
                  onDeleteConversation={onDeleteConversation ? () => onDeleteConversation(conversationId, conversation) : undefined}
                  onClick={() => onSelectConversation(conversationId)}
                />
              );
            })}
          </Box>
        ) : filterText.trim() ? (
          <Box sx={{ px: 2, py: 4, textAlign: "center" }}>
            <Typography variant="body2" sx={{ color: "#94a3b8" }}>
              No chats matching "{filterText}"
            </Typography>
          </Box>
        ) : (
          <Box sx={{ px: 2, py: 6, textAlign: "center" }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 99,
                background: "rgba(99,102,241,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2,
              }}
            >
              <ChatBubbleOutlineIcon sx={{ color: "#6366f1", fontSize: 24 }} />
            </Box>
            <Typography variant="body2" fontWeight={600} sx={{ color: "#334155" }}>
              No conversations yet
            </Typography>
            <Typography variant="caption" sx={{ color: "#94a3b8", mt: 0.5, display: "block" }}>
              Click + Add to start messaging
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

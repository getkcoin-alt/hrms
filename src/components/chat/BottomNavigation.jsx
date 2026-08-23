




// import { Badge, Box, Typography } from "@mui/material";
// import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
// import { useEffect } from "react";
// import { useLocation } from "react-router-dom";
// import { useChatWidget } from "./ChatWidgetContext";
// import { debugChat } from "../../utils/chatDebug";
// import { useSubscription } from "../../hooks/useSubscription";
// import { useAuth } from "../../hooks/useAuth";

// export default function BottomNavigation() {
//   const location = useLocation();
//   const { toggleChat, unreadTotalCount, hasNewChatPulse } = useChatWidget();
//   const { hasFeature } = useSubscription();
//   const { role } = useAuth();

//   const chat = useChatWidget();
//   const isInCall = chat?.call?.callState === "calling" || chat?.call?.callState === "connected";
//   const isCallMinimized = chat?.callMinimized;

//   // Hide chat button during full-screen call (not minimized)
//   if (isInCall && !isCallMinimized) return null;

//   // Hide chat button for Free plan (no texting_chat_box feature)
//   const hasChatAccess = role === "super_admin" || hasFeature("texting_chat_box");
//   if (!hasChatAccess) return null;
//   const onChatRoute = location.pathname.startsWith("/chat");

//   useEffect(() => {
//     debugChat(
//       "BottomNavigation state changed",
//       {
//         unreadTotalCount: unreadTotalCount || 0,
//         hasNewChatPulse: !!hasNewChatPulse,
//       },
//       "[CHAT_UI]"
//     );
//   }, [hasNewChatPulse, unreadTotalCount]);



//   return (
//     <Box
//       onClick={toggleChat}
//       sx={{
//         position: "fixed",
//         bottom: 20,
//         right: 20,
//         zIndex: 1300,

//         display: "flex",
//         alignItems: "center",
//         gap: 1.2,

//         px: 2,
//         py: 1.2,
//         borderRadius: "999px",
//         cursor: "pointer",

//         color: "#fff",
//         background: onChatRoute
//           ? "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)"
//           : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",

//         boxShadow: "0 8px 24px rgba(99,102,241,0.45)",
//         transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",

//         animation: hasNewChatPulse
//           ? "chatPulse 1.5s ease-in-out infinite"
//           : "none",

//         "@keyframes chatPulse": {
//           "0%, 100%": {
//             transform: "scale(1)",
//           },
//           "50%": {
//             transform: "scale(1.06)",
//           },
//         },

//         "&:hover": {
//           transform: "translateY(-2px)",
//           boxShadow: "0 10px 28px rgba(99,102,241,0.55)",
//         },

//         "&:active": {
//           transform: "scale(0.96)",
//         },
//       }}
//     >
//       {/* Icon + Badge */}
//       <Badge
//         badgeContent={unreadTotalCount || 0}
//         max={99}
//         overlap="circular"
//         invisible={!unreadTotalCount}
//         anchorOrigin={{ vertical: "top", horizontal: "right" }}
//         sx={{
//           "& .MuiBadge-badge": {
//             backgroundColor: "#ef4444",
//             color: "#fff",
//             fontWeight: 700,
//             fontSize: "0.65rem",
//             minWidth: 18,
//             height: 18,
//             border: "2px solid #fff",
//           },
//         }}
//       >
//         <Box
//           sx={{
//             width: 36,
//             height: 36,
//             borderRadius: "50%",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             backgroundColor: "rgba(255,255,255,0.15)",
//           }}
//         >
//           <ChatBubbleOutlineIcon sx={{ fontSize: 20 }} />
//         </Box>
//       </Badge>

//       {/* Label */}
//       <Typography
//         variant="caption"
//         sx={{
//           fontWeight: 700,
//           letterSpacing: 0.4,
//           fontSize: "1.1rem",
//           color: "rgba(255,255,255,0.9)",
//         }}
//       >
//         Chat
//       </Typography>
//     </Box>
//   );
// }





import { Badge, Box, Typography } from "@mui/material";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useChatWidget } from "./ChatWidgetContext";
import { debugChat } from "../../utils/chatDebug";
import { useSubscription } from "../../hooks/useSubscription";
import { useAuth } from "../../hooks/useAuth";

export default function BottomNavigation() {
  const location = useLocation();
  const { toggleChat, unreadTotalCount, hasNewChatPulse } = useChatWidget();
  const { hasFeature } = useSubscription();
  const { role } = useAuth();

  const chat = useChatWidget();
  const isInCall = chat?.call?.callState === "calling" || chat?.call?.callState === "connected";
  const isCallMinimized = chat?.callMinimized;

  // Hide chat button during full-screen call (not minimized)
  if (isInCall && !isCallMinimized) return null;

  // Hide chat button for Free plan or during logout
  const hasChatAccess = role === "super_admin" || hasFeature("texting_chat_box");
  if (!hasChatAccess || !chat?.loggedInUserId) return null;
  const onChatRoute = location.pathname.startsWith("/chat");

  useEffect(() => {
    debugChat(
      "BottomNavigation state changed",
      {
        unreadTotalCount: unreadTotalCount || 0,
        hasNewChatPulse: !!hasNewChatPulse,
      },
      "[CHAT_UI]"
    );
  }, [hasNewChatPulse, unreadTotalCount]);



  return (
    <Box
      onClick={toggleChat}
      sx={{
        position: "fixed",
        bottom: 20,
        right: 20,
        zIndex: 1300,

        display: "flex",
        alignItems: "center",
        gap: 1.2,

        px: 2,
        py: 1.2,
        borderRadius: "999px",
        cursor: "pointer",

        color: "#fff",
        background: onChatRoute
          ? "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)"
          : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",

        boxShadow: "0 8px 24px rgba(99,102,241,0.45)",
        transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",

        animation: hasNewChatPulse
          ? "chatPulse 1.5s ease-in-out infinite"
          : "none",

        "@keyframes chatPulse": {
          "0%, 100%": {
            transform: "scale(1)",
          },
          "50%": {
            transform: "scale(1.06)",
          },
        },

        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 10px 28px rgba(99,102,241,0.55)",
        },

        "&:active": {
          transform: "scale(0.96)",
        },
      }}
    >
      {/* Icon + Badge */}
      <Badge
        badgeContent={unreadTotalCount || 0}
        max={99}
        overlap="circular"
        invisible={!unreadTotalCount}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{
          "& .MuiBadge-badge": {
            backgroundColor: "#ef4444",
            color: "#fff",
            fontWeight: 700,
            fontSize: "0.65rem",
            minWidth: 18,
            height: 18,
            border: "2px solid #fff",
          },
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.15)",
          }}
        >
          <ChatBubbleOutlineIcon sx={{ fontSize: 20 }} />
        </Box>
      </Badge>

      {/* Label */}
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          letterSpacing: 0.4,
          fontSize: "1.1rem",
          color: "rgba(255,255,255,0.9)",
        }}
      >
        Chat
      </Typography>
    </Box>
  );
}

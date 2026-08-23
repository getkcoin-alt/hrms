

// import socket from "../../socket";
// import {
//   Backdrop,
//   Box,
//   Paper,
//   Slide,
//   useMediaQuery,
//   useTheme,
// } from "@mui/material";
// import ChatSidebar from "./ChatSidebar";
// import ChatMessagesPane from "./ChatMessagesPane";
// import ScrizaAIChatPane from "./ScrizaAIChatPane";
// import IncomingCallDialog from "./IncomingCallDialog";
// import ActiveCallScreen from "./ActiveCallScreen";
// import { useChatWidget } from "./ChatWidgetContext";
// import { getConversationTitle, getConversationPhoto, getOtherMember } from "./chatUtils";
// import { SCRIZA_AI_CONVERSATION_ID } from "./chatConstants";
// import { useState, useEffect, useRef } from "react";
// import { useAuth } from "../../hooks/useAuth";
// import { useSubscription } from "../../hooks/useSubscription";
// import CallEndIcon from "@mui/icons-material/CallEnd";
// import OpenInFullIcon from "@mui/icons-material/OpenInFull";
// import { Typography, Button } from "@mui/material";

// export default function GlobalChatWidget({
//   zIndex = 1405,
// }) {
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down("md"));
//   const chat = useChatWidget();
//   const { role } = useAuth();
//   const { hasFeature } = useSubscription();
//   const [scrizaAIActive, setScrizaAIActive] = useState(false);

//   // Chat gating: no chat for Free, text-only for Basic, full for Standard+
//   const hasChatAccess = role === "super_admin" || hasFeature("texting_chat_box");
//   const hasCallAccess = role === "super_admin" || hasFeature("chat_box_audio_video");
//   const hasAIAccess = role === "super_admin" || hasFeature("hr_automation");

//   const callMinimized = chat?.callMinimized || false;
//   const setCallMinimized = chat?.setCallMinimized || (() => { });
//   const [callDuration, setCallDuration] = useState(0);
//   const callTimerRef = useRef(null);

//   const call = chat?.call;
//   const isInCall = call?.callState === "calling" || call?.callState === "connected";

//   // Reset minimized when call ends
//   useEffect(() => {
//     if (!isInCall) {
//       setCallMinimized(false);
//       setCallDuration(0);
//       if (callTimerRef.current) clearInterval(callTimerRef.current);
//     } else if (call?.callState === "connected" && !callTimerRef.current) {
//       callTimerRef.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
//     }
//     return () => { if (callTimerRef.current && !isInCall) { clearInterval(callTimerRef.current); callTimerRef.current = null; } };
//   }, [isInCall, call?.callState, setCallMinimized]);

//   // All hooks are above — safe to return early now
//   if (!chat?.enabled || !hasChatAccess || !chat?.loggedInUserId) return null;

//   const panelBottom = 14;

//   const formatDuration = (sec) => {
//     const m = Math.floor(sec / 60);
//     const s = sec % 60;
//     return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
//   };

//   const handleSelectScrizaAI = () => {
//     setScrizaAIActive(true);
//     chat.clearActiveConversation?.();
//   };

//   const handleSelectConversation = (convId) => {
//     setScrizaAIActive(false);
//     chat.selectConversation(convId);
//   };

//   const handleCloseScrizaAI = () => {
//     setScrizaAIActive(false);
//   };

//   // Get partner info for call UI from active conversation
//   const activeConv = chat.activeConversation;
//   const otherMember = activeConv
//     ? getOtherMember(activeConv, chat.loggedInUserId)
//     : null;
//   const partnerName = otherMember?.name || getConversationTitle(activeConv, chat.loggedInUserId);
//   const partnerPhoto = otherMember?.photo || getConversationPhoto(activeConv, chat.loggedInUserId);
//   const isGroup = !!activeConv?.isGroup;
//   const convId = activeConv?.id || activeConv?._id || "";

//   // Call handlers — capture convId before closing chat (closeChat clears activeConversation)
//   const handleAudioCall = () => {
//     if (!convId || !call) return;
//     const savedConvId = convId;
//     chat.closeChat();
//     if (isGroup) {
//       call.startGroupCall(savedConvId, "audio");
//     } else if (otherMember?.userId) {
//       call.startCall(otherMember.userId, partnerName, "audio", savedConvId);
//     }
//   };

//   const handleVideoCall = () => {
//     if (!convId || !call) return;
//     const savedConvId = convId;
//     chat.closeChat();
//     if (isGroup) {
//       call.startGroupCall(savedConvId, "video");
//     } else if (otherMember?.userId) {
//       call.startCall(otherMember.userId, partnerName, "video", savedConvId);
//     }
//   };

//   const handleAcceptCall = async () => {
//     if (!call) return;
//     // Ensure chat panel is closed when accepting a call
//     if (chat.open) chat.closeChat();

//     // If this is a meeting invite, join the meeting first via API
//     if (call.pendingMeetingCode) {
//       try {
//         const meetingService = (await import("../../api/services/meeting.service")).default;
//         const res = await meetingService.joinMeeting(call.pendingMeetingCode);
//         const meetingData = res?.data;
//         // Use the meeting's conversationId for WebRTC room (not meetingId)
//         const realConvId = meetingData?.conversationId || call.callConversationId;
//         call.setPendingMeetingCode(null);
//         call.joinGroupCall(realConvId, call.callType);
//       } catch (err) {
//         console.error("Failed to join meeting:", err);
//         // Fallback to direct join
//         call.joinGroupCall(call.callConversationId, call.callType);
//       }
//     } else if (call.isGroupCall) {
//       call.joinGroupCall(call.callConversationId, call.callType);
//     } else {
//       call.acceptCall();
//     }
//   };

//   const incomingCallerName = call?.callPartner?.userName || "Unknown";

//   return (
//     <>
//       {/* Chat backdrop — hidden during full-screen calls, visible when minimized */}
//       {chat.open && (!isInCall || callMinimized) && (
//         <Backdrop
//           open
//           onClick={chat.closeChat}
//           sx={{
//             zIndex: zIndex,
//             backgroundColor: "rgba(15,23,42,0.45)",
//             backdropFilter: "blur(6px)",
//             WebkitBackdropFilter: "blur(6px)",
//           }}
//         />
//       )}

//       {/* Hide chat panel during active call — only show ActiveCallScreen */}
//       <Slide direction="up" in={chat.open && (!isInCall || callMinimized)} mountOnEnter unmountOnExit>
//         <Paper
//           elevation={0}
//           sx={{
//             position: "fixed",
//             right: { xs: 8, md: 20 },
//             left: { xs: 8, md: "auto" },
//             bottom: panelBottom,
//             width: { xs: "auto", md: "min(1060px, calc(100vw - 64px))" },
//             height: { xs: "calc(100vh - 140px)", md: "min(780px, calc(100vh - 96px))" },
//             borderRadius: 4,
//             overflow: "hidden",
//             border: "1px solid rgba(0,0,0,0.08)",
//             backgroundColor: "#ffffff",
//             zIndex: zIndex + 1,
//             boxShadow: "0 25px 60px -12px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.04)",
//             display: "flex",
//             flexDirection: "row",
//           }}
//         >
//           {!isMobile && (
//             <ChatSidebar
//               conversations={chat.conversations}
//               loading={chat.listLoading}
//               loggedInUserId={chat.loggedInUserId}
//               activeConversationId={scrizaAIActive ? SCRIZA_AI_CONVERSATION_ID : chat.activeConversationId}
//               highlightConversationId={chat.highlightConversationId}
//               unreadByConversationId={chat.unreadByConversationId}
//               onSelectConversation={handleSelectConversation}
//               showSearch={chat.showSearch}
//               setShowSearch={chat.setShowSearch}
//               onConversationCreated={chat.onConversationCreated}
//               onSelectScrizaAI={hasAIAccess ? handleSelectScrizaAI : undefined}
//               userRole={role}
//               onlineUsers={chat.onlineUsers}
//               pinnedConversations={chat.pinnedConversations}
//               mutedConversations={chat.mutedConversations}
//               onTogglePin={chat.togglePinConversation}
//               onToggleMute={chat.toggleMuteConversation}
//               onClearChat={async (convId) => {
//                 try {
//                   const { chatService } = await import("../../api");
//                   await chatService.clearChat(convId);
//                   chat.refetchMessages?.();
//                   chat.updateConversationField?.(convId, { lastMessage: null });
//                 } catch (err) { console.error("Clear chat failed:", err); }
//               }}
//               onDeleteConversation={async (convId) => {
//                 try {
//                   const { chatService } = await import("../../api");
//                   await chatService.deleteConversation(convId);
//                   socket?.emit?.("leaveConversation", convId);
//                   chat.removeConversation?.(convId);
//                   chat.clearActiveConversation?.();
//                 } catch (err) { console.error("Delete conversation failed:", err); }
//               }}
//             />
//           )}

//           <Box
//             sx={{
//               flex: 1,
//               minWidth: 0,
//               display: "flex",
//               minHeight: 0,
//               backgroundColor: "#ffffff",
//             }}
//           >
//             {scrizaAIActive ? (
//               <ScrizaAIChatPane
//                 isMobile={isMobile}
//                 onBack={handleCloseScrizaAI}
//                 onClose={handleCloseScrizaAI}
//               />
//             ) : (
//               <ChatMessagesPane
//                 conversation={chat.activeConversation}
//                 messages={chat.messages}
//                 loading={chat.messagesLoading}
//                 error={chat.messagesError || chat.listError}
//                 loggedInUserId={chat.loggedInUserId}
//                 isMobile={isMobile}
//                 connectionStatus={chat.socketStatus}
//                 connectionError={chat.socketError}
//                 typingUser={chat.activeTypingUser}
//                 onTyping={chat.emitTyping}
//                 reactions={chat.reactions}
//                 onToggleReaction={chat.toggleReaction}
//                 onBack={() => chat.clearActiveConversation?.()}
//                 onCloseConversation={() => chat.clearActiveConversation?.()}
//                 onCloseChat={chat.closeChat}
//                 onSendMessage={chat.sendMessage}
//                 onEditMessage={chat.editMessage}
//                 onDeleteMessage={chat.deleteMessage}
//                 onRetryMessage={chat.retryMessage}
//                 hasMoreMessages={chat.hasMoreMessages}
//                 loadingOlder={chat.loadingOlder}
//                 onLoadOlder={chat.loadOlderMessages}
//                 initialUnreadCount={chat.lastOpenedUnreadCount}
//                 onAudioCall={hasCallAccess ? handleAudioCall : undefined}
//                 onVideoCall={hasCallAccess ? handleVideoCall : undefined}
//                 onlineUsers={chat.onlineUsers}
//                 onRefetchMessages={chat.refetchMessages}
//                 onRemoveConversation={(convId) => {
//                   chat.removeConversation?.(convId);
//                   chat.clearActiveConversation?.();
//                 }}
//                 onUpdateConversation={(convId, updates) => {
//                   chat.updateConversationField?.(convId, updates);
//                 }}
//               />
//             )}
//           </Box>
//         </Paper>
//       </Slide>

//       <IncomingCallDialog
//         open={call?.callState === "incoming"}
//         callerName={incomingCallerName}
//         callerPhoto={null}
//         callType={call?.callType}
//         isGroup={call?.isGroupCall}
//         onAccept={handleAcceptCall}
//         onReject={() => call?.rejectCall()}
//       />

//       {/* Floating call bar when minimized */}
//       {isInCall && callMinimized && (
//         <Box
//           sx={{
//             position: "fixed",
//             top: 0,
//             left: 0,
//             right: 0,
//             zIndex: 10003,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             gap: 2,
//             py: 1,
//             px: 3,
//             background: "linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)",
//             boxShadow: "0 4px 20px rgba(99,102,241,0.3)",
//           }}
//         >
//           <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#22c55e", animation: "pulse 1.5s infinite" }} />
//           <Typography sx={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600 }}>
//             {call?.isGroupCall ? "Group Call" : `Call with ${call?.callPartner?.userName || "User"}`}
//           </Typography>
//           <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "0.8rem", fontWeight: 500 }}>
//             {formatDuration(callDuration)}
//           </Typography>
//           <Button
//             size="small"
//             onClick={() => setCallMinimized(false)}
//             startIcon={<OpenInFullIcon sx={{ fontSize: 16 }} />}
//             sx={{ color: "#fff", textTransform: "none", fontSize: "0.78rem", fontWeight: 600, borderRadius: 99, border: "1px solid rgba(255,255,255,0.3)", px: 2, "&:hover": { bgcolor: "rgba(255,255,255,0.15)" } }}
//           >
//             Return
//           </Button>
//           <Button
//             size="small"
//             onClick={() => {
//               if (callDuration > 0 && call?.callConversationId) {
//                 socket.emit("call-log-duration", { conversationId: call.callConversationId, duration: callDuration });
//               }
//               call?.endCall();
//             }}
//             startIcon={<CallEndIcon sx={{ fontSize: 16 }} />}
//             sx={{ color: "#fff", textTransform: "none", fontSize: "0.78rem", fontWeight: 600, borderRadius: 99, bgcolor: "rgba(239,68,68,0.8)", px: 2, "&:hover": { bgcolor: "#ef4444" } }}
//           >
//             End
//           </Button>
//         </Box>
//       )}

//       <ActiveCallScreen
//         open={(call?.callState === "calling" || call?.callState === "connected") && !callMinimized}
//         callType={call?.callType}
//         callState={call?.callState}
//         partnerName={call?.callPartner?.userName || partnerName}
//         partnerPhoto={partnerPhoto}
//         isGroupCall={call?.isGroupCall}
//         localStream={call?.localStream}
//         remoteStreams={call?.remoteStreams}
//         isMuted={call?.isMuted}
//         isCameraOff={call?.isCameraOff}
//         groupParticipants={call?.groupParticipants}
//         onToggleMute={() => call?.toggleMute()}
//         onToggleCamera={() => call?.toggleCamera()}
//         onEndCall={() => {
//           // Send duration before endCall resets state
//           if (callDuration > 0 && call?.callConversationId) {
//             socket.emit("call-log-duration", { conversationId: call.callConversationId, duration: callDuration });
//           }
//           call?.endCall();
//         }}
//         onMinimize={() => setCallMinimized(true)}
//         isScreenSharing={call?.isScreenSharing}
//         onToggleScreenShare={() => call?.toggleScreenShare()}
//         isRecording={call?.isRecording}
//         onToggleRecording={() => call?.toggleRecording()}
//         screenShareUser={call?.screenShareUser}
//         connectionStatus={call?.connectionStatus}
//         remoteMediaStates={call?.remoteMediaStates}
//         mediaError={call?.mediaError}
//         isHandRaised={call?.isHandRaised}
//         raisedHands={call?.raisedHands}
//         onToggleHandRaise={() => call?.toggleHandRaise()}
//         connectionQuality={call?.connectionQuality}
//         conversationId={call?.callConversationId || convId}
//         loggedInUserId={chat.loggedInUserId}
//         onOpenPersonalChat={async (userId) => {
//           // Find existing DM
//           const existing = chat.conversations?.find((c) => {
//             if (c?.isGroup) return false;
//             const members = c?.members || [];
//             return members.some((m) => String(m?.userId) === String(userId));
//           });
//           if (existing) {
//             const cId = existing?.id || existing?._id;
//             chat.selectConversation(cId);
//             chat.setOpen?.(true);
//             return;
//           }
//           // Create new DM if none exists
//           try {
//             const { chatService } = await import("../../api");
//             const res = await chatService.createChat(userId);
//             const convData = res?.data || res;
//             const newConvId = convData?.conversationId || convData?._id || convData?.id;
//             if (newConvId) {
//               chat.onConversationCreated?.({
//                 conversationId: newConvId,
//                 conversation: convData,
//               });
//             }
//           } catch (err) {
//             console.error("Failed to create DM:", err);
//           }
//         }}
//       />
//     </>
//   );
// }




import socket from "../../socket";
import {
  Backdrop,
  Box,
  Paper,
  Slide,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ChatSidebar from "./ChatSidebar";
import ChatMessagesPane from "./ChatMessagesPane";
import ScrizaAIChatPane from "./ScrizaAIChatPane";
import IncomingCallDialog from "./IncomingCallDialog";
import ActiveCallScreen from "./ActiveCallScreen";
import { useChatWidget } from "./ChatWidgetContext";
import { getConversationTitle, getConversationPhoto, getOtherMember } from "./chatUtils";
import { SCRIZA_AI_CONVERSATION_ID } from "./chatConstants";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import CallEndIcon from "@mui/icons-material/CallEnd";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import { Typography, Button } from "@mui/material";

// Hidden audio element that keeps remote stream audio playing when call is minimized
function PersistentAudio({ stream }) {
  const audioRef = useRef(null);
  useEffect(() => {
    if (audioRef.current && stream) {
      audioRef.current.srcObject = stream;
    }
  }, [stream]);
  return <audio ref={audioRef} autoPlay playsInline style={{ display: "none" }} />;
}

export default function GlobalChatWidget({
  zIndex = 1405,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const chat = useChatWidget();
  const { role } = useAuth();
  const { hasFeature } = useSubscription();
  const [scrizaAIActive, setScrizaAIActive] = useState(false);

  // Chat gating: no chat for Free, text-only for Basic, full for Standard+
  const hasChatAccess = role === "super_admin" || hasFeature("texting_chat_box");
  const hasCallAccess = role === "super_admin" || hasFeature("chat_box_audio_video");
  const hasAIAccess = role === "super_admin" || hasFeature("hr_automation");

  const callMinimized = chat?.callMinimized || false;
  const setCallMinimized = chat?.setCallMinimized || (() => { });
  const [callDuration, setCallDuration] = useState(0);
  const callTimerRef = useRef(null);

  const call = chat?.call;
  const isInCall = call?.callState === "calling" || call?.callState === "connected";

  // Reset minimized when call ends
  useEffect(() => {
    if (!isInCall) {
      setCallMinimized(false);
      setCallDuration(0);
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    } else if (call?.callState === "connected" && !callTimerRef.current) {
      callTimerRef.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
    }
    return () => { if (callTimerRef.current && !isInCall) { clearInterval(callTimerRef.current); callTimerRef.current = null; } };
  }, [isInCall, call?.callState, setCallMinimized]);

  // All hooks are above — safe to return early now
  if (!chat?.enabled || !hasChatAccess || !chat?.loggedInUserId) return null;

  const panelBottom = 14;

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleSelectScrizaAI = () => {
    setScrizaAIActive(true);
    chat.clearActiveConversation?.();
  };

  const handleSelectConversation = (convId) => {
    setScrizaAIActive(false);
    chat.selectConversation(convId);
  };

  const handleCloseScrizaAI = () => {
    setScrizaAIActive(false);
  };

  // Get partner info for call UI from active conversation
  const activeConv = chat.activeConversation;
  const otherMember = activeConv
    ? getOtherMember(activeConv, chat.loggedInUserId)
    : null;
  const partnerName = otherMember?.name || getConversationTitle(activeConv, chat.loggedInUserId);
  const partnerPhoto = otherMember?.photo || getConversationPhoto(activeConv, chat.loggedInUserId);
  const isGroup = !!activeConv?.isGroup;
  const convId = activeConv?.id || activeConv?._id || "";

  // Call handlers — capture convId before closing chat (closeChat clears activeConversation)
  const handleAudioCall = () => {
    if (!convId || !call) return;
    const savedConvId = convId;
    chat.closeChat();
    if (isGroup) {
      call.startGroupCall(savedConvId, "audio");
    } else if (otherMember?.userId) {
      call.startCall(otherMember.userId, partnerName, "audio", savedConvId);
    }
  };

  const handleVideoCall = () => {
    if (!convId || !call) return;
    const savedConvId = convId;
    chat.closeChat();
    if (isGroup) {
      call.startGroupCall(savedConvId, "video");
    } else if (otherMember?.userId) {
      call.startCall(otherMember.userId, partnerName, "video", savedConvId);
    }
  };

  const handleAcceptCall = async () => {
    if (!call) return;
    // Ensure chat panel is closed when accepting a call
    if (chat.open) chat.closeChat();

    // If this is a meeting invite, join the meeting first via API
    if (call.pendingMeetingCode) {
      try {
        const meetingService = (await import("../../api/services/meeting.service")).default;
        const res = await meetingService.joinMeeting(call.pendingMeetingCode);
        const meetingData = res?.data;
        // Use the meeting's conversationId for WebRTC room (not meetingId)
        const realConvId = meetingData?.conversationId || call.callConversationId;
        call.setPendingMeetingCode(null);
        call.joinGroupCall(realConvId, call.callType);
      } catch (err) {
        console.error("Failed to join meeting:", err);
        // Fallback to direct join
        call.joinGroupCall(call.callConversationId, call.callType);
      }
    } else if (call.isGroupCall) {
      call.joinGroupCall(call.callConversationId, call.callType);
    } else {
      call.acceptCall();
    }
  };

  const incomingCallerName = call?.callPartner?.userName || "Unknown";

  return (
    <>
      {/* Chat backdrop — hidden during full-screen calls, visible when minimized */}
      {chat.open && (!isInCall || callMinimized) && (
        <Backdrop
          open
          onClick={chat.closeChat}
          sx={{
            zIndex: zIndex,
            backgroundColor: "rgba(15,23,42,0.45)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
          }}
        />
      )}

      {/* Hide chat panel during active call — only show ActiveCallScreen */}
      <Slide direction="up" in={chat.open && (!isInCall || callMinimized)} mountOnEnter unmountOnExit>
        <Paper
          elevation={0}
          sx={{
            position: "fixed",
            right: { xs: 8, md: 20 },
            left: { xs: 8, md: "auto" },
            bottom: panelBottom,
            width: { xs: "auto", md: "min(1060px, calc(100vw - 64px))" },
            height: { xs: "calc(100vh - 140px)", md: "min(780px, calc(100vh - 96px))" },
            borderRadius: 4,
            overflow: "hidden",
            border: "1px solid rgba(0,0,0,0.08)",
            backgroundColor: "#ffffff",
            zIndex: zIndex + 1,
            boxShadow: "0 25px 60px -12px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.04)",
            display: "flex",
            flexDirection: "row",
          }}
        >
          {!isMobile && (
            <ChatSidebar
              conversations={chat.conversations}
              loading={chat.listLoading}
              loggedInUserId={chat.loggedInUserId}
              activeConversationId={scrizaAIActive ? SCRIZA_AI_CONVERSATION_ID : chat.activeConversationId}
              highlightConversationId={chat.highlightConversationId}
              unreadByConversationId={chat.unreadByConversationId}
              onSelectConversation={handleSelectConversation}
              showSearch={chat.showSearch}
              setShowSearch={chat.setShowSearch}
              onConversationCreated={chat.onConversationCreated}
              onSelectScrizaAI={hasAIAccess ? handleSelectScrizaAI : undefined}
              userRole={role}
              onlineUsers={chat.onlineUsers}
              pinnedConversations={chat.pinnedConversations}
              mutedConversations={chat.mutedConversations}
              onTogglePin={chat.togglePinConversation}
              onToggleMute={chat.toggleMuteConversation}
              onClearChat={async (convId) => {
                try {
                  const { chatService } = await import("../../api");
                  await chatService.clearChat(convId);
                  chat.refetchMessages?.();
                  chat.updateConversationField?.(convId, { lastMessage: null });
                } catch (err) { console.error("Clear chat failed:", err); }
              }}
              onDeleteConversation={async (convId) => {
                try {
                  const { chatService } = await import("../../api");
                  await chatService.deleteConversation(convId);
                  socket?.emit?.("leaveConversation", convId);
                  chat.removeConversation?.(convId);
                  chat.clearActiveConversation?.();
                } catch (err) { console.error("Delete conversation failed:", err); }
              }}
            />
          )}

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              minHeight: 0,
              backgroundColor: "#ffffff",
            }}
          >
            {scrizaAIActive ? (
              <ScrizaAIChatPane
                isMobile={isMobile}
                onBack={handleCloseScrizaAI}
                onClose={handleCloseScrizaAI}
              />
            ) : (
              <ChatMessagesPane
                conversation={chat.activeConversation}
                messages={chat.messages}
                loading={chat.messagesLoading}
                error={chat.messagesError || chat.listError}
                loggedInUserId={chat.loggedInUserId}
                isMobile={isMobile}
                connectionStatus={chat.socketStatus}
                connectionError={chat.socketError}
                typingUser={chat.activeTypingUser}
                onTyping={chat.emitTyping}
                reactions={chat.reactions}
                onToggleReaction={chat.toggleReaction}
                onBack={() => chat.clearActiveConversation?.()}
                onCloseConversation={() => chat.clearActiveConversation?.()}
                onCloseChat={chat.closeChat}
                onSendMessage={chat.sendMessage}
                onEditMessage={chat.editMessage}
                onDeleteMessage={chat.deleteMessage}
                onRetryMessage={chat.retryMessage}
                hasMoreMessages={chat.hasMoreMessages}
                loadingOlder={chat.loadingOlder}
                onLoadOlder={chat.loadOlderMessages}
                initialUnreadCount={chat.lastOpenedUnreadCount}
                onAudioCall={hasCallAccess ? handleAudioCall : undefined}
                onVideoCall={hasCallAccess ? handleVideoCall : undefined}
                onlineUsers={chat.onlineUsers}
                onRefetchMessages={chat.refetchMessages}
                onRemoveConversation={(convId) => {
                  chat.removeConversation?.(convId);
                  chat.clearActiveConversation?.();
                }}
                onUpdateConversation={(convId, updates) => {
                  chat.updateConversationField?.(convId, updates);
                }}
              />
            )}
          </Box>
        </Paper>
      </Slide>

      <IncomingCallDialog
        open={call?.callState === "incoming"}
        callerName={incomingCallerName}
        callerPhoto={null}
        callType={call?.callType}
        isGroup={call?.isGroupCall}
        onAccept={handleAcceptCall}
        onReject={() => call?.rejectCall()}
      />

      {/* Floating call bar when minimized */}
      {isInCall && callMinimized && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 10003,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            py: 1,
            px: 3,
            background: "linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)",
            boxShadow: "0 4px 20px rgba(99,102,241,0.3)",
          }}
        >
          <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#22c55e", animation: "pulse 1.5s infinite" }} />
          <Typography sx={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600 }}>
            {call?.isGroupCall ? "Group Call" : `Call with ${call?.callPartner?.userName || "User"}`}
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "0.8rem", fontWeight: 500 }}>
            {formatDuration(callDuration)}
          </Typography>
          <Button
            size="small"
            onClick={() => setCallMinimized(false)}
            startIcon={<OpenInFullIcon sx={{ fontSize: 16 }} />}
            sx={{ color: "#fff", textTransform: "none", fontSize: "0.78rem", fontWeight: 600, borderRadius: 99, border: "1px solid rgba(255,255,255,0.3)", px: 2, "&:hover": { bgcolor: "rgba(255,255,255,0.15)" } }}
          >
            Return
          </Button>
          <Button
            size="small"
            onClick={() => {
              if (callDuration > 0 && call?.callConversationId) {
                socket.emit("call-log-duration", { conversationId: call.callConversationId, duration: callDuration });
              }
              call?.endCall();
            }}
            startIcon={<CallEndIcon sx={{ fontSize: 16 }} />}
            sx={{ color: "#fff", textTransform: "none", fontSize: "0.78rem", fontWeight: 600, borderRadius: 99, bgcolor: "rgba(239,68,68,0.8)", px: 2, "&:hover": { bgcolor: "#ef4444" } }}
          >
            End
          </Button>
        </Box>
      )}

      {/* Persistent audio — keeps playing even when call UI is minimized */}
      {isInCall && callMinimized && call?.remoteStreams && (
        Object.entries(call.remoteStreams).map(([peerId, stream]) => (
          <PersistentAudio key={peerId} stream={stream} />
        ))
      )}

      <ActiveCallScreen
        open={(call?.callState === "calling" || call?.callState === "connected") && !callMinimized}
        callType={call?.callType}
        callState={call?.callState}
        partnerName={call?.callPartner?.userName || partnerName}
        partnerPhoto={partnerPhoto}
        isGroupCall={call?.isGroupCall}
        localStream={call?.localStream}
        remoteStreams={call?.remoteStreams}
        isMuted={call?.isMuted}
        isCameraOff={call?.isCameraOff}
        groupParticipants={call?.groupParticipants}
        onToggleMute={() => call?.toggleMute()}
        onToggleCamera={() => call?.toggleCamera()}
        onEndCall={() => {
          // Send duration before endCall resets state
          if (callDuration > 0 && call?.callConversationId) {
            socket.emit("call-log-duration", { conversationId: call.callConversationId, duration: callDuration });
          }
          call?.endCall();
        }}
        onMinimize={() => setCallMinimized(true)}
        isScreenSharing={call?.isScreenSharing}
        onToggleScreenShare={() => call?.toggleScreenShare()}
        isRecording={call?.isRecording}
        onToggleRecording={() => call?.toggleRecording()}
        screenShareUser={call?.screenShareUser}
        connectionStatus={call?.connectionStatus}
        remoteMediaStates={call?.remoteMediaStates}
        mediaError={call?.mediaError}
        isHandRaised={call?.isHandRaised}
        raisedHands={call?.raisedHands}
        onToggleHandRaise={() => call?.toggleHandRaise()}
        connectionQuality={call?.connectionQuality}
        conversationId={call?.callConversationId || convId}
        loggedInUserId={chat.loggedInUserId}
        onOpenPersonalChat={async (userId) => {
          // Find existing DM
          const existing = chat.conversations?.find((c) => {
            if (c?.isGroup) return false;
            const members = c?.members || [];
            return members.some((m) => String(m?.userId) === String(userId));
          });
          if (existing) {
            const cId = existing?.id || existing?._id;
            chat.selectConversation(cId);
            chat.setOpen?.(true);
            return;
          }
          // Create new DM if none exists
          try {
            const { chatService } = await import("../../api");
            const res = await chatService.createChat(userId);
            const convData = res?.data || res;
            const newConvId = convData?.conversationId || convData?._id || convData?.id;
            if (newConvId) {
              chat.onConversationCreated?.({
                conversationId: newConvId,
                conversation: convData,
              });
            }
          } catch (err) {
            console.error("Failed to create DM:", err);
          }
        }}
      />
    </>
  );
}

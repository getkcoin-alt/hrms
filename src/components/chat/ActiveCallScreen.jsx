

// import {
//     Avatar,
//     Box,
//     Button,
//     Chip,
//     CircularProgress,
//     Dialog,
//     DialogActions,
//     DialogContent,
//     DialogTitle,
//     Drawer,
//     IconButton,
//     InputBase,
//     Menu,
//     MenuItem,
//     Tooltip,
//     Typography,
//     useMediaQuery,
//     useTheme,
// } from "@mui/material";
// import CallEndIcon from "@mui/icons-material/CallEnd";
// import MicIcon from "@mui/icons-material/Mic";
// import MicOffIcon from "@mui/icons-material/MicOff";
// import VideocamIcon from "@mui/icons-material/Videocam";
// import VideocamOffIcon from "@mui/icons-material/VideocamOff";
// import ScreenShareIcon from "@mui/icons-material/ScreenShare";
// import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
// import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
// import StopIcon from "@mui/icons-material/Stop";
// import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
// import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
// import FullscreenIcon from "@mui/icons-material/Fullscreen";
// import LinkIcon from "@mui/icons-material/Link";
// import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
// import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
// import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
// import MinimizeIcon from "@mui/icons-material/Remove";
// import SearchIcon from "@mui/icons-material/Search";
// import SendIcon from "@mui/icons-material/Send";
// import PanToolIcon from "@mui/icons-material/PanTool";
// import SignalCellularAltIcon from "@mui/icons-material/SignalCellularAlt";
// import { useCallback, useEffect, useRef, useState } from "react";
// import socket, { acquireSocket, hasSocketUrl } from "../../socket";
// import { chatService } from "../../api";
// import meetingService from "../../api/services/meeting.service";

// // ─── Call UI color palette (centralized for easy theming) ───
// const CALL_COLORS = {
//     primary: "#6366f1",
//     primaryHover: "#4f46e5",
//     danger: "#ef4444",
//     dangerHover: "#dc2626",
//     success: "#22c55e",
//     warning: "#f59e0b",
//     warningHover: "#d97706",
//     textPrimary: "#1e293b",
//     textSecondary: "#94a3b8",
//     textMuted: "#c0c7d0",
//     textWhite: "#fff",
//     surface: "#fff",
//     surfaceMuted: "#f1f5f9",
//     surfaceHover: "#e2e8f0",
//     border: "rgba(0,0,0,0.08)",
//     borderLight: "rgba(0,0,0,0.06)",
//     videoBg: "#1e1b4b",
//     avatarBg: "#6366f1",
//     avatarAccent: "#a78bfa",
//     overlay: "rgba(0,0,0,0.5)",
//     dangerSoft: "rgba(239,68,68,0.08)",
//     primarySoft: "rgba(99,102,241,0.08)",
// };

// // ─── Video tile ───
// function VideoTile({ stream, muted, label, isLocal, isMain, isGrid }) {
//     const videoRef = useRef(null);
//     useEffect(() => {
//         if (videoRef.current && stream) videoRef.current.srcObject = stream;
//     }, [stream]);

//     // Main tile: contain (full person visible), thumbnails/grid: cover (cropped to fill)
//     const fitMode = isMain ? "contain" : "cover";
//     const avatarSize = isGrid ? 80 : isMain ? 120 : 40;
//     const avatarFont = isGrid ? 32 : isMain ? 48 : 28;

//     return (
//         <Box sx={{ position: "relative", borderRadius: isMain ? 3 : 2, overflow: "hidden", backgroundColor: CALL_COLORS.videoBg, width: "100%", height: "100%" }}>
//             {stream ? (
//                 <video ref={videoRef} autoPlay playsInline muted={muted} style={{ width: "100%", height: "100%", objectFit: fitMode, transform: isLocal ? "scaleX(-1)" : undefined }} />
//             ) : (
//                 <Box sx={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1 }}>
//                     <Avatar sx={{ width: avatarSize, height: avatarSize, bgcolor: CALL_COLORS.primary, fontSize: avatarFont, fontWeight: 700, border: "4px solid rgba(255,255,255,0.15)" }}>
//                         {(label || "U")[0]?.toUpperCase()}
//                     </Avatar>
//                 </Box>
//             )}
//             {label && (
//                 <Box sx={{ position: "absolute", bottom: 0, left: 0, right: 0, px: 1.5, py: 0.75, background: "linear-gradient(transparent, rgba(0,0,0,0.6))", display: "flex", alignItems: "center" }}>
//                     <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: isMain ? "0.85rem" : "0.72rem", fontWeight: 600 }}>{label}</Typography>
//                 </Box>
//             )}
//         </Box>
//     );
// }

// // ─── Participant thumbnail ───
// function ParticipantThumbnail({ stream, label, isMuted: pMuted, isCameraOff: pCamOff, compact }) {
//     const videoRef = useRef(null);
//     useEffect(() => {
//         if (videoRef.current && stream) videoRef.current.srcObject = stream;
//     }, [stream]);

//     const w = compact ? 110 : 160;
//     const h = compact ? 72 : 100;

//     return (
//         <Box sx={{ width: w, height: h, borderRadius: 2, overflow: "hidden", position: "relative", backgroundColor: "rgba(99,102,241,0.08)", border: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
//             {stream && !pCamOff ? (
//                 <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
//             ) : (
//                 <Box sx={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
//                     <Typography sx={{ fontSize: compact ? 18 : 24, fontWeight: 700, color: "#a78bfa" }}>
//                         {(label || "U").split(" ").map((w) => w[0]?.toUpperCase()).join("").slice(0, 2)}
//                     </Typography>
//                 </Box>
//             )}
//             <Box sx={{ position: "absolute", bottom: 0, left: 0, right: 0, px: compact ? 0.5 : 1, py: compact ? 0.25 : 0.5, background: "linear-gradient(transparent, rgba(0,0,0,0.5))", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//                 <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: compact ? "0.58rem" : "0.65rem", fontWeight: 600 }} noWrap>{label}</Typography>
//                 <Box sx={{ width: compact ? 16 : 20, height: compact ? 16 : 20, borderRadius: "50%", backgroundColor: pMuted ? "#ef4444" : "#22c55e", display: "flex", alignItems: "center", justifyContent: "center" }}>
//                     {pMuted ? <MicOffIcon sx={{ fontSize: compact ? 9 : 12, color: CALL_COLORS.textWhite }} /> : <MicIcon sx={{ fontSize: compact ? 9 : 12, color: CALL_COLORS.textWhite }} />}
//                 </Box>
//             </Box>
//         </Box>
//     );
// }

// // ─── Hidden audio player for audio-only calls ───
// function AudioPlayer({ stream }) {
//     const audioRef = useRef(null);
//     useEffect(() => {
//         if (audioRef.current && stream) {
//             audioRef.current.srcObject = stream;
//         }
//     }, [stream]);
//     return <audio ref={audioRef} autoPlay playsInline style={{ display: "none" }} />;
// }

// // ─── Isolated timer to avoid re-rendering the entire call screen every second ───
// function CallTimer({ active, sx }) {
//     const [elapsed, setElapsed] = useState(0);
//     const ref = useRef(null);
//     useEffect(() => {
//         if (active) {
//             setElapsed(0);
//             ref.current = setInterval(() => setElapsed((p) => p + 1), 1000);
//         } else {
//             setElapsed(0);
//         }
//         return () => clearInterval(ref.current);
//     }, [active]);
//     const h = Math.floor(elapsed / 3600);
//     const m = Math.floor((elapsed % 3600) / 60);
//     const sec = elapsed % 60;
//     const display = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
//     return <Typography sx={sx}>{display}</Typography>;
// }

// export default function ActiveCallScreen({
//     open,
//     callType,
//     callState,
//     partnerName,
//     partnerPhoto,
//     isGroupCall,
//     localStream,
//     remoteStreams,
//     isMuted,
//     isCameraOff,
//     groupParticipants,
//     onToggleMute,
//     onToggleCamera,
//     onEndCall,
//     // New props
//     isScreenSharing,
//     onToggleScreenShare,
//     isRecording,
//     onToggleRecording,
//     screenShareUser,
//     connectionStatus,
//     remoteMediaStates,
//     mediaError,
//     isHandRaised,
//     raisedHands,
//     onToggleHandRaise,
//     connectionQuality,
//     conversationId,
//     loggedInUserId,
//     onOpenPersonalChat,
//     onMinimize,
// }) {
//     const muiTheme = useTheme();
//     const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));
//     const [chatTab, setChatTab] = useState("Group");
//     const [participantsCollapsed, setParticipantsCollapsed] = useState(true);
//     const [sidebarOpen, setSidebarOpen] = useState(false);
//     const [addParticipantMode, setAddParticipantMode] = useState(false);
//     const [addSearch, setAddSearch] = useState("");
//     const [addResults, setAddResults] = useState([]);
//     const [addSearchLoading, setAddSearchLoading] = useState(false);
//     const [chatInput, setChatInput] = useState("");
//     const [meetingMessages, setMeetingMessages] = useState([]);
//     const [personalMessages, setPersonalMessages] = useState([]);
//     const [personalChatUser, setPersonalChatUser] = useState(null);
//     const [personalLoading, setPersonalLoading] = useState(false);
//     const [personalConvId, setPersonalConvId] = useState(null);
//     const [meeting, setMeeting] = useState(null);
//     const [meetingLoading, setMeetingLoading] = useState(false);
//     const [linkCopied, setLinkCopied] = useState(false);
//     const [moreMenuAnchor, setMoreMenuAnchor] = useState(null);
//     const [invitingUserId, setInvitingUserId] = useState(null);
//     const [invitedUserIds, setInvitedUserIds] = useState(new Set());
//     const [inviteError, setInviteError] = useState(null);
//     const [recordConsentOpen, setRecordConsentOpen] = useState(false);
//     const [recordingsOpen, setRecordingsOpen] = useState(false);
//     const [pinnedUserId, setPinnedUserId] = useState(null); // null = auto, "local" = self, or a remote peerId
//     const [activeSpeakerId, setActiveSpeakerId] = useState(null);
//     const addSearchTimerRef = useRef(null);
//     const chatEndRef = useRef(null);
//     const meetingCreatedRef = useRef(false);
//     const pendingMeetingMsgsRef = useRef([]);
//     const dmJoinListenerRef = useRef(null);

//     // Ensure socket is connected + join meeting room + listen for chat
//     // All in ONE effect to avoid race conditions
//     const meetingIdRef = useRef(null);

//     useEffect(() => {
//         if (!open) return;
//         // Ensure socket connection
//         if (hasSocketUrl && !socket.connected) {
//             acquireSocket();
//         }
//     }, [open]);

//     // Create meeting on call start (only once per call session)
//     useEffect(() => {
//         if (!open || !callState || callState === "idle" || callState === "ended") {
//             meetingCreatedRef.current = false;
//             return;
//         }
//         if (meetingCreatedRef.current) return;
//         meetingCreatedRef.current = true;

//         let cancelled = false;
//         (async () => {
//             setMeetingLoading(true);
//             try {
//                 const res = await meetingService.createMeeting({
//                     conversationId: conversationId || null,
//                     title: isGroupCall ? "Group Meeting" : `Call with ${partnerName || "User"}`,
//                     callType: callType || "video",
//                 });
//                 if (!cancelled && res?.data) {
//                     setMeeting(res.data);
//                     meetingIdRef.current = res.data.meetingId;
//                 }
//             } catch (err) {
//                 console.error("Failed to create meeting:", err);
//                 // Allow retry on next render cycle
//                 if (!cancelled) meetingCreatedRef.current = false;
//             } finally {
//                 if (!cancelled) setMeetingLoading(false);
//             }
//         })();

//         return () => { cancelled = true; };
//     }, [open, callState, conversationId, isGroupCall, partnerName, callType]);

//     // Join meeting room + listen for chat messages
//     // This effect handles: initial join, reconnect re-join, and chat listener
//     useEffect(() => {
//         if (!open || !meeting?.meetingId) return;

//         const mid = meeting.meetingId;

//         const joinRoom = () => {
//             if (socket.connected) {
//                 socket.emit("meeting-join", { meetingId: mid });
//             }
//         };

//         const handleMeetingChat = (msg) => {
//             if (loggedInUserId && String(msg?.senderId) === String(loggedInUserId)) return;
//             setMeetingMessages((prev) => [...prev, msg]);
//         };

//         // Join immediately if socket already connected
//         joinRoom();

//         // Re-join on every reconnect
//         socket.on("connect", joinRoom);
//         // Listen for chat messages
//         socket.on("meeting-chat-message", handleMeetingChat);

//         // If socket is NOT connected yet, poll briefly until it connects
//         let pollTimer = null;
//         if (!socket.connected) {
//             let attempts = 0;
//             pollTimer = setInterval(() => {
//                 attempts++;
//                 if (socket.connected) {
//                     joinRoom();
//                     clearInterval(pollTimer);
//                     pollTimer = null;
//                 } else if (attempts > 20) {
//                     // Give up after ~10 seconds
//                     clearInterval(pollTimer);
//                     pollTimer = null;
//                 }
//             }, 500);
//         }

//         return () => {
//             socket.off("connect", joinRoom);
//             socket.off("meeting-chat-message", handleMeetingChat);
//             if (pollTimer) clearInterval(pollTimer);
//         };
//     }, [open, meeting?.meetingId, loggedInUserId]);

//     // Auto-scroll chat
//     useEffect(() => {
//         chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
//     }, [meetingMessages.length]);

//     // Debounced participant search
//     useEffect(() => {
//         if (!addParticipantMode) return;
//         clearTimeout(addSearchTimerRef.current);
//         addSearchTimerRef.current = setTimeout(async () => {
//             setAddSearchLoading(true);
//             try {
//                 const res = await chatService.searchCompanyUsers((addSearch || "").trim());
//                 const list = res?.data ?? [];
//                 setAddResults(Array.isArray(list) ? list : []);
//             } catch {
//                 setAddResults([]);
//             } finally {
//                 setAddSearchLoading(false);
//             }
//         }, 300);
//         return () => clearTimeout(addSearchTimerRef.current);
//     }, [addSearch, addParticipantMode]);

//     // Cleanup on close
//     useEffect(() => {
//         if (!open) {
//             setMeeting(null);
//             setMeetingMessages([]);
//             setPersonalMessages([]);
//             setPersonalChatUser(null);
//             setPersonalConvId(null);
//             setChatInput("");
//             setAddParticipantMode(false);
//             setAddSearch("");
//             setAddResults([]);
//             // Clean up pending DM join listener
//             if (dmJoinListenerRef.current) {
//                 socket.off("connect", dmJoinListenerRef.current);
//                 dmJoinListenerRef.current = null;
//             }
//         }
//     }, [open]);

//     // Keyboard shortcuts: M=mute, V=camera, E=end call
//     useEffect(() => {
//         if (!open) return;
//         const handleKeyDown = (e) => {
//             // Ignore if user is typing in an input
//             const tag = e.target?.tagName?.toLowerCase();
//             if (tag === "input" || tag === "textarea") return;

//             switch (e.key?.toLowerCase()) {
//                 case "m":
//                     onToggleMute?.();
//                     break;
//                 case "v":
//                     if (callType === "video") onToggleCamera?.();
//                     break;
//                 case "e":
//                     onEndCall?.();
//                     break;
//                 default:
//                     break;
//             }
//         };
//         window.addEventListener("keydown", handleKeyDown);
//         return () => window.removeEventListener("keydown", handleKeyDown);
//     }, [open, callType, onToggleMute, onToggleCamera, onEndCall]);

//     // Active speaker detection via audio levels
//     useEffect(() => {
//         if (!open || !callState || callState !== "connected") {
//             setActiveSpeakerId(null);
//             return;
//         }
//         const entries = Object.entries(remoteStreams || {});
//         if (entries.length === 0) return;

//         let audioCtx;
//         try { audioCtx = new AudioContext(); } catch { return; }
//         const analysers = [];

//         entries.forEach(([peerId, stream]) => {
//             if (!stream) return;
//             const audioTracks = stream.getAudioTracks();
//             if (audioTracks.length === 0) return;
//             try {
//                 const source = audioCtx.createMediaStreamSource(new MediaStream([audioTracks[0]]));
//                 const analyser = audioCtx.createAnalyser();
//                 analyser.fftSize = 256;
//                 source.connect(analyser);
//                 analysers.push({ peerId, analyser });
//             } catch { /* ignore */ }
//         });

//         if (analysers.length === 0) {
//             audioCtx.close().catch(() => { });
//             return;
//         }

//         const dataArray = new Uint8Array(analysers[0].analyser.frequencyBinCount);
//         const interval = setInterval(() => {
//             let maxLevel = 0;
//             let maxPeer = null;
//             analysers.forEach(({ peerId, analyser }) => {
//                 analyser.getByteFrequencyData(dataArray);
//                 const avg = dataArray.reduce((sum, v) => sum + v, 0) / dataArray.length;
//                 if (avg > maxLevel && avg > 15) { // threshold to avoid noise
//                     maxLevel = avg;
//                     maxPeer = peerId;
//                 }
//             });
//             setActiveSpeakerId(maxPeer);
//         }, 500);

//         return () => {
//             clearInterval(interval);
//             audioCtx.close().catch(() => { });
//         };
//     }, [open, callState, remoteStreams]);

//     // Open personal DM with a participant
//     const openPersonalDM = useCallback(async (user) => {
//         setChatTab("Personal");
//         setPersonalChatUser(user);
//         setPersonalMessages([]);
//         setPersonalLoading(true);
//         setChatInput("");

//         // Clean up any previous pending join listener
//         if (dmJoinListenerRef.current) {
//             socket.off("connect", dmJoinListenerRef.current);
//             dmJoinListenerRef.current = null;
//         }

//         try {
//             // Find or create conversation with this user
//             const createRes = await chatService.createChat(user.userId);
//             const convData = createRes?.data || createRes;
//             const cId = convData?.conversationId || convData?._id || convData?.id;

//             if (!cId) {
//                 console.error("Failed to get conversation ID for DM");
//                 return;
//             }

//             setPersonalConvId(cId);

//             // Fetch recent messages
//             const msgRes = await chatService.getMessages(cId, { limit: 30 });
//             const list = msgRes?.data ?? [];
//             setPersonalMessages(Array.isArray(list) ? list : []);

//             // Join conversation room for real-time updates
//             if (socket.connected) {
//                 socket.emit("joinConversation", String(cId));
//             } else {
//                 const onConnect = () => {
//                     socket.emit("joinConversation", String(cId));
//                     socket.off("connect", onConnect);
//                     dmJoinListenerRef.current = null;
//                 };
//                 dmJoinListenerRef.current = onConnect;
//                 socket.on("connect", onConnect);
//             }
//         } catch (err) {
//             console.error("Failed to open DM:", err);
//         } finally {
//             setPersonalLoading(false);
//         }
//     }, []);

//     // Listen for new messages in the personal DM
//     useEffect(() => {
//         if (!personalConvId) return;
//         const convIdStr = String(personalConvId);

//         const handleNewMsg = (msg) => {
//             const msgConvId = String(msg?.conversationId || msg?.chatId || msg?.conversation?._id || "");
//             if (msgConvId !== convIdStr) return;
//             // Skip own messages (optimistic)
//             if (loggedInUserId && String(msg?.senderId) === String(loggedInUserId)) return;
//             setPersonalMessages((prev) => [...prev, msg]);
//         };

//         socket.on("newMessage", handleNewMsg);
//         return () => { socket.off("newMessage", handleNewMsg); };
//     }, [personalConvId, loggedInUserId]);

//     // Flush queued meeting messages on socket reconnect
//     useEffect(() => {
//         const flushPending = () => {
//             const mid = meeting?.meetingId || meetingIdRef.current;
//             if (!mid || pendingMeetingMsgsRef.current.length === 0) return;
//             socket.emit("meeting-join", { meetingId: mid });
//             pendingMeetingMsgsRef.current.forEach((msg) => {
//                 socket.emit("meeting-chat", msg);
//             });
//             pendingMeetingMsgsRef.current = [];
//         };
//         socket.on("connect", flushPending);
//         return () => { socket.off("connect", flushPending); };
//     }, [meeting?.meetingId]);

//     if (!open) return null;

//     const remoteEntries = Object.entries(remoteStreams || {});
//     const hasVideo = callType === "video";

//     // For 1-on-1 calls, build participants from partner info
//     const allParticipants = isGroupCall
//         ? (groupParticipants || [])
//         : (partnerName ? [{ userId: remoteEntries.length > 0 ? remoteEntries[0][0] : "partner", userName: partnerName }] : []);

//     const meetingCode = meeting?.meetingCode || "---";
//     const meetingDomain = import.meta.env.VITE_MEETING_DOMAIN || "meet.hrvico.com";
//     const meetingLink = `${meetingDomain}/${meetingCode}`;

//     const handleSendChat = async () => {
//         const text = (chatInput || "").trim();
//         if (!text) return;

//         // Personal DM mode
//         if (chatTab === "Personal" && personalChatUser && personalConvId) {
//             const tempId = `temp-${Date.now()}`;
//             setPersonalMessages((prev) => [
//                 ...prev,
//                 {
//                     _id: tempId,
//                     conversationId: personalConvId,
//                     senderId: loggedInUserId,
//                     senderName: "You",
//                     text,
//                     createdAt: new Date().toISOString(),
//                     pending: true,
//                 },
//             ]);
//             setChatInput("");
//             try {
//                 await chatService.sendMessage({
//                     conversationId: personalConvId,
//                     text,
//                 });
//                 // Mark as sent
//                 setPersonalMessages((prev) =>
//                     prev.map((m) => m._id === tempId ? { ...m, pending: false } : m),
//                 );
//             } catch (err) {
//                 console.error("Failed to send personal message:", err);
//                 // Mark as failed
//                 setPersonalMessages((prev) =>
//                     prev.map((m) => m._id === tempId ? { ...m, pending: false, failed: true } : m),
//                 );
//             }
//             return;
//         }

//         // Group chat mode
//         const mid = meeting?.meetingId || meetingIdRef.current;
//         const meetingConvId = meeting?.conversationId || conversationId || null;
//         const tempId = `temp-${Date.now()}`;

//         setMeetingMessages((prev) => [
//             ...prev,
//             {
//                 _id: tempId,
//                 meetingId: mid || "pending",
//                 senderId: "self",
//                 senderName: "You",
//                 text,
//                 createdAt: new Date().toISOString(),
//             },
//         ]);
//         setChatInput("");

//         if (mid && socket.connected) {
//             socket.emit("meeting-chat", { meetingId: mid, text, conversationId: meetingConvId });
//         } else if (mid) {
//             // Queue message for when socket reconnects
//             pendingMeetingMsgsRef.current.push({ meetingId: mid, text, conversationId: meetingConvId });
//         }
//     };

//     const handleCopyLink = () => {
//         navigator.clipboard?.writeText(meetingLink);
//         setLinkCopied(true);
//         setTimeout(() => setLinkCopied(false), 2000);
//     };

//     const handleInviteUser = async (userId) => {
//         if (!userId) return;
//         setInvitingUserId(userId);
//         setInviteError(null);
//         try {
//             // Send ring to the invited user via socket
//             socket.emit("invite-to-call", {
//                 userId,
//                 conversationId: conversationId,
//                 type: callType || "video",
//             });

//             // Also try meeting invite if meeting exists
//             if (meeting?.meetingId) {
//                 await meetingService.inviteToMeeting(meeting.meetingId, [userId]).catch(() => { });
//             }

//             setInvitedUserIds((prev) => new Set(prev).add(userId));
//         } catch (err) {
//             console.error("Failed to invite:", err);
//             setInviteError(userId);
//             setTimeout(() => setInviteError((prev) => prev === userId ? null : prev), 3000);
//         } finally {
//             setInvitingUserId(null);
//         }
//     };

//     const handleEndCall = () => {
//         if (meeting?.meetingId) {
//             meetingService.endMeeting(meeting.meetingId).catch(() => { });
//             socket.emit("meeting-leave", { meetingId: meeting.meetingId });
//         }
//         onEndCall?.();
//     };

//     const handleFullscreen = () => {
//         try {
//             const el = document.documentElement;
//             if (document.fullscreenElement || document.webkitFullscreenElement) {
//                 (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
//             } else {
//                 (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
//             }
//         } catch {
//             // Fullscreen not supported or permission denied — ignore silently
//         }
//     };

//     // Filter out existing participants from search results
//     const existingIds = new Set(allParticipants.map((p) => String(p.userId)));
//     const filteredAddResults = addResults.filter((u) => !existingIds.has(String(u.userId)));

//     /* ═══════════════════════════════════════════════════════════
//        AUDIO CALL UI — compact centered card
//        ═══════════════════════════════════════════════════════════ */
//     if (!hasVideo) {
//         return (
//             <Box sx={{
//                 position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999,
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 background: "linear-gradient(135deg, #0f0a2e 0%, #1e1b4b 40%, #312e81 100%)",
//             }}>
//                 {/* Hidden audio elements for remote streams */}
//                 {remoteEntries.map(([peerId, stream]) => (
//                     <AudioPlayer key={peerId} stream={stream} />
//                 ))}
//                 {/* Minimize button */}
//                 {onMinimize && (
//                     <Tooltip title="Minimize call">
//                         <IconButton onClick={onMinimize} sx={{ position: "absolute", top: 16, left: 16, zIndex: 10, color: "rgba(255,255,255,0.7)", "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.1)" } }}>
//                             <MinimizeIcon sx={{ fontSize: 24 }} />
//                         </IconButton>
//                     </Tooltip>
//                 )}
//                 {/* Subtle background pattern */}
//                 <Box sx={{ position: "absolute", inset: 0, opacity: 0.04, backgroundImage: "radial-gradient(circle at 25% 25%, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

//                 <Box sx={{
//                     position: "relative", width: 380, borderRadius: 5, p: 5,
//                     display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
//                     background: "rgba(255,255,255,0.05)", backdropFilter: "blur(20px)",
//                     border: "1px solid rgba(255,255,255,0.08)",
//                     boxShadow: "0 25px 80px rgba(0,0,0,0.4)",
//                 }}>
//                     {/* Pulsing avatar */}
//                     <Box sx={{
//                         position: "relative",
//                         "&::before": {
//                             content: '""', position: "absolute", inset: -10, borderRadius: "50%",
//                             border: "2px solid rgba(99,102,241,0.4)",
//                             animation: callState === "connected" ? "none" : "audioPulse 1.5s ease-in-out infinite",
//                         },
//                         "&::after": {
//                             content: '""', position: "absolute", inset: -20, borderRadius: "50%",
//                             border: "2px solid rgba(99,102,241,0.2)",
//                             animation: callState === "connected" ? "none" : "audioPulse 1.5s ease-in-out infinite 0.3s",
//                         },
//                         "@keyframes audioPulse": {
//                             "0%": { transform: "scale(1)", opacity: 1 },
//                             "100%": { transform: "scale(1.3)", opacity: 0 },
//                         },
//                     }}>
//                         <Avatar
//                             src={partnerPhoto || undefined}
//                             sx={{ width: 100, height: 100, fontSize: 40, fontWeight: 700, bgcolor: CALL_COLORS.primary, color: CALL_COLORS.textWhite, border: "3px solid rgba(255,255,255,0.15)" }}
//                         >
//                             {(partnerName || "U")[0]?.toUpperCase()}
//                         </Avatar>
//                     </Box>

//                     {/* Name & status */}
//                     <Box sx={{ textAlign: "center" }}>
//                         <Typography sx={{ color: CALL_COLORS.textWhite, fontWeight: 700, fontSize: "1.25rem" }}>
//                             {partnerName || "Unknown"}
//                         </Typography>
//                         {callState === "connected" ? (
//                             <CallTimer active={open && callState === "connected"} sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.88rem", mt: 0.5 }} />
//                         ) : (
//                             <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.88rem", mt: 0.5 }}>
//                                 {callState === "calling" ? "Ringing..." : "Connecting..."}
//                             </Typography>
//                         )}
//                     </Box>

//                     {/* Connection quality */}
//                     {callState === "connected" && connectionQuality !== "good" && (
//                         <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, backgroundColor: connectionQuality === "fair" ? "rgba(245,158,11,0.2)" : "rgba(239,68,68,0.2)", borderRadius: 99, px: 2, py: 0.5 }}>
//                             <SignalCellularAltIcon sx={{ fontSize: 14, color: connectionQuality === "fair" ? "#f59e0b" : "#ef4444" }} />
//                             <Typography sx={{ color: connectionQuality === "fair" ? "#f59e0b" : "#ef4444", fontSize: "0.78rem", fontWeight: 600 }}>{connectionQuality === "fair" ? "Fair connection" : "Poor connection"}</Typography>
//                         </Box>
//                     )}

//                     {/* Media error */}
//                     {mediaError && (
//                         <Box sx={{ backgroundColor: "rgba(239,68,68,0.15)", borderRadius: 2, px: 2.5, py: 1, maxWidth: 320, textAlign: "center" }}>
//                             <Typography sx={{ color: "#fca5a5", fontSize: "0.82rem", fontWeight: 500, lineHeight: 1.5 }}>{mediaError}</Typography>
//                         </Box>
//                     )}

//                     {/* Connection status */}
//                     {connectionStatus === "reconnecting" && (
//                         <Box sx={{ display: "flex", alignItems: "center", gap: 1, backgroundColor: "rgba(245,158,11,0.2)", borderRadius: 99, px: 2, py: 0.5 }}>
//                             <CircularProgress size={12} sx={{ color: "#f59e0b" }} />
//                             <Typography sx={{ color: "#f59e0b", fontSize: "0.78rem", fontWeight: 600 }}>Reconnecting...</Typography>
//                         </Box>
//                     )}

//                     {/* Controls — Mute + End only (no record for audio calls) */}
//                     <Box sx={{ display: "flex", gap: 3, mt: 1 }}>
//                         <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
//                             <IconButton onClick={onToggleMute} sx={{
//                                 width: 56, height: 56,
//                                 backgroundColor: isMuted ? "#ef4444" : "rgba(255,255,255,0.1)",
//                                 color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: isMuted ? "#dc2626" : "rgba(255,255,255,0.2)" },
//                             }}>
//                                 {isMuted ? <MicOffIcon /> : <MicIcon />}
//                             </IconButton>
//                             <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>
//                                 {isMuted ? "Unmute" : "Mute"}
//                             </Typography>
//                         </Box>

//                         <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
//                             <IconButton onClick={handleEndCall} sx={{
//                                 width: 56, height: 56,
//                                 backgroundColor: CALL_COLORS.danger, color: CALL_COLORS.textWhite,
//                                 "&:hover": { backgroundColor: CALL_COLORS.dangerHover },
//                             }}>
//                                 <CallEndIcon />
//                             </IconButton>
//                             <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>End</Typography>
//                         </Box>
//                     </Box>
//                 </Box>

//             </Box>
//         );
//     }

//     /* ═══════════════════════════════════════════════════════════
//        VIDEO CALL UI — fullscreen meeting layout
//        ═══════════════════════════════════════════════════════════ */
//     return (
//         <Box sx={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: "flex", flexDirection: "column", backgroundColor: "#f8f9fb" }}>
//             {/* ═══ TOP HEADER ═══ */}
//             <Box sx={{ px: 3, py: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(0,0,0,0.08)", backgroundColor: CALL_COLORS.surface }}>
//                 <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
//                     {onMinimize && (
//                         <Tooltip title="Minimize call">
//                             <IconButton onClick={onMinimize} size="small" sx={{ color: CALL_COLORS.textSecondary, "&:hover": { bgcolor: CALL_COLORS.surfaceMuted } }}>
//                                 <MinimizeIcon sx={{ fontSize: 20 }} />
//                             </IconButton>
//                         </Tooltip>
//                     )}
//                     <Box>
//                         <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: CALL_COLORS.textPrimary }}>
//                             {isGroupCall ? "Group Meeting" : `Call with ${partnerName || "User"}`}
//                         </Typography>
//                         <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.78rem" }}>
//                             {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} | {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
//                         </Typography>
//                     </Box>
//                 </Box>
//                 <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
//                     {/* Participant avatars */}
//                     <Box sx={{ display: "flex" }}>
//                         {allParticipants.slice(0, 4).map((p, i) => (
//                             <Avatar key={p.userId} sx={{ width: 32, height: 32, fontSize: 12, fontWeight: 700, bgcolor: ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b"][i % 4], border: "2px solid #fff", ml: i > 0 ? -1 : 0, zIndex: 4 - i }}>
//                                 {(p.userName || "U")[0]?.toUpperCase()}
//                             </Avatar>
//                         ))}
//                         {allParticipants.length > 4 && (
//                             <Avatar sx={{ width: 32, height: 32, fontSize: 11, fontWeight: 700, bgcolor: "#e2e8f0", color: CALL_COLORS.textPrimary, border: "2px solid #fff", ml: -1 }}>
//                                 +{allParticipants.length - 4}
//                             </Avatar>
//                         )}
//                     </Box>
//                     {/* Meeting link chip */}
//                     <Chip
//                         icon={<LinkIcon sx={{ fontSize: 16 }} />}
//                         label={meetingCode}
//                         size="small"
//                         variant="outlined"
//                         onClick={handleCopyLink}
//                         sx={{ borderRadius: 99, fontSize: "0.75rem", cursor: "pointer" }}
//                     />
//                     {/* Connection quality indicator */}
//                     <Tooltip title={connectionQuality === "good" ? "Connection: Good" : connectionQuality === "fair" ? "Connection: Fair" : "Connection: Poor"}>
//                         <SignalCellularAltIcon sx={{ fontSize: 18, color: connectionQuality === "good" ? "#22c55e" : connectionQuality === "fair" ? "#f59e0b" : "#ef4444" }} />
//                     </Tooltip>
//                     {/* Call partner / host info */}
//                     <Box sx={{ display: "flex", alignItems: "center", gap: 1, pl: 1 }}>
//                         <Avatar src={partnerPhoto || undefined} sx={{ width: 38, height: 38, bgcolor: CALL_COLORS.primary, fontSize: 14 }}>
//                             {(partnerName || "U")[0]?.toUpperCase()}
//                         </Avatar>
//                         <Box>
//                             <Typography sx={{ fontWeight: 600, fontSize: "0.85rem", color: CALL_COLORS.textPrimary }}>{partnerName || "User"}</Typography>
//                             <Typography sx={{ fontSize: "0.7rem", color: CALL_COLORS.textSecondary }}>{isGroupCall ? "Host" : "In call"}</Typography>
//                         </Box>
//                     </Box>
//                 </Box>
//             </Box>

//             {/* ═══ MAIN CONTENT ═══ */}
//             <Box sx={{ flex: 1, display: "flex", minHeight: 0 }}>
//                 {/* ─── Left: Video Area ─── */}
//                 <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, p: 2 }}>
//                     {/* ─── Video Area ─── */}
//                     {(() => {
//                         // Total participants including self
//                         const totalCount = remoteEntries.length + 1;
//                         // Use grid layout for 2-6 participants (group calls), spotlight for 1-on-1 or 7+
//                         const useGrid = isGroupCall && totalCount >= 2 && totalCount <= 6 && !pinnedUserId;
//                         const gridCols = totalCount <= 2 ? 2 : totalCount <= 4 ? 2 : 3;

//                         if (useGrid) {
//                             // ═══ GRID LAYOUT (group calls 2-6 people) ═══
//                             return (
//                                 <Box sx={{ flex: 1, position: "relative", borderRadius: 3, overflow: "hidden", mb: 2 }}>
//                                     {/* Overlays */}
//                                     {callState === "connected" && (
//                                         <Box sx={{ position: "absolute", top: 16, left: 16, zIndex: 10, display: "flex", alignItems: "center", gap: 1, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 99, px: 1.5, py: 0.5 }}>
//                                             <FiberManualRecordIcon sx={{ fontSize: 12, color: isRecording ? "#ef4444" : "#22c55e", animation: isRecording ? "recPulse 1s infinite" : "none", "@keyframes recPulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.3 } } }} />
//                                             <CallTimer active={open && callState === "connected"} sx={{ color: CALL_COLORS.textWhite, fontSize: "0.8rem", fontWeight: 600 }} />
//                                         </Box>
//                                     )}
//                                     {/* Grid of tiles */}
//                                     <Box sx={{
//                                         width: "100%", height: "100%",
//                                         display: "grid",
//                                         gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
//                                         gap: 0.5,
//                                         backgroundColor: CALL_COLORS.videoBg,
//                                         p: 0.5,
//                                     }}>
//                                         {remoteEntries.map(([peerId, stream]) => {
//                                             const pName = allParticipants.find((p) => p.userId === peerId)?.userName || "User";
//                                             return (
//                                                 <Box key={peerId} onClick={() => setPinnedUserId(peerId)} sx={{ cursor: "pointer", borderRadius: 2, overflow: "hidden", border: activeSpeakerId === peerId ? "2px solid #22c55e" : "2px solid transparent", transition: "border 200ms" }}>
//                                                     <VideoTile stream={stream} muted={false} label={pName} isGrid />
//                                                 </Box>
//                                             );
//                                         })}
//                                         {/* Local "You" tile */}
//                                         <Box onClick={() => setPinnedUserId("local")} sx={{ cursor: "pointer", borderRadius: 2, overflow: "hidden", border: "2px solid transparent" }}>
//                                             <VideoTile stream={hasVideo && !isCameraOff ? localStream : null} muted label="You" isLocal isGrid />
//                                         </Box>
//                                     </Box>
//                                 </Box>
//                             );
//                         }

//                         // ═══ SPOTLIGHT LAYOUT (1-on-1, or pinned, or 7+ participants) ═══
//                         return (
//                             <>
//                                 <Box sx={{ flex: 1, position: "relative", borderRadius: 3, overflow: "hidden", mb: 2 }}>
//                                     {/* Recording indicator + timer — only after connected */}
//                                     {callState === "connected" && (
//                                         <Box sx={{ position: "absolute", top: 16, left: 16, zIndex: 10, display: "flex", alignItems: "center", gap: 1, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 99, px: 1.5, py: 0.5 }}>
//                                             <FiberManualRecordIcon sx={{ fontSize: 12, color: isRecording ? "#ef4444" : "#22c55e", animation: isRecording ? "recPulse 1s infinite" : "none", "@keyframes recPulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.3 } } }} />
//                                             <CallTimer active={open && callState === "connected"} sx={{ color: CALL_COLORS.textWhite, fontSize: "0.8rem", fontWeight: 600 }} />
//                                         </Box>
//                                     )}
//                                     {/* Recording in progress banner */}
//                                     {isRecording && (
//                                         <Box sx={{ position: "absolute", top: 16, right: 60, zIndex: 10, backgroundColor: "rgba(239,68,68,0.9)", borderRadius: 99, px: 2, py: 0.5, display: "flex", alignItems: "center", gap: 1 }}>
//                                             <FiberManualRecordIcon sx={{ fontSize: 12, color: CALL_COLORS.textWhite, animation: "recPulse 1s infinite" }} />
//                                             <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.78rem", fontWeight: 600 }}>Recording</Typography>
//                                         </Box>
//                                     )}
//                                     {/* Raised hands indicator */}
//                                     {Object.keys(raisedHands || {}).length > 0 && (
//                                         <Box sx={{ position: "absolute", top: 56, left: 16, zIndex: 10, display: "flex", flexDirection: "column", gap: 0.5 }}>
//                                             {Object.entries(raisedHands).map(([uid, name]) => (
//                                                 <Box key={uid} sx={{ display: "flex", alignItems: "center", gap: 0.75, backgroundColor: "rgba(245,158,11,0.9)", borderRadius: 99, px: 1.5, py: 0.4 }}>
//                                                     <Typography sx={{ fontSize: "1rem" }}>✋</Typography>
//                                                     <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.75rem", fontWeight: 600 }}>{name}</Typography>
//                                                 </Box>
//                                             ))}
//                                         </Box>
//                                     )}
//                                     {/* Media error banner */}
//                                     {mediaError && (
//                                         <Box sx={{ position: "absolute", bottom: 56, left: "50%", transform: "translateX(-50%)", zIndex: 10, backgroundColor: "rgba(239,68,68,0.9)", borderRadius: 2, px: 2.5, py: 1, maxWidth: "80%", textAlign: "center" }}>
//                                             <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.82rem", fontWeight: 600 }}>{mediaError}</Typography>
//                                         </Box>
//                                     )}
//                                     {/* Connection status banner */}
//                                     {connectionStatus === "reconnecting" && (
//                                         <Box sx={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", zIndex: 10, backgroundColor: "rgba(245,158,11,0.9)", borderRadius: 99, px: 2.5, py: 0.75, display: "flex", alignItems: "center", gap: 1.5 }}>
//                                             <CircularProgress size={14} sx={{ color: CALL_COLORS.textWhite }} />
//                                             <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.82rem", fontWeight: 600 }}>Reconnecting...</Typography>
//                                         </Box>
//                                     )}
//                                     {connectionStatus === "failed" && (
//                                         <Box sx={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", zIndex: 10, backgroundColor: "rgba(239,68,68,0.9)", borderRadius: 99, px: 2.5, py: 0.75, display: "flex", alignItems: "center", gap: 1 }}>
//                                             <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.82rem", fontWeight: 600 }}>Connection lost</Typography>
//                                         </Box>
//                                     )}
//                                     {/* Screen share indicator */}
//                                     {(isScreenSharing || screenShareUser) && (
//                                         <Box sx={{ position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)", zIndex: 10, backgroundColor: "rgba(99,102,241,0.9)", borderRadius: 99, px: 2, py: 0.5, display: "flex", alignItems: "center", gap: 1 }}>
//                                             <ScreenShareIcon sx={{ fontSize: 16, color: CALL_COLORS.textWhite }} />
//                                             <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.78rem", fontWeight: 600 }}>
//                                                 {isScreenSharing ? "You are sharing your screen" : `${screenShareUser?.userName} is sharing`}
//                                             </Typography>
//                                         </Box>
//                                     )}
//                                     {/* Fullscreen */}
//                                     <IconButton onClick={handleFullscreen} sx={{ position: "absolute", top: 12, right: 12, zIndex: 10, backgroundColor: "rgba(0,0,0,0.3)", color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: "rgba(0,0,0,0.5)" } }}>
//                                         <FullscreenIcon />
//                                     </IconButton>
//                                     {/* Main video content — pinned user or auto */}
//                                     {(() => {
//                                         // Determine who shows in the main tile
//                                         const isPinnedLocal = pinnedUserId === "local";
//                                         const pinnedRemote = pinnedUserId && pinnedUserId !== "local" ? remoteEntries.find(([id]) => id === pinnedUserId) : null;

//                                         if (isPinnedLocal && hasVideo && localStream) {
//                                             return <VideoTile stream={localStream} muted label="You (pinned)" isLocal isMain />;
//                                         }
//                                         if (pinnedRemote) {
//                                             const pName = allParticipants.find((p) => p.userId === pinnedRemote[0])?.userName || partnerName || "Speaker";
//                                             return <VideoTile stream={pinnedRemote[1]} muted={false} label={pName} isMain />;
//                                         }
//                                         // Auto: first remote or local fallback
//                                         if (remoteEntries.length > 0) {
//                                             return <VideoTile stream={remoteEntries[0][1]} muted={false} label={allParticipants.find((p) => p.userId === remoteEntries[0][0])?.userName || partnerName || "Speaker"} isMain />;
//                                         }
//                                         if (hasVideo && localStream) {
//                                             return <VideoTile stream={localStream} muted label="You" isLocal isMain />;
//                                         }
//                                         return (
//                                             <Box sx={{ width: "100%", height: "100%", backgroundColor: CALL_COLORS.videoBg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
//                                                 <Avatar src={partnerPhoto || undefined} sx={{ width: 120, height: 120, bgcolor: CALL_COLORS.primary, fontSize: 48, fontWeight: 700, border: "4px solid rgba(255,255,255,0.15)" }}>
//                                                     {(partnerName || "U")[0]?.toUpperCase()}
//                                                 </Avatar>
//                                                 <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.9rem" }}>
//                                                     {callState === "calling" ? "Ringing..." : partnerName || "Connecting..."}
//                                                 </Typography>
//                                             </Box>
//                                         );
//                                     })()}
//                                 </Box>
//                                 {/* Participant thumbnails — click to pin, skip whoever is on the main tile */}
//                                 <Box sx={{ display: "flex", gap: isMobile ? 1 : 1.5, overflowX: "auto", pb: 1, "&::-webkit-scrollbar": { height: 4 }, "&::-webkit-scrollbar-thumb": { background: "rgba(0,0,0,0.1)", borderRadius: 4 } }}>
//                                     {(() => {
//                                         // Who is currently on the main tile?
//                                         const mainId = pinnedUserId === "local" ? "local"
//                                             : pinnedUserId && remoteEntries.some(([id]) => id === pinnedUserId) ? pinnedUserId
//                                                 : remoteEntries.length > 0 ? remoteEntries[0][0]
//                                                     : "local";

//                                         const thumbnails = [];
//                                         // Remote participants (skip the one on main)
//                                         allParticipants.forEach((p) => {
//                                             if (p.userId === mainId) return;
//                                             thumbnails.push(
//                                                 <Box key={p.userId} onClick={() => setPinnedUserId(p.userId)} sx={{ cursor: "pointer", borderRadius: 2, border: pinnedUserId === p.userId ? "2px solid #6366f1" : activeSpeakerId === p.userId ? "2px solid #22c55e" : "2px solid transparent", boxShadow: activeSpeakerId === p.userId ? "0 0 8px rgba(34,197,94,0.5)" : "none", transition: "all 200ms" }}>
//                                                     <ParticipantThumbnail stream={remoteStreams?.[p.userId] || null} label={p.userName || "User"} isMuted={!!remoteMediaStates?.[p.userId]?.isMuted} isCameraOff={remoteMediaStates?.[p.userId]?.isCameraOff ?? !remoteStreams?.[p.userId]} compact={isMobile} />
//                                                 </Box>
//                                             );
//                                         });
//                                         // Local "You" thumbnail (skip if on main)
//                                         if (mainId !== "local") {
//                                             thumbnails.push(
//                                                 <Box key="local" onClick={() => setPinnedUserId("local")} sx={{ cursor: "pointer", borderRadius: 2, border: pinnedUserId === "local" ? "2px solid #6366f1" : "2px solid transparent", transition: "border 150ms" }}>
//                                                     <ParticipantThumbnail stream={hasVideo && !isCameraOff ? localStream : null} label="You" isMuted={isMuted} isCameraOff={isCameraOff} compact={isMobile} />
//                                                 </Box>
//                                             );
//                                         }
//                                         return thumbnails;
//                                     })()}
//                                 </Box>
//                             </>
//                         );
//                     })()}
//                 </Box>

//                 {/* ─── Right: Sidebar ─── */}
//                 {sidebarOpen && !isMobile && (
//                     <Box sx={{ width: 380, borderLeft: "1px solid rgba(0,0,0,0.08)", backgroundColor: CALL_COLORS.surface, display: "flex", flexDirection: "column", minHeight: 0 }}>
//                         {/* Participants section (collapsible) */}
//                         <Box sx={{ borderBottom: "1px solid rgba(0,0,0,0.06)", flexShrink: 0 }}>
//                             <Box onClick={() => setParticipantsCollapsed((p) => !p)} sx={{ px: 2, py: 1, display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", "&:hover": { backgroundColor: "rgba(0,0,0,0.02)" } }}>
//                                 <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: CALL_COLORS.textPrimary }}>Participants ({allParticipants.length + 1})</Typography>
//                                 <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
//                                     <Button size="small" variant={addParticipantMode ? "contained" : "outlined"} startIcon={<PersonAddAltIcon sx={{ fontSize: 14 }} />}
//                                         onClick={(e) => { e.stopPropagation(); setAddParticipantMode((p) => !p); setAddSearch(""); setAddResults([]); }}
//                                         sx={{ borderRadius: 99, textTransform: "none", fontSize: "0.7rem", fontWeight: 600, px: 1.25, py: 0.15, minHeight: 0, ...(addParticipantMode ? { backgroundColor: CALL_COLORS.primary, "&:hover": { backgroundColor: CALL_COLORS.primaryHover } } : { borderColor: "rgba(0,0,0,0.12)", color: CALL_COLORS.textPrimary }) }}
//                                     >
//                                         Add
//                                     </Button>
//                                     {participantsCollapsed ? <KeyboardArrowDownIcon sx={{ fontSize: 18, color: CALL_COLORS.textSecondary }} /> : <KeyboardArrowUpIcon sx={{ fontSize: 18, color: CALL_COLORS.textSecondary }} />}
//                                 </Box>
//                             </Box>

//                             {!participantsCollapsed && !addParticipantMode && (
//                                 <Box sx={{ px: 2, pb: 1, maxHeight: 140, overflowY: "auto" }}>
//                                     {allParticipants.map((p) => (
//                                         <Box key={p.userId} sx={{ display: "flex", alignItems: "center", gap: 1.25, py: 0.5 }}>
//                                             <Avatar sx={{ width: 32, height: 32, bgcolor: "#f1f5f9", color: "#64748b", fontSize: 12, fontWeight: 700 }}>{(p.userName || "U")[0]?.toUpperCase()}</Avatar>
//                                             <Typography sx={{ flex: 1, fontWeight: 500, fontSize: "0.82rem", color: CALL_COLORS.textPrimary }} noWrap>{p.userName || "User"}</Typography>
//                                         </Box>
//                                     ))}
//                                 </Box>
//                             )}

//                             {!participantsCollapsed && addParticipantMode && (
//                                 <Box sx={{ px: 2, pb: 1.5, maxHeight: 200, overflowY: "auto" }}>
//                                     <Box sx={{ display: "flex", alignItems: "center", gap: 1, backgroundColor: CALL_COLORS.surfaceMuted, borderRadius: 2, px: 1.5, py: 0.4, mb: 1 }}>
//                                         <SearchIcon sx={{ fontSize: 16, color: CALL_COLORS.textSecondary }} />
//                                         <InputBase value={addSearch} onChange={(e) => setAddSearch(e.target.value)} placeholder="Search..." sx={{ flex: 1, fontSize: "0.8rem" }} autoFocus />
//                                     </Box>
//                                     {addSearchLoading ? (
//                                         <Box sx={{ display: "flex", justifyContent: "center", py: 1.5 }}><CircularProgress size={18} /></Box>
//                                     ) : filteredAddResults.length > 0 ? (
//                                         filteredAddResults.slice(0, 6).map((u) => (
//                                             <Box key={u.userId} sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.5 }}>
//                                                 <Avatar sx={{ width: 28, height: 28, bgcolor: "#f1f5f9", color: "#64748b", fontSize: 11 }}>{(u.name || "U")[0]?.toUpperCase()}</Avatar>
//                                                 <Typography sx={{ flex: 1, fontWeight: 500, fontSize: "0.78rem" }} noWrap>{u.name || "User"}</Typography>
//                                                 <Button size="small" variant="contained"
//                                                     disabled={invitingUserId === u.userId || invitedUserIds.has(u.userId)}
//                                                     onClick={() => handleInviteUser(u.userId)}
//                                                     sx={{
//                                                         borderRadius: 99, textTransform: "none", fontSize: "0.68rem", fontWeight: 600, px: 1, py: 0.1, minHeight: 0,
//                                                         backgroundColor: inviteError === u.userId ? "#ef4444" : invitedUserIds.has(u.userId) ? "#22c55e" : "#6366f1",
//                                                         "&:hover": { backgroundColor: inviteError === u.userId ? "#dc2626" : invitedUserIds.has(u.userId) ? "#22c55e" : "#4f46e5" },
//                                                         "&:disabled": { backgroundColor: invitedUserIds.has(u.userId) ? "#22c55e" : undefined, color: invitedUserIds.has(u.userId) ? "#fff" : undefined },
//                                                     }}
//                                                 >
//                                                     {invitingUserId === u.userId ? "..." : inviteError === u.userId ? "Failed" : invitedUserIds.has(u.userId) ? "Invited ✓" : "Invite"}
//                                                 </Button>
//                                             </Box>
//                                         ))
//                                     ) : (
//                                         <Typography sx={{ fontSize: "0.75rem", color: CALL_COLORS.textSecondary, py: 1, textAlign: "center" }}>
//                                             {addSearch.trim() ? "No users found" : "Type to search"}
//                                         </Typography>
//                                     )}
//                                 </Box>
//                             )}
//                         </Box>

//                         {/* Chats section — takes all remaining space */}
//                         <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
//                             {/* Tabs header */}
//                             <Box sx={{ px: 2, py: 1, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(0,0,0,0.06)", flexShrink: 0 }}>
//                                 <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: CALL_COLORS.textPrimary }}>Chats</Typography>
//                                 <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
//                                     <Chip label={isGroupCall ? "Group" : "Chat"} size="small" onClick={() => { setChatTab("Group"); setPersonalChatUser(null); }}
//                                         sx={{ borderRadius: 99, fontWeight: 600, fontSize: "0.7rem", cursor: "pointer", height: 26, ...(chatTab === "Group" ? { backgroundColor: CALL_COLORS.primary, color: CALL_COLORS.textWhite } : { backgroundColor: CALL_COLORS.surfaceMuted, color: CALL_COLORS.textPrimary }) }} />
//                                     <Chip label="Personal" size="small" onClick={() => { setChatTab("Personal"); setPersonalChatUser(null); }}
//                                         sx={{ borderRadius: 99, fontWeight: 600, fontSize: "0.7rem", cursor: "pointer", height: 26, ...(chatTab === "Personal" ? { backgroundColor: CALL_COLORS.primary, color: CALL_COLORS.textWhite } : { backgroundColor: CALL_COLORS.surfaceMuted, color: CALL_COLORS.textPrimary }) }} />
//                                 </Box>
//                             </Box>

//                             {/* Personal DM header (when chatting with specific person) */}
//                             {chatTab === "Personal" && personalChatUser && (
//                                 <Box sx={{ px: 2, py: 1, display: "flex", alignItems: "center", gap: 1.5, borderBottom: "1px solid rgba(0,0,0,0.06)", backgroundColor: "#fafbfc", flexShrink: 0 }}>
//                                     <IconButton size="small" onClick={() => { setPersonalChatUser(null); setPersonalMessages([]); setPersonalConvId(null); setChatInput(""); }}>
//                                         <KeyboardArrowDownIcon sx={{ fontSize: 18, transform: "rotate(90deg)" }} />
//                                     </IconButton>
//                                     <Avatar sx={{ width: 32, height: 32, bgcolor: "#eef2ff", color: CALL_COLORS.primary, fontSize: 12, fontWeight: 700 }}>
//                                         {(personalChatUser.userName || "U")[0]?.toUpperCase()}
//                                     </Avatar>
//                                     <Box sx={{ flex: 1, minWidth: 0 }}>
//                                         <Typography sx={{ fontWeight: 600, fontSize: "0.85rem", color: CALL_COLORS.textPrimary }} noWrap>{personalChatUser.userName}</Typography>
//                                         <Typography sx={{ fontSize: "0.68rem", color: CALL_COLORS.primary }}>In this call</Typography>
//                                     </Box>
//                                 </Box>
//                             )}

//                             {/* Messages area */}
//                             <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5, "&::-webkit-scrollbar": { width: 4 }, "&::-webkit-scrollbar-thumb": { background: "rgba(0,0,0,0.08)", borderRadius: 4 } }}>
//                                 {chatTab === "Group" ? (
//                                     /* ── Group / 1-on-1 meeting chat ── */
//                                     <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
//                                         {meetingMessages.length === 0 ? (
//                                             <Box sx={{ textAlign: "center", py: 4 }}>
//                                                 <ChatBubbleOutlineIcon sx={{ fontSize: 32, color: "#e2e8f0", mb: 1 }} />
//                                                 <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem" }}>
//                                                     {isGroupCall ? "Group chat — messages visible to all" : "Chat with " + (partnerName || "your partner")}
//                                                 </Typography>
//                                                 <Typography sx={{ color: "#c0c7d0", fontSize: "0.72rem", mt: 0.5 }}>Send the first message!</Typography>
//                                             </Box>
//                                         ) : (
//                                             meetingMessages.map((msg, i) => {
//                                                 const isOwn = msg.senderId === "self" || (loggedInUserId && String(msg.senderId) === String(loggedInUserId));
//                                                 return (
//                                                     <Box key={i} sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start", gap: 1 }}>
//                                                         {!isOwn && (
//                                                             <Avatar sx={{ width: 28, height: 28, bgcolor: "#f1f5f9", color: "#64748b", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
//                                                                 {(msg.senderName || "U")[0]?.toUpperCase()}
//                                                             </Avatar>
//                                                         )}
//                                                         <Box sx={{ maxWidth: "80%" }}>
//                                                             {!isOwn && (
//                                                                 <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: CALL_COLORS.textSecondary, mb: 0.25, px: 0.5 }}>{msg.senderName}</Typography>
//                                                             )}
//                                                             <Box sx={{
//                                                                 px: 1.5, py: 0.75,
//                                                                 borderRadius: isOwn ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
//                                                                 backgroundColor: isOwn ? "#6366f1" : "#f1f5f9",
//                                                                 color: isOwn ? "#fff" : "#1e293b",
//                                                             }}>
//                                                                 <Typography sx={{ fontSize: "0.84rem", wordBreak: "break-word", lineHeight: 1.5 }}>{msg.text}</Typography>
//                                                             </Box>
//                                                             <Typography sx={{ fontSize: "0.6rem", color: "#c0c7d0", mt: 0.25, px: 0.5, textAlign: isOwn ? "right" : "left" }}>
//                                                                 {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
//                                                             </Typography>
//                                                         </Box>
//                                                     </Box>
//                                                 );
//                                             })
//                                         )}
//                                         <div ref={chatEndRef} />
//                                     </Box>
//                                 ) : personalChatUser ? (
//                                     /* ── Personal DM messages ── */
//                                     <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
//                                         {personalLoading ? (
//                                             <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}><CircularProgress size={22} /></Box>
//                                         ) : personalMessages.length === 0 ? (
//                                             <Box sx={{ textAlign: "center", py: 4 }}>
//                                                 <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem" }}>No messages yet with {personalChatUser.userName}</Typography>
//                                             </Box>
//                                         ) : (
//                                             personalMessages.map((msg, i) => {
//                                                 const sid = String(msg?.senderId || "");
//                                                 const isOwn = loggedInUserId && sid === String(loggedInUserId);
//                                                 return (
//                                                     <Box key={msg._id || msg.id || i} sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start" }}>
//                                                         <Box sx={{ maxWidth: "80%" }}>
//                                                             <Box sx={{
//                                                                 px: 1.5, py: 0.75,
//                                                                 borderRadius: isOwn ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
//                                                                 backgroundColor: isOwn ? "#6366f1" : "#f1f5f9",
//                                                                 color: isOwn ? "#fff" : "#1e293b",
//                                                             }}>
//                                                                 <Typography sx={{ fontSize: "0.84rem", wordBreak: "break-word", lineHeight: 1.5 }}>{msg.text || msg.message || ""}</Typography>
//                                                             </Box>
//                                                             <Typography sx={{ fontSize: "0.6rem", color: "#c0c7d0", mt: 0.25, px: 0.5, textAlign: isOwn ? "right" : "left" }}>
//                                                                 {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
//                                                             </Typography>
//                                                         </Box>
//                                                     </Box>
//                                                 );
//                                             })
//                                         )}
//                                         <div ref={chatEndRef} />
//                                     </Box>
//                                 ) : (
//                                     /* ── Personal tab: participant list ── */
//                                     <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
//                                         {allParticipants.length === 0 ? (
//                                             <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem", textAlign: "center", py: 3 }}>No other participants</Typography>
//                                         ) : (
//                                             allParticipants.map((p) => (
//                                                 <Box
//                                                     key={p.userId}
//                                                     onClick={() => openPersonalDM(p)}
//                                                     sx={{ display: "flex", gap: 1.5, py: 1, px: 1.25, borderRadius: 2, cursor: "pointer", transition: "all 150ms", "&:hover": { backgroundColor: "rgba(99,102,241,0.04)", transform: "translateX(2px)" } }}
//                                                 >
//                                                     <Avatar sx={{ width: 38, height: 38, bgcolor: "#eef2ff", color: CALL_COLORS.primary, fontSize: 13, fontWeight: 700 }}>{(p.userName || "U")[0]?.toUpperCase()}</Avatar>
//                                                     <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
//                                                         <Typography sx={{ fontWeight: 600, fontSize: "0.85rem", color: CALL_COLORS.textPrimary }} noWrap>{p.userName || "User"}</Typography>
//                                                         <Typography sx={{ fontSize: "0.72rem", color: CALL_COLORS.primary }}>Tap to chat</Typography>
//                                                     </Box>
//                                                 </Box>
//                                             ))
//                                         )}
//                                     </Box>
//                                 )}
//                             </Box>

//                             {/* Chat input — shows for group tab AND personal DM */}
//                             {(chatTab === "Group" || (chatTab === "Personal" && personalChatUser)) && (
//                                 <Box sx={{ px: 2, py: 1, borderTop: "1px solid rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
//                                     <InputBase
//                                         value={chatInput}
//                                         onChange={(e) => setChatInput(e.target.value)}
//                                         onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
//                                         placeholder={chatTab === "Personal" && personalChatUser ? `Message ${personalChatUser.userName}...` : "Type something..."}
//                                         sx={{ flex: 1, fontSize: "0.84rem", backgroundColor: CALL_COLORS.surfaceMuted, borderRadius: 99, px: 1.5, py: 0.6 }}
//                                     />
//                                     <IconButton
//                                         onClick={handleSendChat}
//                                         disabled={!(chatInput || "").trim()}
//                                         sx={{ width: 36, height: 36, borderRadius: "50%", backgroundColor: (chatInput || "").trim() ? "#6366f1" : "#e2e8f0", color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: CALL_COLORS.primaryHover }, "&:disabled": { backgroundColor: CALL_COLORS.surfaceHover, color: CALL_COLORS.textSecondary } }}
//                                     >
//                                         <SendIcon sx={{ fontSize: 16 }} />
//                                     </IconButton>
//                                 </Box>
//                             )}
//                         </Box>
//                     </Box>
//                 )}
//                 {/* Mobile sidebar as bottom drawer */}
//                 {isMobile && (
//                     <Drawer
//                         anchor="bottom"
//                         open={sidebarOpen}
//                         onClose={() => setSidebarOpen(false)}
//                         PaperProps={{ sx: { height: "70vh", borderTopLeftRadius: 16, borderTopRightRadius: 16, display: "flex", flexDirection: "column" } }}
//                         ModalProps={{ keepMounted: true }}
//                     >
//                         <Box sx={{ width: 40, height: 4, borderRadius: 2, backgroundColor: "#cbd5e1", mx: "auto", mt: 1.5, mb: 1 }} />
//                         <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden" }}>
//                             {/* Reuse same tabs */}
//                             <Box sx={{ px: 2, py: 1, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(0,0,0,0.06)", flexShrink: 0 }}>
//                                 <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: CALL_COLORS.textPrimary }}>Chat & Participants</Typography>
//                                 <Box sx={{ display: "flex", gap: 0.5 }}>
//                                     <Chip label={isGroupCall ? "Group" : "Chat"} size="small" onClick={() => { setChatTab("Group"); setPersonalChatUser(null); }}
//                                         sx={{ borderRadius: 99, fontWeight: 600, fontSize: "0.7rem", cursor: "pointer", height: 26, ...(chatTab === "Group" ? { backgroundColor: CALL_COLORS.primary, color: CALL_COLORS.textWhite } : { backgroundColor: CALL_COLORS.surfaceMuted, color: CALL_COLORS.textPrimary }) }} />
//                                     <Chip label="Personal" size="small" onClick={() => { setChatTab("Personal"); setPersonalChatUser(null); }}
//                                         sx={{ borderRadius: 99, fontWeight: 600, fontSize: "0.7rem", cursor: "pointer", height: 26, ...(chatTab === "Personal" ? { backgroundColor: CALL_COLORS.primary, color: CALL_COLORS.textWhite } : { backgroundColor: CALL_COLORS.surfaceMuted, color: CALL_COLORS.textPrimary }) }} />
//                                 </Box>
//                             </Box>
//                             {/* Messages scroll area */}
//                             <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5 }}>
//                                 {chatTab === "Group" ? (
//                                     <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
//                                         {meetingMessages.length === 0 ? (
//                                             <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem", textAlign: "center", py: 3 }}>No messages yet</Typography>
//                                         ) : meetingMessages.map((msg, i) => {
//                                             const isOwn = msg.senderId === "self" || (loggedInUserId && String(msg.senderId) === String(loggedInUserId));
//                                             return (
//                                                 <Box key={i} sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start" }}>
//                                                     <Box sx={{ maxWidth: "80%", px: 1.5, py: 0.75, borderRadius: isOwn ? "12px 12px 4px 12px" : "12px 12px 12px 4px", backgroundColor: isOwn ? "#6366f1" : "#f1f5f9", color: isOwn ? "#fff" : "#1e293b" }}>
//                                                         {!isOwn && <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: CALL_COLORS.textSecondary, mb: 0.25 }}>{msg.senderName}</Typography>}
//                                                         <Typography sx={{ fontSize: "0.84rem", wordBreak: "break-word" }}>{msg.text}</Typography>
//                                                     </Box>
//                                                 </Box>
//                                             );
//                                         })}
//                                     </Box>
//                                 ) : (
//                                     <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
//                                         {allParticipants.length === 0 ? (
//                                             <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem", textAlign: "center", py: 3 }}>No other participants</Typography>
//                                         ) : allParticipants.map((p) => (
//                                             <Box key={p.userId} onClick={() => openPersonalDM(p)} sx={{ display: "flex", gap: 1.5, py: 1, px: 1.25, borderRadius: 2, cursor: "pointer", "&:hover": { backgroundColor: "rgba(99,102,241,0.04)" } }}>
//                                                 <Avatar sx={{ width: 38, height: 38, bgcolor: "#eef2ff", color: CALL_COLORS.primary, fontSize: 13, fontWeight: 700 }}>{(p.userName || "U")[0]?.toUpperCase()}</Avatar>
//                                                 <Box><Typography sx={{ fontWeight: 600, fontSize: "0.85rem" }}>{p.userName}</Typography><Typography sx={{ fontSize: "0.72rem", color: CALL_COLORS.primary }}>Tap to chat</Typography></Box>
//                                             </Box>
//                                         ))}
//                                     </Box>
//                                 )}
//                             </Box>
//                             {/* Chat input */}
//                             {(chatTab === "Group" || (chatTab === "Personal" && personalChatUser)) && (
//                                 <Box sx={{ px: 2, py: 1, borderTop: "1px solid rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
//                                     <InputBase value={chatInput} onChange={(e) => setChatInput(e.target.value)}
//                                         onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
//                                         placeholder="Type something..." sx={{ flex: 1, fontSize: "0.84rem", backgroundColor: CALL_COLORS.surfaceMuted, borderRadius: 99, px: 1.5, py: 0.6 }} />
//                                     <IconButton onClick={handleSendChat} disabled={!(chatInput || "").trim()}
//                                         sx={{ width: 36, height: 36, borderRadius: "50%", backgroundColor: (chatInput || "").trim() ? "#6366f1" : "#e2e8f0", color: CALL_COLORS.textWhite, "&:disabled": { backgroundColor: CALL_COLORS.surfaceHover, color: CALL_COLORS.textSecondary } }}>
//                                         <SendIcon sx={{ fontSize: 16 }} />
//                                     </IconButton>
//                                 </Box>
//                             )}
//                         </Box>
//                     </Drawer>
//                 )}
//             </Box>

//             {/* ═══ BOTTOM TOOLBAR ═══ */}
//             <Box sx={{ py: isMobile ? 1.5 : 2, px: isMobile ? 1.5 : 3, display: "flex", alignItems: "center", justifyContent: "center", gap: isMobile ? 1.25 : 2, borderTop: "1px solid rgba(0,0,0,0.08)", backgroundColor: CALL_COLORS.surface }}>
//                 {/* Mute — always visible */}
//                 <Tooltip title={isMuted ? "Unmute" : "Mute"}>
//                     <IconButton onClick={onToggleMute} sx={{ width: isMobile ? 42 : 48, height: isMobile ? 42 : 48, backgroundColor: isMuted ? "#ef4444" : "#6366f1", color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: isMuted ? "#dc2626" : "#4f46e5" } }}>
//                         {isMuted ? <MicOffIcon sx={{ fontSize: isMobile ? 20 : 24 }} /> : <MicIcon sx={{ fontSize: isMobile ? 20 : 24 }} />}
//                     </IconButton>
//                 </Tooltip>

//                 {/* Camera — always visible for video calls */}
//                 {hasVideo && (
//                     <Tooltip title={isCameraOff ? "Turn on camera" : "Turn off camera"}>
//                         <IconButton onClick={onToggleCamera} sx={{ width: isMobile ? 42 : 48, height: isMobile ? 42 : 48, backgroundColor: isCameraOff ? "#ef4444" : "#6366f1", color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: isCameraOff ? "#dc2626" : "#4f46e5" } }}>
//                             {isCameraOff ? <VideocamOffIcon sx={{ fontSize: isMobile ? 20 : 24 }} /> : <VideocamIcon sx={{ fontSize: isMobile ? 20 : 24 }} />}
//                         </IconButton>
//                     </Tooltip>
//                 )}

//                 {/* Screen Share — desktop only (moved to More menu on mobile) */}
//                 {!isMobile && (
//                     <Tooltip title={isScreenSharing ? "Stop sharing" : "Share screen"}>
//                         <IconButton onClick={onToggleScreenShare} sx={{ width: 48, height: 48, backgroundColor: isScreenSharing ? "#6366f1" : "#f1f5f9", color: isScreenSharing ? "#fff" : "#475569", "&:hover": { backgroundColor: isScreenSharing ? "#4f46e5" : "#e2e8f0" } }}>
//                             {isScreenSharing ? <StopScreenShareIcon /> : <ScreenShareIcon />}
//                         </IconButton>
//                     </Tooltip>
//                 )}

//                 {/* Chat — always visible */}
//                 <Tooltip title="Chat">
//                     <IconButton onClick={() => setSidebarOpen((p) => !p)} sx={{ width: isMobile ? 42 : 48, height: isMobile ? 42 : 48, backgroundColor: sidebarOpen ? "#6366f1" : "#f1f5f9", color: sidebarOpen ? "#fff" : "#475569", "&:hover": { backgroundColor: sidebarOpen ? "#4f46e5" : "#e2e8f0" } }}>
//                         <ChatBubbleOutlineIcon sx={{ fontSize: isMobile ? 20 : 24 }} />
//                     </IconButton>
//                 </Tooltip>

//                 <Button onClick={handleEndCall} variant="contained" startIcon={<CallEndIcon />} sx={{ ml: 2, borderRadius: 99, backgroundColor: CALL_COLORS.danger, textTransform: "none", fontWeight: 700, fontSize: "0.9rem", px: 3, py: 1, "&:hover": { backgroundColor: CALL_COLORS.dangerHover } }}>
//                     End Call
//                 </Button>
//             </Box>

//         </Box>
//     );
// }


import {
    Avatar,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Drawer,
    IconButton,
    InputBase,
    Menu,
    MenuItem,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import StopIcon from "@mui/icons-material/Stop";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import LinkIcon from "@mui/icons-material/Link";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import MinimizeIcon from "@mui/icons-material/Remove";
import SearchIcon from "@mui/icons-material/Search";
import SendIcon from "@mui/icons-material/Send";
import PanToolIcon from "@mui/icons-material/PanTool";
import SignalCellularAltIcon from "@mui/icons-material/SignalCellularAlt";
import { useCallback, useEffect, useRef, useState } from "react";
import socket, { acquireSocket, hasSocketUrl } from "../../socket";
import { chatService } from "../../api";
import meetingService from "../../api/services/meeting.service";

// ─── Call UI color palette (centralized for easy theming) ───
const CALL_COLORS = {
    primary: "#6366f1",
    primaryHover: "#4f46e5",
    danger: "#ef4444",
    dangerHover: "#dc2626",
    success: "#22c55e",
    warning: "#f59e0b",
    warningHover: "#d97706",
    textPrimary: "#1e293b",
    textSecondary: "#94a3b8",
    textMuted: "#c0c7d0",
    textWhite: "#fff",
    surface: "#fff",
    surfaceMuted: "#f1f5f9",
    surfaceHover: "#e2e8f0",
    border: "rgba(0,0,0,0.08)",
    borderLight: "rgba(0,0,0,0.06)",
    videoBg: "#1e1b4b",
    avatarBg: "#6366f1",
    avatarAccent: "#a78bfa",
    overlay: "rgba(0,0,0,0.5)",
    dangerSoft: "rgba(239,68,68,0.08)",
    primarySoft: "rgba(99,102,241,0.08)",
};

// ─── Video tile ───
function VideoTile({ stream, muted, label, isLocal, isMain, isGrid }) {
    const videoRef = useRef(null);
    useEffect(() => {
        if (videoRef.current && stream) videoRef.current.srcObject = stream;
    }, [stream]);

    // Main tile: contain (full person visible), thumbnails/grid: cover (cropped to fill)
    const fitMode = isMain ? "contain" : "cover";
    const avatarSize = isGrid ? 80 : isMain ? 120 : 40;
    const avatarFont = isGrid ? 32 : isMain ? 48 : 28;

    return (
        <Box sx={{ position: "relative", borderRadius: isMain ? 3 : 2, overflow: "hidden", backgroundColor: CALL_COLORS.videoBg, width: "100%", height: "100%" }}>
            {stream ? (
                <video ref={videoRef} autoPlay playsInline muted={muted} style={{ width: "100%", height: "100%", objectFit: fitMode, transform: isLocal ? "scaleX(-1)" : undefined }} />
            ) : (
                <Box sx={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1 }}>
                    <Avatar sx={{ width: avatarSize, height: avatarSize, bgcolor: CALL_COLORS.primary, fontSize: avatarFont, fontWeight: 700, border: "4px solid rgba(255,255,255,0.15)" }}>
                        {(label || "U")[0]?.toUpperCase()}
                    </Avatar>
                </Box>
            )}
            {label && (
                <Box sx={{ position: "absolute", bottom: 0, left: 0, right: 0, px: 1.5, py: 0.75, background: "linear-gradient(transparent, rgba(0,0,0,0.6))", display: "flex", alignItems: "center" }}>
                    <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: isMain ? "0.85rem" : "0.72rem", fontWeight: 600 }}>{label}</Typography>
                </Box>
            )}
        </Box>
    );
}

// ─── Participant thumbnail ───
function ParticipantThumbnail({ stream, label, isMuted: pMuted, isCameraOff: pCamOff, compact }) {
    const videoRef = useRef(null);
    useEffect(() => {
        if (videoRef.current && stream) videoRef.current.srcObject = stream;
    }, [stream]);

    const w = compact ? 110 : 160;
    const h = compact ? 72 : 100;

    return (
        <Box sx={{ width: w, height: h, borderRadius: 2, overflow: "hidden", position: "relative", backgroundColor: "rgba(99,102,241,0.08)", border: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
            {stream && !pCamOff ? (
                <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
                <Box sx={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Typography sx={{ fontSize: compact ? 18 : 24, fontWeight: 700, color: "#a78bfa" }}>
                        {(label || "U").split(" ").map((w) => w[0]?.toUpperCase()).join("").slice(0, 2)}
                    </Typography>
                </Box>
            )}
            <Box sx={{ position: "absolute", bottom: 0, left: 0, right: 0, px: compact ? 0.5 : 1, py: compact ? 0.25 : 0.5, background: "linear-gradient(transparent, rgba(0,0,0,0.5))", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: compact ? "0.58rem" : "0.65rem", fontWeight: 600 }} noWrap>{label}</Typography>
                <Box sx={{ width: compact ? 16 : 20, height: compact ? 16 : 20, borderRadius: "50%", backgroundColor: pMuted ? "#ef4444" : "#22c55e", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {pMuted ? <MicOffIcon sx={{ fontSize: compact ? 9 : 12, color: CALL_COLORS.textWhite }} /> : <MicIcon sx={{ fontSize: compact ? 9 : 12, color: CALL_COLORS.textWhite }} />}
                </Box>
            </Box>
        </Box>
    );
}

// ─── Hidden audio player for audio-only calls ───
function AudioPlayer({ stream }) {
    const audioRef = useRef(null);
    useEffect(() => {
        if (audioRef.current && stream) {
            audioRef.current.srcObject = stream;
        }
    }, [stream]);
    return <audio ref={audioRef} autoPlay playsInline style={{ display: "none" }} />;
}

// ─── Isolated timer to avoid re-rendering the entire call screen every second ───
function CallTimer({ active, sx }) {
    const [elapsed, setElapsed] = useState(0);
    const ref = useRef(null);
    useEffect(() => {
        if (active) {
            setElapsed(0);
            ref.current = setInterval(() => setElapsed((p) => p + 1), 1000);
        } else {
            setElapsed(0);
        }
        return () => clearInterval(ref.current);
    }, [active]);
    const h = Math.floor(elapsed / 3600);
    const m = Math.floor((elapsed % 3600) / 60);
    const sec = elapsed % 60;
    const display = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    return <Typography sx={sx}>{display}</Typography>;
}

export default function ActiveCallScreen({
    open,
    callType,
    callState,
    partnerName,
    partnerPhoto,
    isGroupCall,
    localStream,
    remoteStreams,
    isMuted,
    isCameraOff,
    groupParticipants,
    onToggleMute,
    onToggleCamera,
    onEndCall,
    // New props
    isScreenSharing,
    onToggleScreenShare,
    isRecording,
    onToggleRecording,
    screenShareUser,
    connectionStatus,
    remoteMediaStates,
    mediaError,
    isHandRaised,
    raisedHands,
    onToggleHandRaise,
    connectionQuality,
    conversationId,
    loggedInUserId,
    onOpenPersonalChat,
    onMinimize,
}) {
    const muiTheme = useTheme();
    const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));
    const [chatTab, setChatTab] = useState("Group");
    const [participantsCollapsed, setParticipantsCollapsed] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [addParticipantMode, setAddParticipantMode] = useState(false);
    const [addSearch, setAddSearch] = useState("");
    const [addResults, setAddResults] = useState([]);
    const [addSearchLoading, setAddSearchLoading] = useState(false);
    const [chatInput, setChatInput] = useState("");
    const [meetingMessages, setMeetingMessages] = useState([]);
    const [personalMessages, setPersonalMessages] = useState([]);
    const [personalChatUser, setPersonalChatUser] = useState(null);
    const [personalLoading, setPersonalLoading] = useState(false);
    const [personalConvId, setPersonalConvId] = useState(null);
    const [meeting, setMeeting] = useState(null);
    const [meetingLoading, setMeetingLoading] = useState(false);
    const [linkCopied, setLinkCopied] = useState(false);
    const [moreMenuAnchor, setMoreMenuAnchor] = useState(null);
    const [invitingUserId, setInvitingUserId] = useState(null);
    const [invitedUserIds, setInvitedUserIds] = useState(new Set());
    const [inviteError, setInviteError] = useState(null);
    const [recordConsentOpen, setRecordConsentOpen] = useState(false);
    const [recordingsOpen, setRecordingsOpen] = useState(false);
    const [pinnedUserId, setPinnedUserId] = useState(null); // null = auto, "local" = self, or a remote peerId
    const [activeSpeakerId, setActiveSpeakerId] = useState(null);
    const addSearchTimerRef = useRef(null);
    const chatEndRef = useRef(null);
    const meetingCreatedRef = useRef(false);
    const pendingMeetingMsgsRef = useRef([]);
    const dmJoinListenerRef = useRef(null);

    // Ensure socket is connected + join meeting room + listen for chat
    // All in ONE effect to avoid race conditions
    const meetingIdRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        // Ensure socket connection
        if (hasSocketUrl && !socket.connected) {
            acquireSocket();
        }
    }, [open]);

    // Create meeting on call start (only once per call session)
    useEffect(() => {
        if (!open || !callState || callState === "idle" || callState === "ended") {
            meetingCreatedRef.current = false;
            return;
        }
        if (meetingCreatedRef.current) return;
        meetingCreatedRef.current = true;

        let cancelled = false;
        (async () => {
            setMeetingLoading(true);
            try {
                const res = await meetingService.createMeeting({
                    conversationId: conversationId || null,
                    title: isGroupCall ? "Group Meeting" : `Call with ${partnerName || "User"}`,
                    callType: callType || "video",
                });
                if (!cancelled && res?.data) {
                    setMeeting(res.data);
                    meetingIdRef.current = res.data.meetingId;
                }
            } catch (err) {
                console.error("Failed to create meeting:", err);
                // Allow retry on next render cycle
                if (!cancelled) meetingCreatedRef.current = false;
            } finally {
                if (!cancelled) setMeetingLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [open, callState, conversationId, isGroupCall, partnerName, callType]);

    // Join meeting room + listen for chat messages
    // This effect handles: initial join, reconnect re-join, and chat listener
    useEffect(() => {
        if (!open || !meeting?.meetingId) return;

        const mid = meeting.meetingId;

        const joinRoom = () => {
            if (socket.connected) {
                socket.emit("meeting-join", { meetingId: mid });
            }
        };

        const handleMeetingChat = (msg) => {
            if (loggedInUserId && String(msg?.senderId) === String(loggedInUserId)) return;
            setMeetingMessages((prev) => [...prev, msg]);
        };

        // Join immediately if socket already connected
        joinRoom();

        // Re-join on every reconnect
        socket.on("connect", joinRoom);
        // Listen for chat messages
        socket.on("meeting-chat-message", handleMeetingChat);

        // If socket is NOT connected yet, poll briefly until it connects
        let pollTimer = null;
        if (!socket.connected) {
            let attempts = 0;
            pollTimer = setInterval(() => {
                attempts++;
                if (socket.connected) {
                    joinRoom();
                    clearInterval(pollTimer);
                    pollTimer = null;
                } else if (attempts > 20) {
                    // Give up after ~10 seconds
                    clearInterval(pollTimer);
                    pollTimer = null;
                }
            }, 500);
        }

        return () => {
            socket.off("connect", joinRoom);
            socket.off("meeting-chat-message", handleMeetingChat);
            if (pollTimer) clearInterval(pollTimer);
        };
    }, [open, meeting?.meetingId, loggedInUserId]);

    // Auto-scroll chat
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [meetingMessages.length]);

    // Debounced participant search
    useEffect(() => {
        if (!addParticipantMode) return;
        clearTimeout(addSearchTimerRef.current);
        addSearchTimerRef.current = setTimeout(async () => {
            setAddSearchLoading(true);
            try {
                const res = await chatService.searchCompanyUsers((addSearch || "").trim());
                const list = res?.data ?? [];
                setAddResults(Array.isArray(list) ? list : []);
            } catch {
                setAddResults([]);
            } finally {
                setAddSearchLoading(false);
            }
        }, 300);
        return () => clearTimeout(addSearchTimerRef.current);
    }, [addSearch, addParticipantMode]);

    // Cleanup on close
    useEffect(() => {
        if (!open) {
            setMeeting(null);
            setMeetingMessages([]);
            setPersonalMessages([]);
            setPersonalChatUser(null);
            setPersonalConvId(null);
            setChatInput("");
            setAddParticipantMode(false);
            setAddSearch("");
            setAddResults([]);
            // Clean up pending DM join listener
            if (dmJoinListenerRef.current) {
                socket.off("connect", dmJoinListenerRef.current);
                dmJoinListenerRef.current = null;
            }
        }
    }, [open]);

    // Keyboard shortcuts: M=mute, V=camera, E=end call
    useEffect(() => {
        if (!open) return;
        const handleKeyDown = (e) => {
            // Ignore if user is typing in an input
            const tag = e.target?.tagName?.toLowerCase();
            if (tag === "input" || tag === "textarea") return;

            switch (e.key?.toLowerCase()) {
                case "m":
                    onToggleMute?.();
                    break;
                case "v":
                    if (callType === "video") onToggleCamera?.();
                    break;
                case "e":
                    onEndCall?.();
                    break;
                default:
                    break;
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [open, callType, onToggleMute, onToggleCamera, onEndCall]);

    // Active speaker detection via audio levels
    useEffect(() => {
        if (!open || !callState || callState !== "connected") {
            setActiveSpeakerId(null);
            return;
        }
        const entries = Object.entries(remoteStreams || {});
        if (entries.length === 0) return;

        let audioCtx;
        try { audioCtx = new AudioContext(); } catch { return; }
        const analysers = [];

        entries.forEach(([peerId, stream]) => {
            if (!stream) return;
            const audioTracks = stream.getAudioTracks();
            if (audioTracks.length === 0) return;
            try {
                const source = audioCtx.createMediaStreamSource(new MediaStream([audioTracks[0]]));
                const analyser = audioCtx.createAnalyser();
                analyser.fftSize = 256;
                source.connect(analyser);
                analysers.push({ peerId, analyser });
            } catch { /* ignore */ }
        });

        if (analysers.length === 0) {
            audioCtx.close().catch(() => { });
            return;
        }

        const dataArray = new Uint8Array(analysers[0].analyser.frequencyBinCount);
        const interval = setInterval(() => {
            let maxLevel = 0;
            let maxPeer = null;
            analysers.forEach(({ peerId, analyser }) => {
                analyser.getByteFrequencyData(dataArray);
                const avg = dataArray.reduce((sum, v) => sum + v, 0) / dataArray.length;
                if (avg > maxLevel && avg > 15) { // threshold to avoid noise
                    maxLevel = avg;
                    maxPeer = peerId;
                }
            });
            setActiveSpeakerId(maxPeer);
        }, 500);

        return () => {
            clearInterval(interval);
            audioCtx.close().catch(() => { });
        };
    }, [open, callState, remoteStreams]);

    // Open personal DM with a participant
    const openPersonalDM = useCallback(async (user) => {
        setChatTab("Personal");
        setPersonalChatUser(user);
        setPersonalMessages([]);
        setPersonalLoading(true);
        setChatInput("");

        // Clean up any previous pending join listener
        if (dmJoinListenerRef.current) {
            socket.off("connect", dmJoinListenerRef.current);
            dmJoinListenerRef.current = null;
        }

        try {
            // Find or create conversation with this user
            const createRes = await chatService.createChat(user.userId);
            const convData = createRes?.data || createRes;
            const cId = convData?.conversationId || convData?._id || convData?.id;

            if (!cId) {
                console.error("Failed to get conversation ID for DM");
                return;
            }

            setPersonalConvId(cId);

            // Fetch recent messages
            const msgRes = await chatService.getMessages(cId, { limit: 30 });
            const list = msgRes?.data ?? [];
            setPersonalMessages(Array.isArray(list) ? list : []);

            // Join conversation room for real-time updates
            if (socket.connected) {
                socket.emit("joinConversation", String(cId));
            } else {
                const onConnect = () => {
                    socket.emit("joinConversation", String(cId));
                    socket.off("connect", onConnect);
                    dmJoinListenerRef.current = null;
                };
                dmJoinListenerRef.current = onConnect;
                socket.on("connect", onConnect);
            }
        } catch (err) {
            console.error("Failed to open DM:", err);
        } finally {
            setPersonalLoading(false);
        }
    }, []);

    // Listen for new messages in the personal DM
    useEffect(() => {
        if (!personalConvId) return;
        const convIdStr = String(personalConvId);

        const handleNewMsg = (msg) => {
            const msgConvId = String(msg?.conversationId || msg?.chatId || msg?.conversation?._id || "");
            if (msgConvId !== convIdStr) return;
            // Skip own messages (optimistic)
            if (loggedInUserId && String(msg?.senderId) === String(loggedInUserId)) return;
            setPersonalMessages((prev) => [...prev, msg]);
        };

        socket.on("newMessage", handleNewMsg);
        return () => { socket.off("newMessage", handleNewMsg); };
    }, [personalConvId, loggedInUserId]);

    // Flush queued meeting messages on socket reconnect
    useEffect(() => {
        const flushPending = () => {
            const mid = meeting?.meetingId || meetingIdRef.current;
            if (!mid || pendingMeetingMsgsRef.current.length === 0) return;
            socket.emit("meeting-join", { meetingId: mid });
            pendingMeetingMsgsRef.current.forEach((msg) => {
                socket.emit("meeting-chat", msg);
            });
            pendingMeetingMsgsRef.current = [];
        };
        socket.on("connect", flushPending);
        return () => { socket.off("connect", flushPending); };
    }, [meeting?.meetingId]);

    if (!open) return null;

    const remoteEntries = Object.entries(remoteStreams || {});
    const hasVideo = callType === "video";

    // For 1-on-1 calls, build participants from partner info
    const allParticipants = isGroupCall
        ? (groupParticipants || [])
        : (partnerName ? [{ userId: remoteEntries.length > 0 ? remoteEntries[0][0] : "partner", userName: partnerName }] : []);

    const meetingCode = meeting?.meetingCode || "---";
    const meetingDomain = import.meta.env.VITE_MEETING_DOMAIN || "meet.hrvico.com";
    const meetingLink = `${meetingDomain}/${meetingCode}`;

    const handleSendChat = async () => {
        const text = (chatInput || "").trim();
        if (!text) return;

        // Personal DM mode
        if (chatTab === "Personal" && personalChatUser && personalConvId) {
            const tempId = `temp-${Date.now()}`;
            setPersonalMessages((prev) => [
                ...prev,
                {
                    _id: tempId,
                    conversationId: personalConvId,
                    senderId: loggedInUserId,
                    senderName: "You",
                    text,
                    createdAt: new Date().toISOString(),
                    pending: true,
                },
            ]);
            setChatInput("");
            try {
                await chatService.sendMessage({
                    conversationId: personalConvId,
                    text,
                });
                // Mark as sent
                setPersonalMessages((prev) =>
                    prev.map((m) => m._id === tempId ? { ...m, pending: false } : m),
                );
            } catch (err) {
                console.error("Failed to send personal message:", err);
                // Mark as failed
                setPersonalMessages((prev) =>
                    prev.map((m) => m._id === tempId ? { ...m, pending: false, failed: true } : m),
                );
            }
            return;
        }

        // Group chat mode
        const mid = meeting?.meetingId || meetingIdRef.current;
        const meetingConvId = meeting?.conversationId || conversationId || null;
        const tempId = `temp-${Date.now()}`;

        setMeetingMessages((prev) => [
            ...prev,
            {
                _id: tempId,
                meetingId: mid || "pending",
                senderId: "self",
                senderName: "You",
                text,
                createdAt: new Date().toISOString(),
            },
        ]);
        setChatInput("");

        if (mid && socket.connected) {
            socket.emit("meeting-chat", { meetingId: mid, text, conversationId: meetingConvId });
        } else if (mid) {
            // Queue message for when socket reconnects
            pendingMeetingMsgsRef.current.push({ meetingId: mid, text, conversationId: meetingConvId });
        }
    };

    const handleCopyLink = () => {
        navigator.clipboard?.writeText(meetingLink);
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2000);
    };

    const handleInviteUser = async (userId) => {
        if (!userId) return;
        setInvitingUserId(userId);
        setInviteError(null);
        try {
            // Send ring to the invited user via socket
            socket.emit("invite-to-call", {
                userId,
                conversationId: conversationId,
                type: callType || "video",
            });

            // Also try meeting invite if meeting exists
            if (meeting?.meetingId) {
                await meetingService.inviteToMeeting(meeting.meetingId, [userId]).catch(() => { });
            }

            setInvitedUserIds((prev) => new Set(prev).add(userId));
        } catch (err) {
            console.error("Failed to invite:", err);
            setInviteError(userId);
            setTimeout(() => setInviteError((prev) => prev === userId ? null : prev), 3000);
        } finally {
            setInvitingUserId(null);
        }
    };

    const handleEndCall = () => {
        if (meeting?.meetingId) {
            meetingService.endMeeting(meeting.meetingId).catch(() => { });
            socket.emit("meeting-leave", { meetingId: meeting.meetingId });
        }
        onEndCall?.();
    };

    const handleFullscreen = () => {
        try {
            const el = document.documentElement;
            if (document.fullscreenElement || document.webkitFullscreenElement) {
                (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
            } else {
                (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
            }
        } catch {
            // Fullscreen not supported or permission denied — ignore silently
        }
    };

    // Filter out existing participants from search results
    const existingIds = new Set(allParticipants.map((p) => String(p.userId)));
    const filteredAddResults = addResults.filter((u) => !existingIds.has(String(u.userId)));

    /* ═══════════════════════════════════════════════════════════
       AUDIO CALL UI — compact centered card
       ═══════════════════════════════════════════════════════════ */
    if (!hasVideo) {
        return (
            <Box sx={{
                position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "linear-gradient(135deg, #0f0a2e 0%, #1e1b4b 40%, #312e81 100%)",
            }}>
                {/* Hidden audio elements for remote streams */}
                {remoteEntries.map(([peerId, stream]) => (
                    <AudioPlayer key={peerId} stream={stream} />
                ))}
                {/* Minimize button */}
                {onMinimize && (
                    <Tooltip title="Minimize call">
                        <IconButton onClick={onMinimize} sx={{ position: "absolute", top: 16, left: 16, zIndex: 10, color: "rgba(255,255,255,0.7)", "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.1)" } }}>
                            <MinimizeIcon sx={{ fontSize: 24 }} />
                        </IconButton>
                    </Tooltip>
                )}
                {/* Subtle background pattern */}
                <Box sx={{ position: "absolute", inset: 0, opacity: 0.04, backgroundImage: "radial-gradient(circle at 25% 25%, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

                <Box sx={{
                    position: "relative", width: 380, borderRadius: 5, p: 5,
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                    background: "rgba(255,255,255,0.05)", backdropFilter: "blur(20px)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    boxShadow: "0 25px 80px rgba(0,0,0,0.4)",
                }}>
                    {/* Pulsing avatar */}
                    <Box sx={{
                        position: "relative",
                        "&::before": {
                            content: '""', position: "absolute", inset: -10, borderRadius: "50%",
                            border: "2px solid rgba(99,102,241,0.4)",
                            animation: callState === "connected" ? "none" : "audioPulse 1.5s ease-in-out infinite",
                        },
                        "&::after": {
                            content: '""', position: "absolute", inset: -20, borderRadius: "50%",
                            border: "2px solid rgba(99,102,241,0.2)",
                            animation: callState === "connected" ? "none" : "audioPulse 1.5s ease-in-out infinite 0.3s",
                        },
                        "@keyframes audioPulse": {
                            "0%": { transform: "scale(1)", opacity: 1 },
                            "100%": { transform: "scale(1.3)", opacity: 0 },
                        },
                    }}>
                        <Avatar
                            src={partnerPhoto || undefined}
                            sx={{ width: 100, height: 100, fontSize: 40, fontWeight: 700, bgcolor: CALL_COLORS.primary, color: CALL_COLORS.textWhite, border: "3px solid rgba(255,255,255,0.15)" }}
                        >
                            {(partnerName || "U")[0]?.toUpperCase()}
                        </Avatar>
                    </Box>

                    {/* Name & status */}
                    <Box sx={{ textAlign: "center" }}>
                        <Typography sx={{ color: CALL_COLORS.textWhite, fontWeight: 700, fontSize: "1.25rem" }}>
                            {partnerName || "Unknown"}
                        </Typography>
                        {callState === "connected" ? (
                            <CallTimer active={open && callState === "connected"} sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.88rem", mt: 0.5 }} />
                        ) : (
                            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.88rem", mt: 0.5 }}>
                                {callState === "calling" ? "Ringing..." : "Connecting..."}
                            </Typography>
                        )}
                    </Box>

                    {/* Connection quality */}
                    {callState === "connected" && connectionQuality !== "good" && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, backgroundColor: connectionQuality === "fair" ? "rgba(245,158,11,0.2)" : "rgba(239,68,68,0.2)", borderRadius: 99, px: 2, py: 0.5 }}>
                            <SignalCellularAltIcon sx={{ fontSize: 14, color: connectionQuality === "fair" ? "#f59e0b" : "#ef4444" }} />
                            <Typography sx={{ color: connectionQuality === "fair" ? "#f59e0b" : "#ef4444", fontSize: "0.78rem", fontWeight: 600 }}>{connectionQuality === "fair" ? "Fair connection" : "Poor connection"}</Typography>
                        </Box>
                    )}

                    {/* Media error */}
                    {mediaError && (
                        <Box sx={{ backgroundColor: "rgba(239,68,68,0.15)", borderRadius: 2, px: 2.5, py: 1, maxWidth: 320, textAlign: "center" }}>
                            <Typography sx={{ color: "#fca5a5", fontSize: "0.82rem", fontWeight: 500, lineHeight: 1.5 }}>{mediaError}</Typography>
                        </Box>
                    )}

                    {/* Connection status */}
                    {connectionStatus === "reconnecting" && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, backgroundColor: "rgba(245,158,11,0.2)", borderRadius: 99, px: 2, py: 0.5 }}>
                            <CircularProgress size={12} sx={{ color: "#f59e0b" }} />
                            <Typography sx={{ color: "#f59e0b", fontSize: "0.78rem", fontWeight: 600 }}>Reconnecting...</Typography>
                        </Box>
                    )}

                    {/* Controls — Mute + End only (no record for audio calls) */}
                    <Box sx={{ display: "flex", gap: 3, mt: 1 }}>
                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
                            <IconButton onClick={onToggleMute} sx={{
                                width: 56, height: 56,
                                backgroundColor: isMuted ? "#ef4444" : "rgba(255,255,255,0.1)",
                                color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: isMuted ? "#dc2626" : "rgba(255,255,255,0.2)" },
                            }}>
                                {isMuted ? <MicOffIcon /> : <MicIcon />}
                            </IconButton>
                            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>
                                {isMuted ? "Unmute" : "Mute"}
                            </Typography>
                        </Box>

                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
                            <IconButton onClick={handleEndCall} sx={{
                                width: 56, height: 56,
                                backgroundColor: CALL_COLORS.danger, color: CALL_COLORS.textWhite,
                                "&:hover": { backgroundColor: CALL_COLORS.dangerHover },
                            }}>
                                <CallEndIcon />
                            </IconButton>
                            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>End</Typography>
                        </Box>
                    </Box>
                </Box>

            </Box>
        );
    }

    /* ═══════════════════════════════════════════════════════════
       VIDEO CALL UI — fullscreen meeting layout
       ═══════════════════════════════════════════════════════════ */
    return (
        <Box sx={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: "flex", flexDirection: "column", backgroundColor: "#f8f9fb" }}>
            {/* ═══ TOP HEADER ═══ */}
            <Box sx={{ px: 3, py: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(0,0,0,0.08)", backgroundColor: CALL_COLORS.surface }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    {onMinimize && (
                        <Tooltip title="Minimize call">
                            <IconButton onClick={onMinimize} size="small" sx={{ color: CALL_COLORS.textSecondary, "&:hover": { bgcolor: CALL_COLORS.surfaceMuted } }}>
                                <MinimizeIcon sx={{ fontSize: 20 }} />
                            </IconButton>
                        </Tooltip>
                    )}
                    <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: CALL_COLORS.textPrimary }}>
                            {isGroupCall ? "Group Meeting" : `Call with ${partnerName || "User"}`}
                        </Typography>
                        <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.78rem" }}>
                            {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} | {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                        </Typography>
                    </Box>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    {/* Participant avatars */}
                    <Box sx={{ display: "flex" }}>
                        {allParticipants.slice(0, 4).map((p, i) => (
                            <Avatar key={p.userId} sx={{ width: 32, height: 32, fontSize: 12, fontWeight: 700, bgcolor: ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b"][i % 4], border: "2px solid #fff", ml: i > 0 ? -1 : 0, zIndex: 4 - i }}>
                                {(p.userName || "U")[0]?.toUpperCase()}
                            </Avatar>
                        ))}
                        {allParticipants.length > 4 && (
                            <Avatar sx={{ width: 32, height: 32, fontSize: 11, fontWeight: 700, bgcolor: "#e2e8f0", color: CALL_COLORS.textPrimary, border: "2px solid #fff", ml: -1 }}>
                                +{allParticipants.length - 4}
                            </Avatar>
                        )}
                    </Box>
                    {/* Meeting link chip */}
                    <Chip
                        icon={<LinkIcon sx={{ fontSize: 16 }} />}
                        label={meetingCode}
                        size="small"
                        variant="outlined"
                        onClick={handleCopyLink}
                        sx={{ borderRadius: 99, fontSize: "0.75rem", cursor: "pointer" }}
                    />
                    {/* Connection quality indicator */}
                    <Tooltip title={connectionQuality === "good" ? "Connection: Good" : connectionQuality === "fair" ? "Connection: Fair" : "Connection: Poor"}>
                        <SignalCellularAltIcon sx={{ fontSize: 18, color: connectionQuality === "good" ? "#22c55e" : connectionQuality === "fair" ? "#f59e0b" : "#ef4444" }} />
                    </Tooltip>
                    {/* Call partner / host info */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, pl: 1 }}>
                        <Avatar src={partnerPhoto || undefined} sx={{ width: 38, height: 38, bgcolor: CALL_COLORS.primary, fontSize: 14 }}>
                            {(partnerName || "U")[0]?.toUpperCase()}
                        </Avatar>
                        <Box>
                            <Typography sx={{ fontWeight: 600, fontSize: "0.85rem", color: CALL_COLORS.textPrimary }}>{partnerName || "User"}</Typography>
                            <Typography sx={{ fontSize: "0.7rem", color: CALL_COLORS.textSecondary }}>{isGroupCall ? "Host" : "In call"}</Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* ═══ MAIN CONTENT ═══ */}
            <Box sx={{ flex: 1, display: "flex", minHeight: 0 }}>
                {/* ─── Left: Video Area ─── */}
                <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, p: 2 }}>
                    {/* ─── Video Area ─── */}
                    {(() => {
                        // Total participants including self
                        const totalCount = remoteEntries.length + 1;
                        // Use grid layout for 2-6 participants (group calls), spotlight for 1-on-1 or 7+
                        const useGrid = isGroupCall && totalCount >= 2 && totalCount <= 6 && !pinnedUserId;
                        const gridCols = totalCount <= 2 ? 2 : totalCount <= 4 ? 2 : 3;

                        if (useGrid) {
                            // ═══ GRID LAYOUT (group calls 2-6 people) ═══
                            return (
                                <Box sx={{ flex: 1, position: "relative", borderRadius: 3, overflow: "hidden", mb: 2 }}>
                                    {/* Overlays */}
                                    {callState === "connected" && (
                                        <Box sx={{ position: "absolute", top: 16, left: 16, zIndex: 10, display: "flex", alignItems: "center", gap: 1, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 99, px: 1.5, py: 0.5 }}>
                                            <FiberManualRecordIcon sx={{ fontSize: 12, color: isRecording ? "#ef4444" : "#22c55e", animation: isRecording ? "recPulse 1s infinite" : "none", "@keyframes recPulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.3 } } }} />
                                            <CallTimer active={open && callState === "connected"} sx={{ color: CALL_COLORS.textWhite, fontSize: "0.8rem", fontWeight: 600 }} />
                                        </Box>
                                    )}
                                    {/* Grid of tiles */}
                                    <Box sx={{
                                        width: "100%", height: "100%",
                                        display: "grid",
                                        gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                                        gap: 0.5,
                                        backgroundColor: CALL_COLORS.videoBg,
                                        p: 0.5,
                                    }}>
                                        {remoteEntries.map(([peerId, stream]) => {
                                            const pName = allParticipants.find((p) => p.userId === peerId)?.userName || "User";
                                            return (
                                                <Box key={peerId} onClick={() => setPinnedUserId(peerId)} sx={{ cursor: "pointer", borderRadius: 2, overflow: "hidden", border: activeSpeakerId === peerId ? "2px solid #22c55e" : "2px solid transparent", transition: "border 200ms" }}>
                                                    <VideoTile stream={stream} muted={false} label={pName} isGrid />
                                                </Box>
                                            );
                                        })}
                                        {/* Local "You" tile */}
                                        <Box onClick={() => setPinnedUserId("local")} sx={{ cursor: "pointer", borderRadius: 2, overflow: "hidden", border: "2px solid transparent" }}>
                                            <VideoTile stream={hasVideo && !isCameraOff ? localStream : null} muted label="You" isLocal isGrid />
                                        </Box>
                                    </Box>
                                </Box>
                            );
                        }

                        // ═══ SPOTLIGHT LAYOUT (1-on-1, or pinned, or 7+ participants) ═══
                        return (
                            <>
                                <Box sx={{ flex: 1, position: "relative", borderRadius: 3, overflow: "hidden", mb: 2 }}>
                                    {/* Recording indicator + timer — only after connected */}
                                    {callState === "connected" && (
                                        <Box sx={{ position: "absolute", top: 16, left: 16, zIndex: 10, display: "flex", alignItems: "center", gap: 1, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 99, px: 1.5, py: 0.5 }}>
                                            <FiberManualRecordIcon sx={{ fontSize: 12, color: isRecording ? "#ef4444" : "#22c55e", animation: isRecording ? "recPulse 1s infinite" : "none", "@keyframes recPulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.3 } } }} />
                                            <CallTimer active={open && callState === "connected"} sx={{ color: CALL_COLORS.textWhite, fontSize: "0.8rem", fontWeight: 600 }} />
                                        </Box>
                                    )}
                                    {/* Recording in progress banner */}
                                    {isRecording && (
                                        <Box sx={{ position: "absolute", top: 16, right: 60, zIndex: 10, backgroundColor: "rgba(239,68,68,0.9)", borderRadius: 99, px: 2, py: 0.5, display: "flex", alignItems: "center", gap: 1 }}>
                                            <FiberManualRecordIcon sx={{ fontSize: 12, color: CALL_COLORS.textWhite, animation: "recPulse 1s infinite" }} />
                                            <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.78rem", fontWeight: 600 }}>Recording</Typography>
                                        </Box>
                                    )}
                                    {/* Raised hands indicator */}
                                    {Object.keys(raisedHands || {}).length > 0 && (
                                        <Box sx={{ position: "absolute", top: 56, left: 16, zIndex: 10, display: "flex", flexDirection: "column", gap: 0.5 }}>
                                            {Object.entries(raisedHands).map(([uid, name]) => (
                                                <Box key={uid} sx={{ display: "flex", alignItems: "center", gap: 0.75, backgroundColor: "rgba(245,158,11,0.9)", borderRadius: 99, px: 1.5, py: 0.4 }}>
                                                    <Typography sx={{ fontSize: "1rem" }}>✋</Typography>
                                                    <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.75rem", fontWeight: 600 }}>{name}</Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    )}
                                    {/* Media error banner */}
                                    {mediaError && (
                                        <Box sx={{ position: "absolute", bottom: 56, left: "50%", transform: "translateX(-50%)", zIndex: 10, backgroundColor: "rgba(239,68,68,0.9)", borderRadius: 2, px: 2.5, py: 1, maxWidth: "80%", textAlign: "center" }}>
                                            <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.82rem", fontWeight: 600 }}>{mediaError}</Typography>
                                        </Box>
                                    )}
                                    {/* Connection status banner */}
                                    {connectionStatus === "reconnecting" && (
                                        <Box sx={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", zIndex: 10, backgroundColor: "rgba(245,158,11,0.9)", borderRadius: 99, px: 2.5, py: 0.75, display: "flex", alignItems: "center", gap: 1.5 }}>
                                            <CircularProgress size={14} sx={{ color: CALL_COLORS.textWhite }} />
                                            <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.82rem", fontWeight: 600 }}>Reconnecting...</Typography>
                                        </Box>
                                    )}
                                    {connectionStatus === "failed" && (
                                        <Box sx={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", zIndex: 10, backgroundColor: "rgba(239,68,68,0.9)", borderRadius: 99, px: 2.5, py: 0.75, display: "flex", alignItems: "center", gap: 1 }}>
                                            <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.82rem", fontWeight: 600 }}>Connection lost</Typography>
                                        </Box>
                                    )}
                                    {/* Screen share indicator */}
                                    {(isScreenSharing || screenShareUser) && (
                                        <Box sx={{ position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)", zIndex: 10, backgroundColor: "rgba(99,102,241,0.9)", borderRadius: 99, px: 2, py: 0.5, display: "flex", alignItems: "center", gap: 1 }}>
                                            <ScreenShareIcon sx={{ fontSize: 16, color: CALL_COLORS.textWhite }} />
                                            <Typography sx={{ color: CALL_COLORS.textWhite, fontSize: "0.78rem", fontWeight: 600 }}>
                                                {isScreenSharing ? "You are sharing your screen" : `${screenShareUser?.userName} is sharing`}
                                            </Typography>
                                        </Box>
                                    )}
                                    {/* Fullscreen */}
                                    <IconButton onClick={handleFullscreen} sx={{ position: "absolute", top: 12, right: 12, zIndex: 10, backgroundColor: "rgba(0,0,0,0.3)", color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: "rgba(0,0,0,0.5)" } }}>
                                        <FullscreenIcon />
                                    </IconButton>
                                    {/* Main video content — pinned user or auto */}
                                    {(() => {
                                        // Determine who shows in the main tile
                                        const isPinnedLocal = pinnedUserId === "local";
                                        const pinnedRemote = pinnedUserId && pinnedUserId !== "local" ? remoteEntries.find(([id]) => id === pinnedUserId) : null;

                                        if (isPinnedLocal && hasVideo && localStream) {
                                            return <VideoTile stream={localStream} muted label="You (pinned)" isLocal isMain />;
                                        }
                                        if (pinnedRemote) {
                                            const pName = allParticipants.find((p) => p.userId === pinnedRemote[0])?.userName || partnerName || "Speaker";
                                            return <VideoTile stream={pinnedRemote[1]} muted={false} label={pName} isMain />;
                                        }
                                        // Auto: first remote or local fallback
                                        if (remoteEntries.length > 0) {
                                            return <VideoTile stream={remoteEntries[0][1]} muted={false} label={allParticipants.find((p) => p.userId === remoteEntries[0][0])?.userName || partnerName || "Speaker"} isMain />;
                                        }
                                        if (hasVideo && localStream) {
                                            return <VideoTile stream={localStream} muted label="You" isLocal isMain />;
                                        }
                                        return (
                                            <Box sx={{ width: "100%", height: "100%", backgroundColor: CALL_COLORS.videoBg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
                                                <Avatar src={partnerPhoto || undefined} sx={{ width: 120, height: 120, bgcolor: CALL_COLORS.primary, fontSize: 48, fontWeight: 700, border: "4px solid rgba(255,255,255,0.15)" }}>
                                                    {(partnerName || "U")[0]?.toUpperCase()}
                                                </Avatar>
                                                <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.9rem" }}>
                                                    {callState === "calling" ? "Ringing..." : partnerName || "Connecting..."}
                                                </Typography>
                                            </Box>
                                        );
                                    })()}
                                </Box>
                                {/* Participant thumbnails — click to pin, skip whoever is on the main tile */}
                                <Box sx={{ display: "flex", gap: isMobile ? 1 : 1.5, overflowX: "auto", pb: 1, "&::-webkit-scrollbar": { height: 4 }, "&::-webkit-scrollbar-thumb": { background: "rgba(0,0,0,0.1)", borderRadius: 4 } }}>
                                    {(() => {
                                        // Who is currently on the main tile?
                                        const mainId = pinnedUserId === "local" ? "local"
                                            : pinnedUserId && remoteEntries.some(([id]) => id === pinnedUserId) ? pinnedUserId
                                                : remoteEntries.length > 0 ? remoteEntries[0][0]
                                                    : "local";

                                        const thumbnails = [];
                                        // Remote participants (skip the one on main)
                                        allParticipants.forEach((p) => {
                                            if (p.userId === mainId) return;
                                            thumbnails.push(
                                                <Box key={p.userId} onClick={() => setPinnedUserId(p.userId)} sx={{ cursor: "pointer", borderRadius: 2, border: pinnedUserId === p.userId ? "2px solid #6366f1" : activeSpeakerId === p.userId ? "2px solid #22c55e" : "2px solid transparent", boxShadow: activeSpeakerId === p.userId ? "0 0 8px rgba(34,197,94,0.5)" : "none", transition: "all 200ms" }}>
                                                    <ParticipantThumbnail stream={remoteStreams?.[p.userId] || null} label={p.userName || "User"} isMuted={!!remoteMediaStates?.[p.userId]?.isMuted} isCameraOff={remoteMediaStates?.[p.userId]?.isCameraOff ?? !remoteStreams?.[p.userId]} compact={isMobile} />
                                                </Box>
                                            );
                                        });
                                        // Local "You" thumbnail (skip if on main)
                                        if (mainId !== "local") {
                                            thumbnails.push(
                                                <Box key="local" onClick={() => setPinnedUserId("local")} sx={{ cursor: "pointer", borderRadius: 2, border: pinnedUserId === "local" ? "2px solid #6366f1" : "2px solid transparent", transition: "border 150ms" }}>
                                                    <ParticipantThumbnail stream={hasVideo && !isCameraOff ? localStream : null} label="You" isMuted={isMuted} isCameraOff={isCameraOff} compact={isMobile} />
                                                </Box>
                                            );
                                        }
                                        return thumbnails;
                                    })()}
                                </Box>
                            </>
                        );
                    })()}
                </Box>

                {/* ─── Right: Sidebar ─── */}
                {sidebarOpen && !isMobile && (
                    <Box sx={{ width: 380, borderLeft: "1px solid rgba(0,0,0,0.08)", backgroundColor: CALL_COLORS.surface, display: "flex", flexDirection: "column", minHeight: 0 }}>
                        {/* Participants section (collapsible) */}
                        <Box sx={{ borderBottom: "1px solid rgba(0,0,0,0.06)", flexShrink: 0 }}>
                            <Box onClick={() => setParticipantsCollapsed((p) => !p)} sx={{ px: 2, py: 1, display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", "&:hover": { backgroundColor: "rgba(0,0,0,0.02)" } }}>
                                <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: CALL_COLORS.textPrimary }}>Participants ({allParticipants.length + 1})</Typography>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                    <Button size="small" variant={addParticipantMode ? "contained" : "outlined"} startIcon={<PersonAddAltIcon sx={{ fontSize: 14 }} />}
                                        onClick={(e) => { e.stopPropagation(); setAddParticipantMode((p) => !p); setParticipantsCollapsed(false); setAddSearch(""); setAddResults([]); }}
                                        sx={{ borderRadius: 99, textTransform: "none", fontSize: "0.7rem", fontWeight: 600, px: 1.25, py: 0.15, minHeight: 0, ...(addParticipantMode ? { backgroundColor: CALL_COLORS.primary, "&:hover": { backgroundColor: CALL_COLORS.primaryHover } } : { borderColor: "rgba(0,0,0,0.12)", color: CALL_COLORS.textPrimary }) }}
                                    >
                                        Add
                                    </Button>
                                    {participantsCollapsed ? <KeyboardArrowDownIcon sx={{ fontSize: 18, color: CALL_COLORS.textSecondary }} /> : <KeyboardArrowUpIcon sx={{ fontSize: 18, color: CALL_COLORS.textSecondary }} />}
                                </Box>
                            </Box>

                            {!participantsCollapsed && !addParticipantMode && (
                                <Box sx={{ px: 2, pb: 1, maxHeight: 140, overflowY: "auto" }}>
                                    {allParticipants.map((p) => (
                                        <Box key={p.userId} sx={{ display: "flex", alignItems: "center", gap: 1.25, py: 0.5 }}>
                                            <Avatar sx={{ width: 32, height: 32, bgcolor: "#f1f5f9", color: "#64748b", fontSize: 12, fontWeight: 700 }}>{(p.userName || "U")[0]?.toUpperCase()}</Avatar>
                                            <Typography sx={{ flex: 1, fontWeight: 500, fontSize: "0.82rem", color: CALL_COLORS.textPrimary }} noWrap>{p.userName || "User"}</Typography>
                                        </Box>
                                    ))}
                                </Box>
                            )}

                            {!participantsCollapsed && addParticipantMode && (
                                <Box sx={{ px: 2, pb: 1.5, maxHeight: 200, overflowY: "auto" }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, backgroundColor: CALL_COLORS.surfaceMuted, borderRadius: 2, px: 1.5, py: 0.4, mb: 1 }}>
                                        <SearchIcon sx={{ fontSize: 16, color: CALL_COLORS.textSecondary }} />
                                        <InputBase value={addSearch} onChange={(e) => setAddSearch(e.target.value)} placeholder="Search..." sx={{ flex: 1, fontSize: "0.8rem" }} autoFocus />
                                    </Box>
                                    {addSearchLoading ? (
                                        <Box sx={{ display: "flex", justifyContent: "center", py: 1.5 }}><CircularProgress size={18} /></Box>
                                    ) : filteredAddResults.length > 0 ? (
                                        filteredAddResults.slice(0, 6).map((u) => (
                                            <Box key={u.userId} sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.5 }}>
                                                <Avatar sx={{ width: 28, height: 28, bgcolor: "#f1f5f9", color: "#64748b", fontSize: 11 }}>{(u.name || "U")[0]?.toUpperCase()}</Avatar>
                                                <Typography sx={{ flex: 1, fontWeight: 500, fontSize: "0.78rem" }} noWrap>{u.name || "User"}</Typography>
                                                <Button size="small" variant="contained"
                                                    disabled={invitingUserId === u.userId || invitedUserIds.has(u.userId)}
                                                    onClick={() => handleInviteUser(u.userId)}
                                                    sx={{
                                                        borderRadius: 99, textTransform: "none", fontSize: "0.68rem", fontWeight: 600, px: 1, py: 0.1, minHeight: 0,
                                                        backgroundColor: inviteError === u.userId ? "#ef4444" : invitedUserIds.has(u.userId) ? "#22c55e" : "#6366f1",
                                                        "&:hover": { backgroundColor: inviteError === u.userId ? "#dc2626" : invitedUserIds.has(u.userId) ? "#22c55e" : "#4f46e5" },
                                                        "&:disabled": { backgroundColor: invitedUserIds.has(u.userId) ? "#22c55e" : undefined, color: invitedUserIds.has(u.userId) ? "#fff" : undefined },
                                                    }}
                                                >
                                                    {invitingUserId === u.userId ? "..." : inviteError === u.userId ? "Failed" : invitedUserIds.has(u.userId) ? "Invited ✓" : "Invite"}
                                                </Button>
                                            </Box>
                                        ))
                                    ) : (
                                        <Typography sx={{ fontSize: "0.75rem", color: CALL_COLORS.textSecondary, py: 1, textAlign: "center" }}>
                                            {addSearch.trim() ? "No users found" : "Type to search"}
                                        </Typography>
                                    )}
                                </Box>
                            )}
                        </Box>

                        {/* Chats section — takes all remaining space */}
                        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
                            {/* Chat header — single group chat, no tabs */}
                            <Box sx={{ px: 2, py: 1, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(0,0,0,0.06)", flexShrink: 0 }}>
                                <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: CALL_COLORS.textPrimary }}>Chat</Typography>
                            </Box>


                            {/* Messages area */}
                            <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5, "&::-webkit-scrollbar": { width: 4 }, "&::-webkit-scrollbar-thumb": { background: "rgba(0,0,0,0.08)", borderRadius: 4 } }}>
                                {true ? (
                                    /* ── Group chat — all participants ── */
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                                        {meetingMessages.length === 0 ? (
                                            <Box sx={{ textAlign: "center", py: 4 }}>
                                                <ChatBubbleOutlineIcon sx={{ fontSize: 32, color: "#e2e8f0", mb: 1 }} />
                                                <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem" }}>
                                                    {isGroupCall ? "Group chat — messages visible to all" : "Chat with " + (partnerName || "your partner")}
                                                </Typography>
                                                <Typography sx={{ color: "#c0c7d0", fontSize: "0.72rem", mt: 0.5 }}>Send the first message!</Typography>
                                            </Box>
                                        ) : (
                                            meetingMessages.map((msg, i) => {
                                                const isOwn = msg.senderId === "self" || (loggedInUserId && String(msg.senderId) === String(loggedInUserId));
                                                return (
                                                    <Box key={i} sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start", gap: 1 }}>
                                                        {!isOwn && (
                                                            <Avatar sx={{ width: 28, height: 28, bgcolor: "#f1f5f9", color: "#64748b", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                                                                {(msg.senderName || "U")[0]?.toUpperCase()}
                                                            </Avatar>
                                                        )}
                                                        <Box sx={{ maxWidth: "80%" }}>
                                                            {!isOwn && (
                                                                <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: CALL_COLORS.textSecondary, mb: 0.25, px: 0.5 }}>{msg.senderName}</Typography>
                                                            )}
                                                            <Box sx={{
                                                                px: 1.5, py: 0.75,
                                                                borderRadius: isOwn ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
                                                                backgroundColor: isOwn ? "#6366f1" : "#f1f5f9",
                                                                color: isOwn ? "#fff" : "#1e293b",
                                                            }}>
                                                                <Typography sx={{ fontSize: "0.84rem", wordBreak: "break-word", lineHeight: 1.5 }}>{msg.text}</Typography>
                                                            </Box>
                                                            <Typography sx={{ fontSize: "0.6rem", color: "#c0c7d0", mt: 0.25, px: 0.5, textAlign: isOwn ? "right" : "left" }}>
                                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                );
                                            })
                                        )}
                                        <div ref={chatEndRef} />
                                    </Box>
                                ) : personalChatUser ? (
                                    /* ── Personal DM messages ── */
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                                        {personalLoading ? (
                                            <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}><CircularProgress size={22} /></Box>
                                        ) : personalMessages.length === 0 ? (
                                            <Box sx={{ textAlign: "center", py: 4 }}>
                                                <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem" }}>No messages yet with {personalChatUser.userName}</Typography>
                                            </Box>
                                        ) : (
                                            personalMessages.map((msg, i) => {
                                                const sid = String(msg?.senderId || "");
                                                const isOwn = loggedInUserId && sid === String(loggedInUserId);
                                                return (
                                                    <Box key={msg._id || msg.id || i} sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start" }}>
                                                        <Box sx={{ maxWidth: "80%" }}>
                                                            <Box sx={{
                                                                px: 1.5, py: 0.75,
                                                                borderRadius: isOwn ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
                                                                backgroundColor: isOwn ? "#6366f1" : "#f1f5f9",
                                                                color: isOwn ? "#fff" : "#1e293b",
                                                            }}>
                                                                <Typography sx={{ fontSize: "0.84rem", wordBreak: "break-word", lineHeight: 1.5 }}>{msg.text || msg.message || ""}</Typography>
                                                            </Box>
                                                            <Typography sx={{ fontSize: "0.6rem", color: "#c0c7d0", mt: 0.25, px: 0.5, textAlign: isOwn ? "right" : "left" }}>
                                                                {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                );
                                            })
                                        )}
                                        <div ref={chatEndRef} />
                                    </Box>
                                ) : null}
                            </Box>

                            {/* Chat input */}
                            <Box sx={{ px: 2, py: 1, borderTop: "1px solid rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
                                <InputBase
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
                                    placeholder="Type something..."
                                    sx={{ flex: 1, fontSize: "0.84rem", backgroundColor: CALL_COLORS.surfaceMuted, borderRadius: 99, px: 1.5, py: 0.6 }}
                                />
                                <IconButton
                                    onClick={handleSendChat}
                                    disabled={!(chatInput || "").trim()}
                                    sx={{ width: 36, height: 36, borderRadius: "50%", backgroundColor: (chatInput || "").trim() ? "#6366f1" : "#e2e8f0", color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: CALL_COLORS.primaryHover }, "&:disabled": { backgroundColor: CALL_COLORS.surfaceHover, color: CALL_COLORS.textSecondary } }}
                                >
                                    <SendIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>
                )}
                {/* Mobile sidebar as bottom drawer */}
                {isMobile && (
                    <Drawer
                        anchor="bottom"
                        open={sidebarOpen}
                        onClose={() => setSidebarOpen(false)}
                        PaperProps={{ sx: { height: "70vh", borderTopLeftRadius: 16, borderTopRightRadius: 16, display: "flex", flexDirection: "column" } }}
                        ModalProps={{ keepMounted: true }}
                    >
                        <Box sx={{ width: 40, height: 4, borderRadius: 2, backgroundColor: "#cbd5e1", mx: "auto", mt: 1.5, mb: 1 }} />
                        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden" }}>
                            {/* Reuse same tabs */}
                            <Box sx={{ px: 2, py: 1, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(0,0,0,0.06)", flexShrink: 0 }}>
                                <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: CALL_COLORS.textPrimary }}>Chat & Participants</Typography>
                                <Box sx={{ display: "flex", gap: 0.5 }}>
                                    <Chip label={isGroupCall ? "Group" : "Chat"} size="small" onClick={() => { setChatTab("Group"); setPersonalChatUser(null); }}
                                        sx={{ borderRadius: 99, fontWeight: 600, fontSize: "0.7rem", cursor: "pointer", height: 26, ...(chatTab === "Group" ? { backgroundColor: CALL_COLORS.primary, color: CALL_COLORS.textWhite } : { backgroundColor: CALL_COLORS.surfaceMuted, color: CALL_COLORS.textPrimary }) }} />
                                    <Chip label="Personal" size="small" onClick={() => { setChatTab("Personal"); setPersonalChatUser(null); }}
                                        sx={{ borderRadius: 99, fontWeight: 600, fontSize: "0.7rem", cursor: "pointer", height: 26, ...(chatTab === "Personal" ? { backgroundColor: CALL_COLORS.primary, color: CALL_COLORS.textWhite } : { backgroundColor: CALL_COLORS.surfaceMuted, color: CALL_COLORS.textPrimary }) }} />
                                </Box>
                            </Box>
                            {/* Messages scroll area */}
                            <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5 }}>
                                {chatTab === "Group" ? (
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                                        {meetingMessages.length === 0 ? (
                                            <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem", textAlign: "center", py: 3 }}>No messages yet</Typography>
                                        ) : meetingMessages.map((msg, i) => {
                                            const isOwn = msg.senderId === "self" || (loggedInUserId && String(msg.senderId) === String(loggedInUserId));
                                            return (
                                                <Box key={i} sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start" }}>
                                                    <Box sx={{ maxWidth: "80%", px: 1.5, py: 0.75, borderRadius: isOwn ? "12px 12px 4px 12px" : "12px 12px 12px 4px", backgroundColor: isOwn ? "#6366f1" : "#f1f5f9", color: isOwn ? "#fff" : "#1e293b" }}>
                                                        {!isOwn && <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: CALL_COLORS.textSecondary, mb: 0.25 }}>{msg.senderName}</Typography>}
                                                        <Typography sx={{ fontSize: "0.84rem", wordBreak: "break-word" }}>{msg.text}</Typography>
                                                    </Box>
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                ) : (
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                                        {allParticipants.length === 0 ? (
                                            <Typography sx={{ color: CALL_COLORS.textSecondary, fontSize: "0.82rem", textAlign: "center", py: 3 }}>No other participants</Typography>
                                        ) : allParticipants.map((p) => (
                                            <Box key={p.userId} onClick={() => openPersonalDM(p)} sx={{ display: "flex", gap: 1.5, py: 1, px: 1.25, borderRadius: 2, cursor: "pointer", "&:hover": { backgroundColor: "rgba(99,102,241,0.04)" } }}>
                                                <Avatar sx={{ width: 38, height: 38, bgcolor: "#eef2ff", color: CALL_COLORS.primary, fontSize: 13, fontWeight: 700 }}>{(p.userName || "U")[0]?.toUpperCase()}</Avatar>
                                                <Box><Typography sx={{ fontWeight: 600, fontSize: "0.85rem" }}>{p.userName}</Typography><Typography sx={{ fontSize: "0.72rem", color: CALL_COLORS.primary }}>Tap to chat</Typography></Box>
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </Box>
                            {/* Chat input */}
                            {(chatTab === "Group" || (chatTab === "Personal" && personalChatUser)) && (
                                <Box sx={{ px: 2, py: 1, borderTop: "1px solid rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
                                    <InputBase value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                                        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
                                        placeholder="Type something..." sx={{ flex: 1, fontSize: "0.84rem", backgroundColor: CALL_COLORS.surfaceMuted, borderRadius: 99, px: 1.5, py: 0.6 }} />
                                    <IconButton onClick={handleSendChat} disabled={!(chatInput || "").trim()}
                                        sx={{ width: 36, height: 36, borderRadius: "50%", backgroundColor: (chatInput || "").trim() ? "#6366f1" : "#e2e8f0", color: CALL_COLORS.textWhite, "&:disabled": { backgroundColor: CALL_COLORS.surfaceHover, color: CALL_COLORS.textSecondary } }}>
                                        <SendIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Box>
                            )}
                        </Box>
                    </Drawer>
                )}
            </Box>

            {/* ═══ BOTTOM TOOLBAR ═══ */}
            <Box sx={{ py: isMobile ? 1.5 : 2, px: isMobile ? 1.5 : 3, display: "flex", alignItems: "center", justifyContent: "center", gap: isMobile ? 1.25 : 2, borderTop: "1px solid rgba(0,0,0,0.08)", backgroundColor: CALL_COLORS.surface }}>
                {/* Mute — always visible */}
                <Tooltip title={isMuted ? "Unmute" : "Mute"}>
                    <IconButton onClick={onToggleMute} sx={{ width: isMobile ? 42 : 48, height: isMobile ? 42 : 48, backgroundColor: isMuted ? "#ef4444" : "#6366f1", color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: isMuted ? "#dc2626" : "#4f46e5" } }}>
                        {isMuted ? <MicOffIcon sx={{ fontSize: isMobile ? 20 : 24 }} /> : <MicIcon sx={{ fontSize: isMobile ? 20 : 24 }} />}
                    </IconButton>
                </Tooltip>

                {/* Camera — always visible for video calls */}
                {hasVideo && (
                    <Tooltip title={isCameraOff ? "Turn on camera" : "Turn off camera"}>
                        <IconButton onClick={onToggleCamera} sx={{ width: isMobile ? 42 : 48, height: isMobile ? 42 : 48, backgroundColor: isCameraOff ? "#ef4444" : "#6366f1", color: CALL_COLORS.textWhite, "&:hover": { backgroundColor: isCameraOff ? "#dc2626" : "#4f46e5" } }}>
                            {isCameraOff ? <VideocamOffIcon sx={{ fontSize: isMobile ? 20 : 24 }} /> : <VideocamIcon sx={{ fontSize: isMobile ? 20 : 24 }} />}
                        </IconButton>
                    </Tooltip>
                )}

                {/* Screen Share — desktop only (moved to More menu on mobile) */}
                {!isMobile && (
                    <Tooltip title={isScreenSharing ? "Stop sharing" : "Share screen"}>
                        <IconButton onClick={onToggleScreenShare} sx={{ width: 48, height: 48, backgroundColor: isScreenSharing ? "#6366f1" : "#f1f5f9", color: isScreenSharing ? "#fff" : "#475569", "&:hover": { backgroundColor: isScreenSharing ? "#4f46e5" : "#e2e8f0" } }}>
                            {isScreenSharing ? <StopScreenShareIcon /> : <ScreenShareIcon />}
                        </IconButton>
                    </Tooltip>
                )}

                {/* Chat — always visible */}
                <Tooltip title="Chat">
                    <IconButton onClick={() => setSidebarOpen((p) => !p)} sx={{ width: isMobile ? 42 : 48, height: isMobile ? 42 : 48, backgroundColor: sidebarOpen ? "#6366f1" : "#f1f5f9", color: sidebarOpen ? "#fff" : "#475569", "&:hover": { backgroundColor: sidebarOpen ? "#4f46e5" : "#e2e8f0" } }}>
                        <ChatBubbleOutlineIcon sx={{ fontSize: isMobile ? 20 : 24 }} />
                    </IconButton>
                </Tooltip>

                <Button onClick={handleEndCall} variant="contained" startIcon={<CallEndIcon />} sx={{ ml: 2, borderRadius: 99, backgroundColor: CALL_COLORS.danger, textTransform: "none", fontWeight: 700, fontSize: "0.9rem", px: 3, py: 1, "&:hover": { backgroundColor: CALL_COLORS.dangerHover } }}>
                    End Call
                </Button>
            </Box>

        </Box>
    );
}

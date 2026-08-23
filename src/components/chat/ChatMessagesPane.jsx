




// import {
//   Alert,
//   Avatar,
//   Box,
//   Button,
//   CircularProgress,
//   Divider,
//   IconButton,
//   Menu,
//   MenuItem,
//   ListItemIcon,
//   ListItemText,
//   Paper,
//   Popper,
//   Skeleton,
//   TextField,
//   Tooltip,
//   Typography,
// } from "@mui/material";
// import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
// import ExitToAppIcon from "@mui/icons-material/ExitToApp";
// import ArrowBackIcon from "@mui/icons-material/ArrowBack";
// import CloseIcon from "@mui/icons-material/Close";
// import SearchIcon from "@mui/icons-material/Search";
// import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
// import PushPinIcon from "@mui/icons-material/PushPin";
// import PersonAddIcon from "@mui/icons-material/PersonAdd";
// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// import CallIcon from "@mui/icons-material/Call";
// import VideocamIcon from "@mui/icons-material/Videocam";
// import MoreVertIcon from "@mui/icons-material/MoreVert";
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import MessageBubble from "./MessageBubble";
// import MessageComposer from "./MessageComposer";
// import ConfirmActionDialog from "./ConfirmActionDialog";
// import ForwardMessageDialog from "./ForwardMessageDialog";
// import { getConversationPhoto, getConversationTitle } from "./chatUtils";
// import { chatService } from "../../api";

// const formatDateLabel = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   if (Number.isNaN(d.getTime())) return "";
//   const today = new Date();
//   const yesterday = new Date(today);
//   yesterday.setDate(yesterday.getDate() - 1);
//   if (d.toDateString() === today.toDateString()) return "Today";
//   if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
//   return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
// };

// export default function ChatMessagesPane({
//   conversation,
//   messages,
//   loading,
//   error,
//   loggedInUserId,
//   isMobile,
//   onBack,
//   onCloseConversation,
//   onSendMessage,
//   onEditMessage,
//   onDeleteMessage,
//   onRetryMessage,
//   typingUser,
//   onTyping,
//   reactions,
//   onToggleReaction,
//   initialUnreadCount,
//   hasMoreMessages,
//   loadingOlder,
//   onLoadOlder,
//   onAudioCall,
//   onVideoCall,
//   onCloseChat,
//   connectionStatus,
//   onRefetchMessages,
//   onRemoveConversation,
//   onUpdateConversation,
// }) {
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [deleteLoading, setDeleteLoading] = useState(false);
//   const [forwardTarget, setForwardTarget] = useState(null);
//   const [replyTarget, setReplyTarget] = useState(null);
//   const [menuAnchor, setMenuAnchor] = useState(null);
//   const [clearChatLoading, setClearChatLoading] = useState(false);
//   const [leavingGroup, setLeavingGroup] = useState(false);

//   const convId = conversation?._id || conversation?.id;

//   const handleClearChat = async () => {
//     if (!convId) return;
//     setClearChatLoading(true);
//     try {
//       await chatService.clearChat(convId);
//       setMenuAnchor(null);
//       // Refetch messages — cleared messages won't load (filtered by deletedFor on backend)
//       onRefetchMessages?.();
//       // Update sidebar preview to show "Start chatting..."
//       onUpdateConversation?.(convId, { lastMessage: null });
//     } catch (err) {
//       console.error("Clear chat failed:", err);
//     } finally {
//       setClearChatLoading(false);
//     }
//   };

//   const handleLeaveGroup = async () => {
//     if (!convId) return;
//     setLeavingGroup(true);
//     try {
//       await chatService.leaveGroup(convId);
//       setMenuAnchor(null);
//       // Leave socket room so we stop receiving messages
//       const { default: socket } = await import("../../socket");
//       socket.emit("leaveConversation", convId);
//       // Remove conversation from sidebar and close it
//       onRemoveConversation?.(convId);
//     } catch (err) {
//       console.error("Leave group failed:", err);
//     } finally {
//       setLeavingGroup(false);
//     }
//   };
//   const [searchOpen, setSearchOpen] = useState(false);
//   const [searchText, setSearchText] = useState("");
//   const [pinnedMessageId, setPinnedMessageId] = useState(null);
//   const [showScrollBtn, setShowScrollBtn] = useState(false);
//   const [highlightedMsgId, setHighlightedMsgId] = useState(null);
//   const [unreadDividerIndex, setUnreadDividerIndex] = useState(-1);
//   const newMsgDividerRef = useRef(null);
//   const didInitialScrollRef = useRef(false);
//   const [membersOpen, setMembersOpen] = useState(false);
//   const [membersLoading, setMembersLoading] = useState(false);
//   const [membersError, setMembersError] = useState("");
//   const [members, setMembers] = useState([]);
//   const [addMemberMode, setAddMemberMode] = useState(false);
//   const [addSearch, setAddSearch] = useState("");
//   const [addResults, setAddResults] = useState([]);
//   const [addSearchLoading, setAddSearchLoading] = useState(false);
//   const [addSelectedIds, setAddSelectedIds] = useState([]);
//   const [addSubmitting, setAddSubmitting] = useState(false);
//   const [addError, setAddError] = useState("");

//   const scrollerRef = useRef(null);
//   const bottomRef = useRef(null);
//   const lastAutoScrollRef = useRef(0);
//   const membersAnchorRef = useRef(null);
//   const addSearchTimerRef = useRef(null);

//   const title = useMemo(
//     () => getConversationTitle(conversation, loggedInUserId),
//     [conversation, loggedInUserId],
//   );
//   const photo = useMemo(
//     () => getConversationPhoto(conversation, loggedInUserId),
//     [conversation, loggedInUserId],
//   );

//   const safeMessages = Array.isArray(messages) ? messages : [];

//   const MAX_RENDER_MESSAGES = 100;
//   const [renderAll, setRenderAll] = useState(false);

//   const filteredMessages = useMemo(() => {
//     let msgs = safeMessages;
//     if (searchText.trim()) {
//       const q = searchText.trim().toLowerCase();
//       msgs = msgs.filter((m) => String(m?.text || "").toLowerCase().includes(q));
//     }
//     // Limit rendered messages for performance — show all during search or when user scrolled up
//     if (!renderAll && !searchText.trim() && msgs.length > MAX_RENDER_MESSAGES) {
//       return msgs.slice(msgs.length - MAX_RENDER_MESSAGES);
//     }
//     return msgs;
//   }, [safeMessages, searchText, renderAll]);

//   const pinnedMessage = useMemo(() => {
//     if (!pinnedMessageId) return null;
//     return safeMessages.find((m) => (m?._id || m?.id) === pinnedMessageId) || null;
//   }, [pinnedMessageId, safeMessages]);

//   const handleScroll = useCallback(() => {
//     const el = scrollerRef.current;
//     if (!el) return;
//     const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
//     setShowScrollBtn(dist > 300);

//     // Render all messages when user scrolls near top (unlocks older rendered messages)
//     if (el.scrollTop < 200 && !renderAll && safeMessages.length > MAX_RENDER_MESSAGES) {
//       setRenderAll(true);
//     }

//     // Load older messages when scrolled near top
//     if (el.scrollTop < 80 && hasMoreMessages && !loadingOlder && onLoadOlder) {
//       const prevScrollHeight = el.scrollHeight;
//       const prevScrollTop = el.scrollTop;
//       onLoadOlder()
//         .then(() => {
//           // Double rAF ensures DOM is fully painted before adjusting scroll
//           requestAnimationFrame(() => {
//             requestAnimationFrame(() => {
//               if (!scrollerRef.current) return;
//               const newScrollHeight = scrollerRef.current.scrollHeight;
//               const diff = newScrollHeight - prevScrollHeight;
//               if (diff > 0) {
//                 scrollerRef.current.scrollTop = prevScrollTop + diff;
//               }
//             });
//           });
//         })
//         .catch(() => { });
//     }
//   }, [hasMoreMessages, loadingOlder, onLoadOlder]);

//   const scrollToBottom = (behavior = "smooth") => {
//     if (!bottomRef.current) return;
//     bottomRef.current.scrollIntoView({ behavior, block: "end" });
//     lastAutoScrollRef.current = Date.now();
//   };

//   const scrollToMessage = useCallback((msgId) => {
//     if (!msgId) return;
//     const el = document.getElementById(`msg-${msgId}`);
//     if (el) {
//       el.scrollIntoView({ behavior: "smooth", block: "center" });
//       setHighlightedMsgId(msgId);
//       setTimeout(() => setHighlightedMsgId(null), 2000);
//     }
//   }, []);

//   const conversationId = conversation?.id ?? conversation?._id ?? "";
//   const hasConversation = !!conversationId;
//   const isGroup = !!conversation?.isGroup;
//   const memberCount = useMemo(() => {
//     if (!isGroup) return 0;
//     if (Array.isArray(members) && members.length) return members.length;
//     return Array.isArray(conversation?.members) ? conversation.members.length : 0;
//   }, [conversation?.members, isGroup, members]);

//   const resetAddMemberState = useCallback(() => {
//     setAddMemberMode(false);
//     setAddSearch("");
//     setAddResults([]);
//     setAddSelectedIds([]);
//     setAddSubmitting(false);
//     setAddError("");
//     clearTimeout(addSearchTimerRef.current);
//   }, []);

//   useEffect(() => {
//     setMembersOpen(false);
//     setMembersError("");
//     setMembers([]);
//     setMembersLoading(false);
//     resetAddMemberState();
//     setSearchOpen(false);
//     setSearchText("");
//     setPinnedMessageId(null);
//     setShowScrollBtn(false);
//     setRenderAll(false);
//     didInitialScrollRef.current = false;
//     // Set "New Messages" divider position based on unread count
//     // Will be validated against actual messages in the render
//     const count = Number(initialUnreadCount) || 0;
//     setUnreadDividerIndex(count > 0 ? count : -1);
//   }, [conversationId, resetAddMemberState, initialUnreadCount]);

//   useEffect(() => {
//     if (!membersOpen) return;
//     if (!isGroup) return;
//     if (!conversationId) return;

//     let cancelled = false;
//     (async () => {
//       setMembersLoading(true);
//       setMembersError("");
//       try {
//         const res = await chatService.getGroupMembers(conversationId);
//         const list = res?.data ?? [];
//         if (cancelled) return;
//         setMembers(Array.isArray(list) ? list : []);
//       } catch (err) {
//         if (cancelled) return;
//         setMembers([]);
//         setMembersError(err?.message || "Failed to load members");
//       } finally {
//         if (!cancelled) setMembersLoading(false);
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//   }, [conversationId, isGroup, membersOpen]);

//   // Debounced search for add-member mode
//   useEffect(() => {
//     if (!addMemberMode) return;
//     clearTimeout(addSearchTimerRef.current);
//     const q = (addSearch || "").trim();
//     addSearchTimerRef.current = setTimeout(async () => {
//       setAddSearchLoading(true);
//       try {
//         const res = await chatService.searchCompanyUsers(q);
//         const list = res?.data ?? [];
//         setAddResults(Array.isArray(list) ? list : []);
//       } catch {
//         setAddResults([]);
//       } finally {
//         setAddSearchLoading(false);
//       }
//     }, 300);
//     return () => clearTimeout(addSearchTimerRef.current);
//   }, [addSearch, addMemberMode]);

//   // Existing member IDs for filtering
//   const existingMemberIds = useMemo(() => {
//     return new Set(members.map((m) => String(m?.userId)));
//   }, [members]);

//   const toggleAddSelect = useCallback((userId) => {
//     setAddSelectedIds((prev) => {
//       const sid = String(userId);
//       return prev.includes(sid) ? prev.filter((id) => id !== sid) : [...prev, sid];
//     });
//   }, []);

//   const handleAddMembers = useCallback(async () => {
//     if (!addSelectedIds.length || !conversationId) return;
//     setAddSubmitting(true);
//     setAddError("");
//     try {
//       await chatService.addMembers(conversationId, addSelectedIds);
//       // Refresh members list
//       const res = await chatService.getGroupMembers(conversationId);
//       const list = res?.data ?? [];
//       setMembers(Array.isArray(list) ? list : []);
//       resetAddMemberState();
//     } catch (err) {
//       setAddError(err?.message || "Failed to add members");
//     } finally {
//       setAddSubmitting(false);
//     }
//   }, [addSelectedIds, conversationId, resetAddMemberState]);

//   // Initial scroll: to "New Messages" divider or bottom
//   useEffect(() => {
//     if (!hasConversation || !safeMessages.length) return;

//     // If we haven't scrolled yet, or if unreadDividerIndex just became positive
//     // (e.g., seenBy-based count arrived after messages loaded)
//     if (didInitialScrollRef.current && unreadDividerIndex <= 0) return;

//     didInitialScrollRef.current = true;

//     // Double rAF to ensure DOM is fully painted before scrolling
//     requestAnimationFrame(() => {
//       requestAnimationFrame(() => {
//         if (unreadDividerIndex > 0 && newMsgDividerRef.current) {
//           newMsgDividerRef.current.scrollIntoView({ behavior: "auto", block: "start" });
//           lastAutoScrollRef.current = Date.now();
//         } else {
//           scrollToBottom("auto");
//         }
//       });
//     });
//   }, [hasConversation, safeMessages.length, unreadDividerIndex]);

//   // Auto-scroll on new messages only if user is near bottom
//   const prevMsgCountRef = useRef(safeMessages.length);
//   useEffect(() => {
//     if (!didInitialScrollRef.current) return;
//     const el = scrollerRef.current;
//     if (!el) return;
//     const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
//     const isNearBottom = distanceFromBottom < 300;
//     const recentlyAutoScrolled = Date.now() - lastAutoScrollRef.current < 800;

//     // If new messages arrived and user is scrolled up, increment unread divider
//     const newCount = safeMessages.length;
//     const diff = newCount - prevMsgCountRef.current;
//     if (diff > 0 && !isNearBottom && !recentlyAutoScrolled && unreadDividerIndex >= 0) {
//       setUnreadDividerIndex((prev) => (prev > 0 ? prev + diff : diff));
//     }
//     prevMsgCountRef.current = newCount;

//     if (isNearBottom || recentlyAutoScrolled) {
//       scrollToBottom("smooth");
//       // User is at bottom — clear the divider
//       if (unreadDividerIndex > 0) setUnreadDividerIndex(-1);
//     }
//   }, [safeMessages.length]);

//   const handleEdit = async (msg, nextText, done) => {
//     const ok = await onEditMessage?.(msg, nextText);
//     if (ok !== false) {
//       done?.();
//     }
//   };

//   const handleConfirmDelete = async () => {
//     if (!deleteTarget) return;
//     setDeleteLoading(true);
//     try {
//       await onDeleteMessage?.(deleteTarget);
//       setDeleteTarget(null);
//     } finally {
//       setDeleteLoading(false);
//     }
//   };

//   return (
//     <Box
//       sx={{
//         flex: 1,
//         minWidth: 0,
//         display: "flex",
//         flexDirection: "column",
//         minHeight: 0,
//         position: "relative",
//         backgroundColor: "#ffffff",
//       }}
//     >
//       <Box
//         sx={{
//           px: 2.5,
//           py: 1.25,
//           display: "flex",
//           alignItems: "center",
//           gap: 1.5,
//           backgroundColor: "#fafbfc",
//           borderBottom: "1px solid rgba(0,0,0,0.06)",
//         }}
//       >
//         {isMobile && (
//           <IconButton onClick={onBack} sx={{ color: "#64748b" }}>
//             <ArrowBackIcon />
//           </IconButton>
//         )}
//         {hasConversation && (
//           <Box sx={{ position: "relative", flexShrink: 0 }}>
//             <Avatar
//               src={photo ? String(photo) : undefined}
//               sx={{
//                 width: 46,
//                 height: 46,
//                 bgcolor: "#f1f5f9",
//                 color: "#64748b",
//                 fontSize: 16,
//                 fontWeight: 700,
//               }}
//             >
//               {title?.[0]?.toUpperCase?.() || "C"}
//             </Avatar>
//             <Box
//               sx={{
//                 position: "absolute",
//                 bottom: 1,
//                 left: 1,
//                 width: 12,
//                 height: 12,
//                 borderRadius: "50%",
//                 backgroundColor: "#22c55e",
//                 border: "2.5px solid #fafbfc",
//               }}
//             />
//           </Box>
//         )}
//         <Box sx={{ minWidth: 0, flex: 1 }}>
//           <Box
//             sx={{
//               display: "flex",
//               alignItems: "center",
//               gap: 1,
//               minWidth: 0,
//             }}
//           >
//             <Typography
//               variant="subtitle2"
//               noWrap
//               sx={{ minWidth: 0, fontWeight: 600, color: "#1e293b", fontSize: "0.9rem" }}
//             >
//               {hasConversation ? title || "Chat" : "Messages"}
//             </Typography>

//             {hasConversation && isGroup && (
//               <>
//                 <Box sx={{ display: "flex", alignItems: "center" }}>
//                   <Box
//                     component="button"
//                     type="button"
//                     ref={membersAnchorRef}
//                     onClick={() => setMembersOpen((p) => !p)}
//                     style={{
//                       all: "unset",
//                       cursor: "pointer",
//                     }}
//                   >
//                     <Typography
//                       variant="caption"
//                       color="var(--color-text-secondary)"
//                       fontWeight={800}
//                       noWrap
//                       sx={{
//                         px: 1,
//                         py: 0.35,
//                         borderRadius: 999,
//                         border: "1px solid var(--color-border)",
//                         backgroundColor: "var(--color-surface)",
//                         "&:hover": {
//                           backgroundColor: "var(--color-violet-alpha-8)",
//                         },
//                       }}
//                     >
//                       {memberCount || 0} members
//                     </Typography>
//                   </Box>

//                   {membersOpen && (
//                     <Box
//                       onClick={() => { setMembersOpen(false); resetAddMemberState(); }}
//                       sx={{
//                         position: "fixed",
//                         top: 0,
//                         left: 0,
//                         right: 0,
//                         bottom: 0,
//                         zIndex: 1699,
//                       }}
//                     />
//                   )}

//                   <Popper
//                     open={membersOpen}
//                     anchorEl={membersAnchorRef.current}
//                     placement="bottom-start"
//                     disablePortal
//                     style={{ zIndex: 1700 }}
//                   >
//                     <Paper
//                       elevation={0}
//                       sx={{
//                         mt: 1,
//                         width: 260,
//                         maxHeight: 360,
//                         borderRadius: 2,
//                         border: "1px solid var(--color-border)",
//                         overflow: "hidden",
//                         boxShadow: "0 18px 36px var(--color-black-alpha-12)",
//                         backgroundColor: "var(--color-surface)",
//                         display: "flex",
//                         flexDirection: "column",
//                       }}
//                     >
//                       {/* Header */}
//                       <Box
//                         sx={{
//                           px: 1.25,
//                           py: 0.75,
//                           borderBottom: "1px solid var(--color-border)",
//                           display: "flex",
//                           alignItems: "center",
//                           justifyContent: "space-between",
//                           gap: 1,
//                         }}
//                       >
//                         <Typography variant="caption" fontWeight={900} noWrap>
//                           {addMemberMode ? "Add Members" : "Members"}
//                         </Typography>
//                         <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
//                           {membersLoading && <CircularProgress size={14} />}
//                           {!addMemberMode ? (
//                             <Tooltip title="Add members">
//                               <IconButton
//                                 size="small"
//                                 onClick={() => setAddMemberMode(true)}
//                                 sx={{ p: 0.25 }}
//                               >
//                                 <PersonAddIcon sx={{ fontSize: 16 }} />
//                               </IconButton>
//                             </Tooltip>
//                           ) : (
//                             <Tooltip title="Back to members">
//                               <IconButton
//                                 size="small"
//                                 onClick={resetAddMemberState}
//                                 sx={{ p: 0.25 }}
//                               >
//                                 <ArrowBackIcon sx={{ fontSize: 16 }} />
//                               </IconButton>
//                             </Tooltip>
//                           )}
//                         </Box>
//                       </Box>

//                       {/* Members list (default view) */}
//                       {!addMemberMode && (
//                         <Box
//                           sx={{
//                             flex: 1,
//                             overflowY: "auto",
//                             px: 1.25,
//                             py: 0.75,
//                           }}
//                         >
//                           {membersError ? (
//                             <Typography variant="caption" color="error">
//                               {membersError}
//                             </Typography>
//                           ) : membersLoading ? (
//                             <Typography
//                               variant="caption"
//                               color="var(--color-text-secondary)"
//                             >
//                               Loading...
//                             </Typography>
//                           ) : members.length ? (
//                             members.map((m) => (
//                               <Box
//                                 key={m?.userId || m?.email || m?.name}
//                                 sx={{
//                                   py: 0.6,
//                                   borderBottom: "1px solid var(--color-border)",
//                                 }}
//                               >
//                                 <Typography
//                                   variant="body2"
//                                   fontWeight={600}
//                                   noWrap
//                                 >
//                                   {m?.name || "\u2014"}
//                                 </Typography>
//                                 <Typography
//                                   variant="body2"
//                                   color="var(--color-text-secondary)"
//                                   noWrap
//                                 >
//                                   {m?.email || ""}
//                                 </Typography>
//                               </Box>
//                             ))
//                           ) : (
//                             <Typography
//                               variant="caption"
//                               color="var(--color-text-secondary)"
//                             >
//                               No members
//                             </Typography>
//                           )}
//                         </Box>
//                       )}

//                       {/* Add members view */}
//                       {addMemberMode && (
//                         <Box sx={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
//                           <Box sx={{ px: 1.25, pt: 1, pb: 0.5 }}>
//                             <TextField
//                               value={addSearch}
//                               onChange={(e) => setAddSearch(e.target.value)}
//                               placeholder="Search users..."
//                               size="small"
//                               fullWidth
//                               autoFocus
//                             />
//                           </Box>

//                           {addError && (
//                             <Typography variant="caption" color="error" sx={{ px: 1.25 }}>
//                               {addError}
//                             </Typography>
//                           )}

//                           <Box sx={{ flex: 1, overflowY: "auto", px: 1.25, py: 0.5 }}>
//                             {addSearchLoading ? (
//                               <Box sx={{ textAlign: "center", py: 1.5 }}>
//                                 <CircularProgress size={16} />
//                               </Box>
//                             ) : addResults.length ? (
//                               addResults
//                                 .filter((u) => !existingMemberIds.has(String(u.userId)))
//                                 .map((u) => {
//                                   const isSelected = addSelectedIds.includes(String(u.userId));
//                                   return (
//                                     <Box
//                                       key={u.userId}
//                                       onClick={() => toggleAddSelect(u.userId)}
//                                       sx={{
//                                         py: 0.6,
//                                         px: 0.5,
//                                         borderBottom: "1px solid var(--color-border)",
//                                         cursor: "pointer",
//                                         display: "flex",
//                                         alignItems: "center",
//                                         gap: 1,
//                                         borderRadius: 1,
//                                         "&:hover": { backgroundColor: "var(--color-violet-alpha-8)" },
//                                       }}
//                                     >
//                                       {isSelected ? (
//                                         <CheckCircleIcon sx={{ fontSize: 18, color: "var(--color-primary)" }} />
//                                       ) : (
//                                         <Avatar sx={{ width: 22, height: 22, fontSize: 11 }}>
//                                           {(u?.name || "U")?.[0]?.toUpperCase()}
//                                         </Avatar>
//                                       )}
//                                       <Box sx={{ minWidth: 0, flex: 1 }}>
//                                         <Typography variant="body2" fontWeight={600} noWrap>
//                                           {u.name}
//                                         </Typography>
//                                         <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
//                                           {u.email}
//                                         </Typography>
//                                       </Box>
//                                     </Box>
//                                   );
//                                 })
//                             ) : (
//                               <Typography variant="caption" color="var(--color-text-secondary)" sx={{ py: 1 }}>
//                                 {addSearch.trim() ? "No users found" : "Type to search"}
//                               </Typography>
//                             )}
//                           </Box>

//                           {addSelectedIds.length > 0 && (
//                             <Box sx={{ px: 1.25, py: 1, borderTop: "1px solid var(--color-border)" }}>
//                               <Button
//                                 variant="contained"
//                                 size="small"
//                                 fullWidth
//                                 disabled={addSubmitting}
//                                 onClick={handleAddMembers}
//                                 sx={{ borderRadius: 2, textTransform: "none" }}
//                               >
//                                 {addSubmitting
//                                   ? "Adding..."
//                                   : `Add ${addSelectedIds.length} member${addSelectedIds.length > 1 ? "s" : ""}`}
//                               </Button>
//                             </Box>
//                           )}
//                         </Box>
//                       )}
//                     </Paper>
//                   </Popper>
//                 </Box>
//               </>
//             )}
//           </Box>

//           <Typography
//             variant="caption"
//             color="var(--color-text-secondary)"
//             noWrap
//           >
//             {hasConversation
//               ? "Direct Messages, Audio Calls, and Video Calls"
//               : "Pick a conversation to begin"}
//           </Typography>
//         </Box>

//         {hasConversation && (
//           <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
//             {onAudioCall && (
//               <Tooltip title="Audio call">
//                 <IconButton
//                   onClick={onAudioCall}
//                   sx={{
//                     width: 40,
//                     height: 40,
//                     border: "1.5px solid rgba(0,0,0,0.1)",
//                     borderRadius: "50%",
//                     color: "#64748b",
//                     "&:hover": { color: "#22c55e", borderColor: "#22c55e", backgroundColor: "rgba(34,197,94,0.04)" },
//                   }}
//                 >
//                   <CallIcon sx={{ fontSize: 20 }} />
//                 </IconButton>
//               </Tooltip>
//             )}
//             {onVideoCall && (
//               <Tooltip title="Video call">
//                 <IconButton
//                   onClick={onVideoCall}
//                   sx={{
//                     width: 40,
//                     height: 40,
//                     border: "1.5px solid rgba(0,0,0,0.1)",
//                     borderRadius: "50%",
//                     color: "#64748b",
//                     "&:hover": { color: "#6366f1", borderColor: "#6366f1", backgroundColor: "rgba(99,102,241,0.04)" },
//                   }}
//                 >
//                   <VideocamIcon sx={{ fontSize: 20 }} />
//                 </IconButton>
//               </Tooltip>
//             )}
//             <Tooltip title="More options">
//               <IconButton
//                 size="small"
//                 onClick={(e) => setMenuAnchor(e.currentTarget)}
//                 sx={{ color: "#94a3b8", "&:hover": { color: "#475569" } }}
//               >
//                 <MoreVertIcon fontSize="small" />
//               </IconButton>
//             </Tooltip>
//             <Menu
//               anchorEl={menuAnchor}
//               open={!!menuAnchor}
//               onClose={() => setMenuAnchor(null)}
//               anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
//               sx={{ zIndex: 9999 }}
//               transformOrigin={{ vertical: "top", horizontal: "right" }}
//               slotProps={{ paper: { sx: { minWidth: 180, borderRadius: 2, boxShadow: "0 8px 30px rgba(0,0,0,0.12)" } } }}
//             >
//               <MenuItem onClick={handleClearChat} disabled={clearChatLoading}>
//                 <ListItemIcon><DeleteSweepIcon fontSize="small" sx={{ color: "#ef4444" }} /></ListItemIcon>
//                 <ListItemText>{clearChatLoading ? "Clearing..." : "Clear Chat"}</ListItemText>
//               </MenuItem>
//               {isGroup && (
//                 <MenuItem onClick={handleLeaveGroup} disabled={leavingGroup}>
//                   <ListItemIcon><ExitToAppIcon fontSize="small" sx={{ color: "#ef4444" }} /></ListItemIcon>
//                   <ListItemText>{leavingGroup ? "Leaving..." : "Leave Group"}</ListItemText>
//                 </MenuItem>
//               )}
//             </Menu>
//             <Tooltip title="Close">
//               <IconButton
//                 onClick={onCloseChat || onCloseConversation}
//                 sx={{
//                   color: "#94a3b8",
//                   "&:hover": {
//                     backgroundColor: "rgba(239,68,68,0.06)",
//                     color: "#ef4444",
//                   },
//                 }}
//               >
//                 <CloseIcon sx={{ fontSize: 20 }} />
//               </IconButton>
//             </Tooltip>
//           </Box>
//         )}
//       </Box>

//       {/* Search bar */}
//       {searchOpen && hasConversation && (
//         <Box onClick={(e) => e.stopPropagation()} sx={{ px: 2, py: 1, borderBottom: "1px solid rgba(0,0,0,0.06)", backgroundColor: "#fafbfc" }}>
//           <TextField
//             value={searchText}
//             onChange={(e) => setSearchText(e.target.value)}
//             placeholder="Search in conversation..."
//             size="small"
//             fullWidth
//             autoFocus
//             sx={{
//               "& .MuiOutlinedInput-root": {
//                 borderRadius: 2,
//                 fontSize: "0.85rem",
//                 backgroundColor: "#fff",
//               },
//             }}
//           />
//           {searchText.trim() && (
//             <Typography variant="caption" sx={{ color: "#94a3b8", mt: 0.5, display: "block" }}>
//               {filteredMessages.length} result{filteredMessages.length !== 1 ? "s" : ""} found
//             </Typography>
//           )}
//         </Box>
//       )}

//       {/* Pinned message banner */}
//       {pinnedMessage && hasConversation && (
//         <Box
//           sx={{
//             px: 2,
//             py: 0.75,
//             display: "flex",
//             alignItems: "center",
//             gap: 1,
//             borderBottom: "1px solid rgba(0,0,0,0.06)",
//             backgroundColor: "rgba(99,102,241,0.04)",
//             cursor: "pointer",
//           }}
//           onClick={() => {
//             const el = document.getElementById(`msg-${pinnedMessage._id || pinnedMessage.id}`);
//             el?.scrollIntoView({ behavior: "smooth", block: "center" });
//           }}
//         >
//           <PushPinIcon sx={{ fontSize: 16, color: "#6366f1" }} />
//           <Typography variant="caption" noWrap sx={{ flex: 1, color: "#475569", fontWeight: 500 }}>
//             {pinnedMessage.text || "Pinned message"}
//           </Typography>
//           <IconButton size="small" onClick={(e) => { e.stopPropagation(); setPinnedMessageId(null); }} sx={{ p: 0.25 }}>
//             <CloseIcon sx={{ fontSize: 14, color: "#94a3b8" }} />
//           </IconButton>
//         </Box>
//       )}

//       {/* Connection status banner */}
//       {connectionStatus && connectionStatus !== "connected" && (
//         <Box sx={{
//           px: 2, py: 0.75, display: "flex", alignItems: "center", justifyContent: "center", gap: 1, flexShrink: 0,
//           backgroundColor: connectionStatus === "disconnected" ? "#fef3c7" : "#fee2e2",
//           borderBottom: "1px solid",
//           borderColor: connectionStatus === "disconnected" ? "#fde68a" : "#fecaca",
//         }}>
//           <Box sx={{
//             width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
//             backgroundColor: connectionStatus === "disconnected" ? "#f59e0b" : "#ef4444",
//             animation: "pulse 1.5s ease-in-out infinite",
//             "@keyframes pulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.4 } },
//           }} />
//           <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: connectionStatus === "disconnected" ? "#92400e" : "#991b1b" }}>
//             {connectionStatus === "disconnected" ? "Reconnecting..." : "Connection unavailable"}
//           </Typography>
//         </Box>
//       )}

//       <Box
//         ref={scrollerRef}
//         onScroll={handleScroll}
//         onClick={() => { if (searchOpen) { setSearchOpen(false); setSearchText(""); } }}
//         sx={{
//           flex: 1,
//           minHeight: 0,
//           overflowY: "auto",
//           py: 2,
//           position: "relative",
//           background: "linear-gradient(180deg, #fafbfc 0%, #ffffff 40%)",
//           "&::-webkit-scrollbar": { width: 5 },
//           "&::-webkit-scrollbar-track": { background: "transparent" },
//           "&::-webkit-scrollbar-thumb": {
//             background: "rgba(0,0,0,0.08)",
//             borderRadius: 4,
//           },
//           "&::-webkit-scrollbar-thumb:hover": {
//             background: "rgba(0,0,0,0.14)",
//           },
//         }}
//       >
//         {!hasConversation ? (
//           <Box
//             sx={{
//               px: 2,
//               textAlign: "center",
//               display: "flex",
//               flexDirection: "column",
//               alignItems: "center",
//               justifyContent: "center",
//               minHeight: "100%",
//               gap: 1,
//             }}
//           >
//             <Box
//               sx={{
//                 width: 64,
//                 height: 64,
//                 borderRadius: 99,
//                 background: "rgba(99,102,241,0.06)",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 mb: 1,
//               }}
//             >
//               <Typography sx={{ fontSize: 28 }}>
//                 {"\u{1F4AC}"}
//               </Typography>
//             </Box>
//             <Typography sx={{ fontWeight: 700, color: "#1e293b", fontSize: "1.1rem" }}>
//               Select a conversation
//             </Typography>
//             <Typography variant="body2" sx={{ color: "#94a3b8", maxWidth: 260 }}>
//               Choose a chat from the sidebar to start messaging
//             </Typography>
//           </Box>
//         ) : loading ? (
//           <Box
//             sx={{ px: 2, display: "flex", flexDirection: "column", gap: 1.25 }}
//           >
//             {Array.from({ length: 9 }).map((_, idx) => (
//               <Box
//                 key={idx}
//                 sx={{
//                   display: "flex",
//                   justifyContent: idx % 2 ? "flex-end" : "flex-start",
//                 }}
//               >
//                 <Skeleton
//                   variant="rounded"
//                   width={idx % 2 ? 260 : 320}
//                   height={48 + (idx % 3) * 10}
//                   sx={{ borderRadius: 2 }}
//                 />
//               </Box>
//             ))}
//           </Box>
//         ) : error ? (
//           <Box sx={{ px: 2 }}>
//             <Alert severity="error">
//               {error?.message || "Failed to load messages"}
//             </Alert>
//           </Box>
//         ) : filteredMessages.length === 0 ? (
//           <Box sx={{ px: 2, py: 6, textAlign: "center" }}>
//             <Typography variant="h6" fontWeight={900}>
//               {searchText.trim() ? "No matching messages" : "No messages yet"}
//             </Typography>
//             <Typography variant="body2" color="var(--color-text-secondary)">
//               {searchText.trim()
//                 ? "Try a different search term."
//                 : "Send the first message to start the conversation."}
//             </Typography>
//           </Box>
//         ) : (
//           <Box
//             sx={{
//               display: "flex",
//               flexDirection: "column",
//               gap: 1.25,
//               px: 2,
//             }}
//           >
//             {/* Loading older messages spinner */}
//             {loadingOlder && (
//               <Box sx={{ display: "flex", justifyContent: "center", py: 1.5 }}>
//                 <CircularProgress size={20} sx={{ color: "#94a3b8" }} />
//               </Box>
//             )}
//             {(() => {
//               // Compute divider position once (not inside the loop)
//               const dividerPos = unreadDividerIndex > 0
//                 ? filteredMessages.length - unreadDividerIndex
//                 : -1;
//               const showDivider = dividerPos >= 0 && dividerPos < filteredMessages.length;

//               return filteredMessages.map((msg, idx) => {
//                 const senderId =
//                   msg?.senderId ?? msg?.from ?? msg?.fromUserId ?? msg?.userId;
//                 const msgId = msg?._id || msg?.id || msg?.tempId;

//                 // "New Messages" divider — show just before the first unseen message
//                 const showNewMsgDivider = showDivider && idx === dividerPos;

//                 // Date grouping
//                 let dateLabel = null;
//                 const curDate = msg?.createdAt ? new Date(msg.createdAt).toDateString() : null;
//                 const prevMsg = idx > 0 ? filteredMessages[idx - 1] : null;
//                 const prevDate = prevMsg?.createdAt ? new Date(prevMsg.createdAt).toDateString() : null;
//                 if (curDate && curDate !== prevDate) {
//                   dateLabel = formatDateLabel(msg.createdAt);
//                 }

//                 // Shared divider elements
//                 const newMsgDividerEl = showNewMsgDivider ? (
//                   <Box ref={newMsgDividerRef} sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1 }}>
//                     <Box sx={{ flex: 1, height: "1px", backgroundColor: "#ef4444" }} />
//                     <Typography sx={{ color: "#ef4444", fontSize: "0.7rem", fontWeight: 700, whiteSpace: "nowrap" }}>
//                       {unreadDividerIndex === 1
//                         ? "1 New Message"
//                         : `${unreadDividerIndex} New Messages`}
//                     </Typography>
//                     <Box sx={{ flex: 1, height: "1px", backgroundColor: "#ef4444" }} />
//                   </Box>
//                 ) : null;

//                 const dateDividerEl = dateLabel ? (
//                   <Box sx={{ display: "flex", justifyContent: "center", py: 1.5 }}>
//                     <Typography
//                       sx={{
//                         backgroundColor: "#f1f5f9",
//                         color: "#64748b",
//                         px: 2,
//                         py: 0.5,
//                         borderRadius: 99,
//                         fontSize: "0.75rem",
//                         fontWeight: 600,
//                         border: "1px solid rgba(0,0,0,0.06)",
//                       }}
//                     >
//                       {dateLabel}
//                     </Typography>
//                   </Box>
//                 ) : null;

//                 if (String(senderId) === "system" || msg?.type === "system") {
//                   return (
//                     <Box key={msgId}>
//                       {newMsgDividerEl}
//                       {dateDividerEl}
//                       <Box sx={{ display: "flex", justifyContent: "center", py: 1 }}>
//                         <Typography
//                           sx={{
//                             background: "rgba(99,102,241,0.06)",
//                             color: "#64748b",
//                             px: 2,
//                             py: 0.5,
//                             borderRadius: 99,
//                             fontSize: "0.72rem",
//                             fontWeight: 500,
//                             textAlign: "center",
//                             border: "1px solid rgba(99,102,241,0.08)",
//                           }}
//                         >
//                           {msg?.text}
//                         </Typography>
//                       </Box>
//                     </Box>
//                   );
//                 }

//                 const isOwn = String(senderId) === String(loggedInUserId);

//                 // Message grouping: same sender within 2 minutes
//                 const nextMsg = idx < filteredMessages.length - 1 ? filteredMessages[idx + 1] : null;
//                 const prevSenderId = prevMsg?.senderId ?? prevMsg?.from ?? prevMsg?.fromUserId ?? prevMsg?.userId;
//                 const nextSenderId = nextMsg?.senderId ?? nextMsg?.from ?? nextMsg?.fromUserId ?? nextMsg?.userId;
//                 const prevIsSameSender = prevMsg && String(prevSenderId) === String(senderId)
//                   && String(prevSenderId) !== "system" && prevMsg?.type !== "system";
//                 const nextIsSameSender = nextMsg && String(nextSenderId) === String(senderId)
//                   && String(nextSenderId) !== "system" && nextMsg?.type !== "system";
//                 const prevWithin2Min = prevMsg?.createdAt && msg?.createdAt
//                   && Math.abs(new Date(msg.createdAt) - new Date(prevMsg.createdAt)) < 120000;
//                 const nextWithin2Min = nextMsg?.createdAt && msg?.createdAt
//                   && Math.abs(new Date(nextMsg.createdAt) - new Date(msg.createdAt)) < 120000;
//                 const isFirstInGroup = !(prevIsSameSender && prevWithin2Min && !dateLabel && !showNewMsgDivider);
//                 const isLastInGroup = !(nextIsSameSender && nextWithin2Min);

//                 // Deleted message placeholder
//                 if (msg?.isDeleted) {
//                   return (
//                     <Box key={msgId} id={`msg-${msgId}`}>
//                       {newMsgDividerEl}
//                       {dateDividerEl}
//                       <Box sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start", px: 1.5 }}>
//                         <Box
//                           sx={{
//                             px: 1.5,
//                             py: 0.75,
//                             borderRadius: isOwn ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
//                             backgroundColor: "rgba(0,0,0,0.03)",
//                             border: "1px dashed rgba(0,0,0,0.1)",
//                             maxWidth: { xs: "85%", md: "65%" },
//                           }}
//                         >
//                           <Typography
//                             variant="body2"
//                             sx={{
//                               color: "#94a3b8",
//                               fontStyle: "italic",
//                               fontSize: "0.82rem",
//                             }}
//                           >
//                             This message was deleted
//                           </Typography>
//                         </Box>
//                       </Box>
//                     </Box>
//                   );
//                 }

//                 return (
//                   <Box key={msgId} id={`msg-${msgId}`} sx={{
//                     transition: "background-color 500ms",
//                     backgroundColor: highlightedMsgId === msgId ? "rgba(99,102,241,0.1)" : "transparent",
//                     borderRadius: 2,
//                   }}>
//                     {newMsgDividerEl}
//                     {dateDividerEl}
//                     <MessageBubble
//                       message={msg}
//                       isOwn={isOwn}
//                       isFirstInGroup={isFirstInGroup}
//                       isLastInGroup={isLastInGroup}
//                       highlightText={searchText}
//                       canEditOrDelete
//                       loggedInUserId={loggedInUserId}
//                       isPinned={pinnedMessageId === msgId}
//                       reactions={reactions?.[msgId] || null}
//                       onToggleReaction={onToggleReaction ? (emoji) => onToggleReaction(msgId, emoji) : undefined}
//                       onPin={(m) => setPinnedMessageId((prev) => prev === (m?._id || m?.id) ? null : (m?._id || m?.id))}
//                       onEdit={handleEdit}
//                       onDelete={() => setDeleteTarget(msg)}
//                       onForward={() => setForwardTarget(msg)}
//                       onReply={() => setReplyTarget(msg)}
//                       onScrollToMessage={scrollToMessage}
//                       onRetry={msg?.failed ? () => onRetryMessage?.(msg) : undefined}
//                     />
//                   </Box>
//                 );
//               });
//             })()}
//           </Box>
//         )}

//         <div ref={bottomRef} />
//       </Box>

//       {/* Typing indicator — outside scroll area so it's always visible */}
//       {typingUser && (
//         <Box sx={{ px: 3, py: 0.5, display: "flex", alignItems: "center", gap: 1, flexShrink: 0, backgroundColor: "#fff", borderTop: "1px solid rgba(0,0,0,0.04)" }} aria-live="polite">
//           <Avatar
//             src={typingUser?.photo}
//             sx={{ width: 24, height: 24, bgcolor: "#f1f5f9", color: "#64748b", fontSize: 10, fontWeight: 700 }}
//           >
//             {(typingUser?.userName || "U")?.[0]?.toUpperCase?.() || "U"}
//           </Avatar>
//           <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
//             <Typography sx={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 500 }}>
//               {typingUser?.userName || "Someone"} is typing
//             </Typography>
//             <Box sx={{ display: "flex", gap: 0.3, alignItems: "center" }}>
//               {[0, 1, 2].map((i) => (
//                 <Box
//                   key={i}
//                   sx={{
//                     width: 5, height: 5, borderRadius: "50%",
//                     backgroundColor: "#94a3b8",
//                     animation: "typingBounce 1.2s infinite",
//                     animationDelay: `${i * 0.2}s`,
//                     "@keyframes typingBounce": {
//                       "0%, 60%, 100%": { transform: "translateY(0)" },
//                       "30%": { transform: "translateY(-3px)" },
//                     },
//                   }}
//                 />
//               ))}
//             </Box>
//           </Box>
//         </Box>
//       )}

//       {/* Scroll-to-bottom FAB */}
//       {showScrollBtn && hasConversation && (
//         <IconButton
//           onClick={() => scrollToBottom("smooth")}
//           sx={{
//             position: "absolute",
//             bottom: 90,
//             right: 20,
//             width: 36,
//             height: 36,
//             backgroundColor: "#fff",
//             border: "1px solid rgba(0,0,0,0.1)",
//             boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
//             color: "#6366f1",
//             zIndex: 10,
//             "&:hover": { backgroundColor: "#f8fafc", boxShadow: "0 6px 16px rgba(0,0,0,0.14)" },
//           }}
//         >
//           <KeyboardArrowDownIcon />
//         </IconButton>
//       )}

//       <Divider />
//       <MessageComposer
//         disabled={!hasConversation}
//         conversationId={conversationId}
//         replyTarget={replyTarget}
//         onCancelReply={() => setReplyTarget(null)}
//         onTyping={onTyping}
//         onSend={({ text, files }) => {
//           onSendMessage?.({ text, files, replyTo: replyTarget?._id || null });
//           setReplyTarget(null);
//           // Clear "New Messages" divider when user sends a message (they've seen everything)
//           setUnreadDividerIndex(-1);
//         }}
//       />

//       <ConfirmActionDialog
//         open={!!deleteTarget}
//         title="Delete message?"
//         description="This will delete the message for you. This action cannot be undone."
//         confirmText="Delete"
//         onClose={() => (deleteLoading ? null : setDeleteTarget(null))}
//         onConfirm={handleConfirmDelete}
//         loading={deleteLoading}
//       />

//       <ForwardMessageDialog
//         open={!!forwardTarget}
//         message={forwardTarget}
//         onClose={() => setForwardTarget(null)}
//       />
//     </Box>
//   );
// }







import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Popper,
  Skeleton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import PushPinIcon from "@mui/icons-material/PushPin";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CallIcon from "@mui/icons-material/Call";
import VideocamIcon from "@mui/icons-material/Videocam";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";
import MessageComposer from "./MessageComposer";
import ConfirmActionDialog from "./ConfirmActionDialog";
import ForwardMessageDialog from "./ForwardMessageDialog";
import { getConversationPhoto, getConversationTitle, getOtherMember } from "./chatUtils";
import { chatService } from "../../api";

const formatDateLabel = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

export default function ChatMessagesPane({
  conversation,
  messages,
  loading,
  error,
  loggedInUserId,
  isMobile,
  onBack,
  onCloseConversation,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onRetryMessage,
  typingUser,
  onTyping,
  reactions,
  onToggleReaction,
  initialUnreadCount,
  hasMoreMessages,
  loadingOlder,
  onLoadOlder,
  onAudioCall,
  onVideoCall,
  onCloseChat,
  connectionStatus,
  onRefetchMessages,
  onRemoveConversation,
  onUpdateConversation,
  onlineUsers,
}) {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [forwardTarget, setForwardTarget] = useState(null);
  const [replyTarget, setReplyTarget] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [clearChatLoading, setClearChatLoading] = useState(false);
  const [leavingGroup, setLeavingGroup] = useState(false);

  const convId = conversation?._id || conversation?.id;

  const handleClearChat = async () => {
    if (!convId) return;
    setClearChatLoading(true);
    try {
      await chatService.clearChat(convId);
      setMenuAnchor(null);
      // Refetch messages — cleared messages won't load (filtered by deletedFor on backend)
      onRefetchMessages?.();
      // Update sidebar preview to show "Start chatting..."
      onUpdateConversation?.(convId, { lastMessage: null });
    } catch (err) {
      console.error("Clear chat failed:", err);
    } finally {
      setClearChatLoading(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!convId) return;
    setLeavingGroup(true);
    try {
      await chatService.leaveGroup(convId);
      setMenuAnchor(null);
      // Leave socket room so we stop receiving messages
      const { default: socket } = await import("../../socket");
      socket.emit("leaveConversation", convId);
      // Remove conversation from sidebar and close it
      onRemoveConversation?.(convId);
    } catch (err) {
      console.error("Leave group failed:", err);
    } finally {
      setLeavingGroup(false);
    }
  };
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [pinnedMessageId, setPinnedMessageId] = useState(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [highlightedMsgId, setHighlightedMsgId] = useState(null);
  const [unreadDividerIndex, setUnreadDividerIndex] = useState(-1);
  const newMsgDividerRef = useRef(null);
  const didInitialScrollRef = useRef(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState("");
  const [members, setMembers] = useState([]);
  const [addMemberMode, setAddMemberMode] = useState(false);
  const [addSearch, setAddSearch] = useState("");
  const [addResults, setAddResults] = useState([]);
  const [addSearchLoading, setAddSearchLoading] = useState(false);
  const [addSelectedIds, setAddSelectedIds] = useState([]);
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addError, setAddError] = useState("");

  const scrollerRef = useRef(null);
  const bottomRef = useRef(null);
  const lastAutoScrollRef = useRef(0);
  const membersAnchorRef = useRef(null);
  const addSearchTimerRef = useRef(null);

  const title = useMemo(
    () => getConversationTitle(conversation, loggedInUserId),
    [conversation, loggedInUserId],
  );
  const photo = useMemo(
    () => getConversationPhoto(conversation, loggedInUserId),
    [conversation, loggedInUserId],
  );

  const safeMessages = Array.isArray(messages) ? messages : [];

  const MAX_RENDER_MESSAGES = 100;
  const [renderAll, setRenderAll] = useState(false);

  const filteredMessages = useMemo(() => {
    let msgs = safeMessages;
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      msgs = msgs.filter((m) => String(m?.text || "").toLowerCase().includes(q));
    }
    // Limit rendered messages for performance — show all during search or when user scrolled up
    if (!renderAll && !searchText.trim() && msgs.length > MAX_RENDER_MESSAGES) {
      return msgs.slice(msgs.length - MAX_RENDER_MESSAGES);
    }
    return msgs;
  }, [safeMessages, searchText, renderAll]);

  const pinnedMessage = useMemo(() => {
    if (!pinnedMessageId) return null;
    return safeMessages.find((m) => (m?._id || m?.id) === pinnedMessageId) || null;
  }, [pinnedMessageId, safeMessages]);

  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(dist > 300);

    // Render all messages when user scrolls near top (unlocks older rendered messages)
    if (el.scrollTop < 200 && !renderAll && safeMessages.length > MAX_RENDER_MESSAGES) {
      setRenderAll(true);
    }

    // Load older messages when scrolled near top
    if (el.scrollTop < 80 && hasMoreMessages && !loadingOlder && onLoadOlder) {
      const prevScrollHeight = el.scrollHeight;
      const prevScrollTop = el.scrollTop;
      onLoadOlder()
        .then(() => {
          // Double rAF ensures DOM is fully painted before adjusting scroll
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (!scrollerRef.current) return;
              const newScrollHeight = scrollerRef.current.scrollHeight;
              const diff = newScrollHeight - prevScrollHeight;
              if (diff > 0) {
                scrollerRef.current.scrollTop = prevScrollTop + diff;
              }
            });
          });
        })
        .catch(() => { });
    }
  }, [hasMoreMessages, loadingOlder, onLoadOlder]);

  const scrollToBottom = (behavior = "smooth") => {
    if (!bottomRef.current) return;
    bottomRef.current.scrollIntoView({ behavior, block: "end" });
    lastAutoScrollRef.current = Date.now();
  };

  const scrollToMessage = useCallback((msgId) => {
    if (!msgId) return;
    const el = document.getElementById(`msg-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedMsgId(msgId);
      setTimeout(() => setHighlightedMsgId(null), 2000);
    }
  }, []);

  const conversationId = conversation?.id ?? conversation?._id ?? "";
  const hasConversation = !!conversationId;
  const isGroup = !!conversation?.isGroup;
  const memberCount = useMemo(() => {
    if (!isGroup) return 0;
    if (Array.isArray(members) && members.length) return members.length;
    return Array.isArray(conversation?.members) ? conversation.members.length : 0;
  }, [conversation?.members, isGroup, members]);

  const resetAddMemberState = useCallback(() => {
    setAddMemberMode(false);
    setAddSearch("");
    setAddResults([]);
    setAddSelectedIds([]);
    setAddSubmitting(false);
    setAddError("");
    clearTimeout(addSearchTimerRef.current);
  }, []);

  useEffect(() => {
    setMembersOpen(false);
    setMembersError("");
    setMembers([]);
    setMembersLoading(false);
    resetAddMemberState();
    setSearchOpen(false);
    setSearchText("");
    setPinnedMessageId(null);
    setShowScrollBtn(false);
    setRenderAll(false);
    didInitialScrollRef.current = false;
    // Set "New Messages" divider position based on unread count
    // Will be validated against actual messages in the render
    const count = Number(initialUnreadCount) || 0;
    setUnreadDividerIndex(count > 0 ? count : -1);
  }, [conversationId, resetAddMemberState, initialUnreadCount]);

  useEffect(() => {
    if (!membersOpen) return;
    if (!isGroup) return;
    if (!conversationId) return;

    let cancelled = false;
    (async () => {
      setMembersLoading(true);
      setMembersError("");
      try {
        const res = await chatService.getGroupMembers(conversationId);
        const list = res?.data ?? [];
        if (cancelled) return;
        setMembers(Array.isArray(list) ? list : []);
      } catch (err) {
        if (cancelled) return;
        setMembers([]);
        setMembersError(err?.message || "Failed to load members");
      } finally {
        if (!cancelled) setMembersLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [conversationId, isGroup, membersOpen]);

  // Debounced search for add-member mode
  useEffect(() => {
    if (!addMemberMode) return;
    clearTimeout(addSearchTimerRef.current);
    const q = (addSearch || "").trim();
    addSearchTimerRef.current = setTimeout(async () => {
      setAddSearchLoading(true);
      try {
        const res = await chatService.searchCompanyUsers(q);
        const list = res?.data ?? [];
        setAddResults(Array.isArray(list) ? list : []);
      } catch {
        setAddResults([]);
      } finally {
        setAddSearchLoading(false);
      }
    }, 300);
    return () => clearTimeout(addSearchTimerRef.current);
  }, [addSearch, addMemberMode]);

  // Existing member IDs for filtering
  const existingMemberIds = useMemo(() => {
    return new Set(members.map((m) => String(m?.userId)));
  }, [members]);

  const toggleAddSelect = useCallback((userId) => {
    setAddSelectedIds((prev) => {
      const sid = String(userId);
      return prev.includes(sid) ? prev.filter((id) => id !== sid) : [...prev, sid];
    });
  }, []);

  const handleAddMembers = useCallback(async () => {
    if (!addSelectedIds.length || !conversationId) return;
    setAddSubmitting(true);
    setAddError("");
    try {
      await chatService.addMembers(conversationId, addSelectedIds);
      // Refresh members list
      const res = await chatService.getGroupMembers(conversationId);
      const list = res?.data ?? [];
      setMembers(Array.isArray(list) ? list : []);
      resetAddMemberState();
    } catch (err) {
      setAddError(err?.message || "Failed to add members");
    } finally {
      setAddSubmitting(false);
    }
  }, [addSelectedIds, conversationId, resetAddMemberState]);

  // Initial scroll: to "New Messages" divider or bottom
  useEffect(() => {
    if (!hasConversation || !safeMessages.length) return;

    // If we haven't scrolled yet, or if unreadDividerIndex just became positive
    // (e.g., seenBy-based count arrived after messages loaded)
    if (didInitialScrollRef.current && unreadDividerIndex <= 0) return;

    didInitialScrollRef.current = true;

    // Double rAF to ensure DOM is fully painted before scrolling
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (unreadDividerIndex > 0 && newMsgDividerRef.current) {
          newMsgDividerRef.current.scrollIntoView({ behavior: "auto", block: "start" });
          lastAutoScrollRef.current = Date.now();
        } else {
          scrollToBottom("auto");
        }
      });
    });
  }, [hasConversation, safeMessages.length, unreadDividerIndex]);

  // Auto-scroll on new messages only if user is near bottom
  const prevMsgCountRef = useRef(safeMessages.length);
  useEffect(() => {
    if (!didInitialScrollRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isNearBottom = distanceFromBottom < 300;
    const recentlyAutoScrolled = Date.now() - lastAutoScrollRef.current < 800;

    // If new messages arrived and user is scrolled up, increment unread divider
    const newCount = safeMessages.length;
    const diff = newCount - prevMsgCountRef.current;
    if (diff > 0 && !isNearBottom && !recentlyAutoScrolled && unreadDividerIndex >= 0) {
      setUnreadDividerIndex((prev) => (prev > 0 ? prev + diff : diff));
    }
    prevMsgCountRef.current = newCount;

    if (isNearBottom || recentlyAutoScrolled) {
      scrollToBottom("smooth");
      // User is at bottom — clear the divider
      if (unreadDividerIndex > 0) setUnreadDividerIndex(-1);
    }
  }, [safeMessages.length]);

  const handleEdit = async (msg, nextText, done) => {
    const ok = await onEditMessage?.(msg, nextText);
    if (ok !== false) {
      done?.();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await onDeleteMessage?.(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        position: "relative",
        backgroundColor: "#ffffff",
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.25,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          backgroundColor: "#fafbfc",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
        }}
      >
        {isMobile && (
          <IconButton onClick={onBack} sx={{ color: "#64748b" }}>
            <ArrowBackIcon />
          </IconButton>
        )}
        {hasConversation && (
          <Box sx={{ position: "relative", flexShrink: 0 }}>
            <Avatar
              src={photo ? String(photo) : undefined}
              sx={{
                width: 46,
                height: 46,
                bgcolor: "#f1f5f9",
                color: "#64748b",
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              {title?.[0]?.toUpperCase?.() || "C"}
            </Avatar>
            {!isGroup && (() => {
              const otherMember = getOtherMember(conversation, loggedInUserId);
              const otherUserId = otherMember?.userId;
              const isOtherOnline = otherUserId && onlineUsers?.isOnline ? onlineUsers.isOnline(otherUserId) : false;
              return (
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 1,
                    left: 1,
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    backgroundColor: isOtherOnline ? "#22c55e" : "#94a3b8",
                    border: "2.5px solid #fafbfc",
                  }}
                />
              );
            })()}
          </Box>
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              minWidth: 0,
            }}
          >
            <Typography
              variant="subtitle2"
              noWrap
              sx={{ minWidth: 0, fontWeight: 600, color: "#1e293b", fontSize: "0.9rem" }}
            >
              {hasConversation ? title || "Chat" : "Messages"}
            </Typography>

            {hasConversation && isGroup && (
              <>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <Box
                    component="button"
                    type="button"
                    ref={membersAnchorRef}
                    onClick={() => setMembersOpen((p) => !p)}
                    style={{
                      all: "unset",
                      cursor: "pointer",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="var(--color-text-secondary)"
                      fontWeight={800}
                      noWrap
                      sx={{
                        px: 1,
                        py: 0.35,
                        borderRadius: 999,
                        border: "1px solid var(--color-border)",
                        backgroundColor: "var(--color-surface)",
                        "&:hover": {
                          backgroundColor: "var(--color-violet-alpha-8)",
                        },
                      }}
                    >
                      {memberCount || 0} members
                    </Typography>
                  </Box>

                  {membersOpen && (
                    <Box
                      onClick={() => { setMembersOpen(false); resetAddMemberState(); }}
                      sx={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 1699,
                      }}
                    />
                  )}

                  <Popper
                    open={membersOpen}
                    anchorEl={membersAnchorRef.current}
                    placement="bottom-start"
                    disablePortal
                    style={{ zIndex: 1700 }}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        mt: 1,
                        width: 260,
                        maxHeight: 360,
                        borderRadius: 2,
                        border: "1px solid var(--color-border)",
                        overflow: "hidden",
                        boxShadow: "0 18px 36px var(--color-black-alpha-12)",
                        backgroundColor: "var(--color-surface)",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {/* Header */}
                      <Box
                        sx={{
                          px: 1.25,
                          py: 0.75,
                          borderBottom: "1px solid var(--color-border)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 1,
                        }}
                      >
                        <Typography variant="caption" fontWeight={900} noWrap>
                          {addMemberMode ? "Add Members" : "Members"}
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          {membersLoading && <CircularProgress size={14} />}
                          {!addMemberMode ? (
                            <Tooltip title="Add members">
                              <IconButton
                                size="small"
                                onClick={() => setAddMemberMode(true)}
                                sx={{ p: 0.25 }}
                              >
                                <PersonAddIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <Tooltip title="Back to members">
                              <IconButton
                                size="small"
                                onClick={resetAddMemberState}
                                sx={{ p: 0.25 }}
                              >
                                <ArrowBackIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </Box>

                      {/* Members list (default view) */}
                      {!addMemberMode && (
                        <Box
                          sx={{
                            flex: 1,
                            overflowY: "auto",
                            px: 1.25,
                            py: 0.75,
                          }}
                        >
                          {membersError ? (
                            <Typography variant="caption" color="error">
                              {membersError}
                            </Typography>
                          ) : membersLoading ? (
                            <Typography
                              variant="caption"
                              color="var(--color-text-secondary)"
                            >
                              Loading...
                            </Typography>
                          ) : members.length ? (
                            members.map((m) => (
                              <Box
                                key={m?.userId || m?.email || m?.name}
                                sx={{
                                  py: 0.6,
                                  borderBottom: "1px solid var(--color-border)",
                                }}
                              >
                                <Typography
                                  variant="body2"
                                  fontWeight={600}
                                  noWrap
                                >
                                  {m?.name || "\u2014"}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="var(--color-text-secondary)"
                                  noWrap
                                >
                                  {m?.email || ""}
                                </Typography>
                              </Box>
                            ))
                          ) : (
                            <Typography
                              variant="caption"
                              color="var(--color-text-secondary)"
                            >
                              No members
                            </Typography>
                          )}
                        </Box>
                      )}

                      {/* Add members view */}
                      {addMemberMode && (
                        <Box sx={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
                          <Box sx={{ px: 1.25, pt: 1, pb: 0.5 }}>
                            <TextField
                              value={addSearch}
                              onChange={(e) => setAddSearch(e.target.value)}
                              placeholder="Search users..."
                              size="small"
                              fullWidth
                              autoFocus
                            />
                          </Box>

                          {addError && (
                            <Typography variant="caption" color="error" sx={{ px: 1.25 }}>
                              {addError}
                            </Typography>
                          )}

                          <Box sx={{ flex: 1, overflowY: "auto", px: 1.25, py: 0.5 }}>
                            {addSearchLoading ? (
                              <Box sx={{ textAlign: "center", py: 1.5 }}>
                                <CircularProgress size={16} />
                              </Box>
                            ) : addResults.length ? (
                              addResults
                                .filter((u) => !existingMemberIds.has(String(u.userId)))
                                .map((u) => {
                                  const isSelected = addSelectedIds.includes(String(u.userId));
                                  return (
                                    <Box
                                      key={u.userId}
                                      onClick={() => toggleAddSelect(u.userId)}
                                      sx={{
                                        py: 0.6,
                                        px: 0.5,
                                        borderBottom: "1px solid var(--color-border)",
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        borderRadius: 1,
                                        "&:hover": { backgroundColor: "var(--color-violet-alpha-8)" },
                                      }}
                                    >
                                      {isSelected ? (
                                        <CheckCircleIcon sx={{ fontSize: 18, color: "var(--color-primary)" }} />
                                      ) : (
                                        <Avatar sx={{ width: 22, height: 22, fontSize: 11 }}>
                                          {(u?.name || "U")?.[0]?.toUpperCase()}
                                        </Avatar>
                                      )}
                                      <Box sx={{ minWidth: 0, flex: 1 }}>
                                        <Typography variant="body2" fontWeight={600} noWrap>
                                          {u.name}
                                        </Typography>
                                        <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
                                          {u.email}
                                        </Typography>
                                      </Box>
                                    </Box>
                                  );
                                })
                            ) : (
                              <Typography variant="caption" color="var(--color-text-secondary)" sx={{ py: 1 }}>
                                {addSearch.trim() ? "No users found" : "Type to search"}
                              </Typography>
                            )}
                          </Box>

                          {addSelectedIds.length > 0 && (
                            <Box sx={{ px: 1.25, py: 1, borderTop: "1px solid var(--color-border)" }}>
                              <Button
                                variant="contained"
                                size="small"
                                fullWidth
                                disabled={addSubmitting}
                                onClick={handleAddMembers}
                                sx={{ borderRadius: 2, textTransform: "none" }}
                              >
                                {addSubmitting
                                  ? "Adding..."
                                  : `Add ${addSelectedIds.length} member${addSelectedIds.length > 1 ? "s" : ""}`}
                              </Button>
                            </Box>
                          )}
                        </Box>
                      )}
                    </Paper>
                  </Popper>
                </Box>
              </>
            )}
          </Box>

          <Typography
            variant="caption"
            color="var(--color-text-secondary)"
            noWrap
          >
            {hasConversation
              ? "Direct Messages, Audio Calls, and Video Calls"
              : "Pick a conversation to begin"}
          </Typography>
        </Box>

        {hasConversation && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            {onAudioCall && (
              <Tooltip title="Audio call">
                <IconButton
                  onClick={onAudioCall}
                  sx={{
                    width: 40,
                    height: 40,
                    border: "1.5px solid rgba(0,0,0,0.1)",
                    borderRadius: "50%",
                    color: "#64748b",
                    "&:hover": { color: "#22c55e", borderColor: "#22c55e", backgroundColor: "rgba(34,197,94,0.04)" },
                  }}
                >
                  <CallIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            )}
            {onVideoCall && (
              <Tooltip title="Video call">
                <IconButton
                  onClick={onVideoCall}
                  sx={{
                    width: 40,
                    height: 40,
                    border: "1.5px solid rgba(0,0,0,0.1)",
                    borderRadius: "50%",
                    color: "#64748b",
                    "&:hover": { color: "#6366f1", borderColor: "#6366f1", backgroundColor: "rgba(99,102,241,0.04)" },
                  }}
                >
                  <VideocamIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title="More options">
              <IconButton
                size="small"
                onClick={(e) => setMenuAnchor(e.currentTarget)}
                sx={{ color: "#94a3b8", "&:hover": { color: "#475569" } }}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={menuAnchor}
              open={!!menuAnchor}
              onClose={() => setMenuAnchor(null)}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              sx={{ zIndex: 9999 }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              slotProps={{ paper: { sx: { minWidth: 180, borderRadius: 2, boxShadow: "0 8px 30px rgba(0,0,0,0.12)" } } }}
            >
              <MenuItem onClick={handleClearChat} disabled={clearChatLoading}>
                <ListItemIcon><DeleteSweepIcon fontSize="small" sx={{ color: "#ef4444" }} /></ListItemIcon>
                <ListItemText>{clearChatLoading ? "Clearing..." : "Clear Chat"}</ListItemText>
              </MenuItem>
              {isGroup && (
                <MenuItem onClick={handleLeaveGroup} disabled={leavingGroup}>
                  <ListItemIcon><ExitToAppIcon fontSize="small" sx={{ color: "#ef4444" }} /></ListItemIcon>
                  <ListItemText>{leavingGroup ? "Leaving..." : "Leave Group"}</ListItemText>
                </MenuItem>
              )}
            </Menu>
            <Tooltip title="Close">
              <IconButton
                onClick={onCloseChat || onCloseConversation}
                sx={{
                  color: "#94a3b8",
                  "&:hover": {
                    backgroundColor: "rgba(239,68,68,0.06)",
                    color: "#ef4444",
                  },
                }}
              >
                <CloseIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Box>

      {/* Search bar */}
      {searchOpen && hasConversation && (
        <Box onClick={(e) => e.stopPropagation()} sx={{ px: 2, py: 1, borderBottom: "1px solid rgba(0,0,0,0.06)", backgroundColor: "#fafbfc" }}>
          <TextField
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search in conversation..."
            size="small"
            fullWidth
            autoFocus
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                fontSize: "0.85rem",
                backgroundColor: "#fff",
              },
            }}
          />
          {searchText.trim() && (
            <Typography variant="caption" sx={{ color: "#94a3b8", mt: 0.5, display: "block" }}>
              {filteredMessages.length} result{filteredMessages.length !== 1 ? "s" : ""} found
            </Typography>
          )}
        </Box>
      )}

      {/* Pinned message banner */}
      {pinnedMessage && hasConversation && (
        <Box
          sx={{
            px: 2,
            py: 0.75,
            display: "flex",
            alignItems: "center",
            gap: 1,
            borderBottom: "1px solid rgba(0,0,0,0.06)",
            backgroundColor: "rgba(99,102,241,0.04)",
            cursor: "pointer",
          }}
          onClick={() => {
            const el = document.getElementById(`msg-${pinnedMessage._id || pinnedMessage.id}`);
            el?.scrollIntoView({ behavior: "smooth", block: "center" });
          }}
        >
          <PushPinIcon sx={{ fontSize: 16, color: "#6366f1" }} />
          <Typography variant="caption" noWrap sx={{ flex: 1, color: "#475569", fontWeight: 500 }}>
            {pinnedMessage.text || "Pinned message"}
          </Typography>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); setPinnedMessageId(null); }} sx={{ p: 0.25 }}>
            <CloseIcon sx={{ fontSize: 14, color: "#94a3b8" }} />
          </IconButton>
        </Box>
      )}

      {/* Connection status banner */}
      {connectionStatus && connectionStatus !== "connected" && (
        <Box sx={{
          px: 2, py: 0.75, display: "flex", alignItems: "center", justifyContent: "center", gap: 1, flexShrink: 0,
          backgroundColor: connectionStatus === "disconnected" ? "#fef3c7" : "#fee2e2",
          borderBottom: "1px solid",
          borderColor: connectionStatus === "disconnected" ? "#fde68a" : "#fecaca",
        }}>
          <Box sx={{
            width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
            backgroundColor: connectionStatus === "disconnected" ? "#f59e0b" : "#ef4444",
            animation: "pulse 1.5s ease-in-out infinite",
            "@keyframes pulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.4 } },
          }} />
          <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: connectionStatus === "disconnected" ? "#92400e" : "#991b1b" }}>
            {connectionStatus === "disconnected" ? "Reconnecting..." : "Connection unavailable"}
          </Typography>
        </Box>
      )}

      <Box
        ref={scrollerRef}
        onScroll={handleScroll}
        onClick={() => { if (searchOpen) { setSearchOpen(false); setSearchText(""); } }}
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          py: 2,
          position: "relative",
          background: "linear-gradient(180deg, #fafbfc 0%, #ffffff 40%)",
          "&::-webkit-scrollbar": { width: 5 },
          "&::-webkit-scrollbar-track": { background: "transparent" },
          "&::-webkit-scrollbar-thumb": {
            background: "rgba(0,0,0,0.08)",
            borderRadius: 4,
          },
          "&::-webkit-scrollbar-thumb:hover": {
            background: "rgba(0,0,0,0.14)",
          },
        }}
      >
        {!hasConversation ? (
          <Box
            sx={{
              px: 2,
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "100%",
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: 99,
                background: "rgba(99,102,241,0.06)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1,
              }}
            >
              <Typography sx={{ fontSize: 28 }}>
                {"\u{1F4AC}"}
              </Typography>
            </Box>
            <Typography sx={{ fontWeight: 700, color: "#1e293b", fontSize: "1.1rem" }}>
              Select a conversation
            </Typography>
            <Typography variant="body2" sx={{ color: "#94a3b8", maxWidth: 260 }}>
              Choose a chat from the sidebar to start messaging
            </Typography>
          </Box>
        ) : loading ? (
          <Box
            sx={{ px: 2, display: "flex", flexDirection: "column", gap: 1.25 }}
          >
            {Array.from({ length: 9 }).map((_, idx) => (
              <Box
                key={idx}
                sx={{
                  display: "flex",
                  justifyContent: idx % 2 ? "flex-end" : "flex-start",
                }}
              >
                <Skeleton
                  variant="rounded"
                  width={idx % 2 ? 260 : 320}
                  height={48 + (idx % 3) * 10}
                  sx={{ borderRadius: 2 }}
                />
              </Box>
            ))}
          </Box>
        ) : error ? (
          <Box sx={{ px: 2 }}>
            <Alert severity="error">
              {error?.message || "Failed to load messages"}
            </Alert>
          </Box>
        ) : filteredMessages.length === 0 ? (
          <Box sx={{ px: 2, py: 6, textAlign: "center" }}>
            <Typography variant="h6" fontWeight={900}>
              {searchText.trim() ? "No matching messages" : "No messages yet"}
            </Typography>
            <Typography variant="body2" color="var(--color-text-secondary)">
              {searchText.trim()
                ? "Try a different search term."
                : "Send the first message to start the conversation."}
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1.25,
              px: 2,
            }}
          >
            {/* Loading older messages spinner */}
            {loadingOlder && (
              <Box sx={{ display: "flex", justifyContent: "center", py: 1.5 }}>
                <CircularProgress size={20} sx={{ color: "#94a3b8" }} />
              </Box>
            )}
            {(() => {
              // Compute divider position once (not inside the loop)
              const dividerPos = unreadDividerIndex > 0
                ? filteredMessages.length - unreadDividerIndex
                : -1;
              const showDivider = dividerPos >= 0 && dividerPos < filteredMessages.length;

              return filteredMessages.map((msg, idx) => {
                const senderId =
                  msg?.senderId ?? msg?.from ?? msg?.fromUserId ?? msg?.userId;
                const msgId = msg?._id || msg?.id || msg?.tempId;

                // "New Messages" divider — show just before the first unseen message
                const showNewMsgDivider = showDivider && idx === dividerPos;

                // Date grouping
                let dateLabel = null;
                const curDate = msg?.createdAt ? new Date(msg.createdAt).toDateString() : null;
                const prevMsg = idx > 0 ? filteredMessages[idx - 1] : null;
                const prevDate = prevMsg?.createdAt ? new Date(prevMsg.createdAt).toDateString() : null;
                if (curDate && curDate !== prevDate) {
                  dateLabel = formatDateLabel(msg.createdAt);
                }

                // Shared divider elements
                const newMsgDividerEl = showNewMsgDivider ? (
                  <Box ref={newMsgDividerRef} sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1 }}>
                    <Box sx={{ flex: 1, height: "1px", backgroundColor: "#ef4444" }} />
                    <Typography sx={{ color: "#ef4444", fontSize: "0.7rem", fontWeight: 700, whiteSpace: "nowrap" }}>
                      {unreadDividerIndex === 1
                        ? "1 New Message"
                        : `${unreadDividerIndex} New Messages`}
                    </Typography>
                    <Box sx={{ flex: 1, height: "1px", backgroundColor: "#ef4444" }} />
                  </Box>
                ) : null;

                const dateDividerEl = dateLabel ? (
                  <Box sx={{ display: "flex", justifyContent: "center", py: 1.5 }}>
                    <Typography
                      sx={{
                        backgroundColor: "#f1f5f9",
                        color: "#64748b",
                        px: 2,
                        py: 0.5,
                        borderRadius: 99,
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        border: "1px solid rgba(0,0,0,0.06)",
                      }}
                    >
                      {dateLabel}
                    </Typography>
                  </Box>
                ) : null;

                if (String(senderId) === "system" || msg?.type === "system") {
                  return (
                    <Box key={msgId}>
                      {newMsgDividerEl}
                      {dateDividerEl}
                      <Box sx={{ display: "flex", justifyContent: "center", py: 1 }}>
                        <Typography
                          sx={{
                            background: "rgba(99,102,241,0.06)",
                            color: "#64748b",
                            px: 2,
                            py: 0.5,
                            borderRadius: 99,
                            fontSize: "0.72rem",
                            fontWeight: 500,
                            textAlign: "center",
                            border: "1px solid rgba(99,102,241,0.08)",
                          }}
                        >
                          {msg?.text}
                        </Typography>
                      </Box>
                    </Box>
                  );
                }

                const isOwn = String(senderId) === String(loggedInUserId);

                // Message grouping: same sender within 2 minutes
                const nextMsg = idx < filteredMessages.length - 1 ? filteredMessages[idx + 1] : null;
                const prevSenderId = prevMsg?.senderId ?? prevMsg?.from ?? prevMsg?.fromUserId ?? prevMsg?.userId;
                const nextSenderId = nextMsg?.senderId ?? nextMsg?.from ?? nextMsg?.fromUserId ?? nextMsg?.userId;
                const prevIsSameSender = prevMsg && String(prevSenderId) === String(senderId)
                  && String(prevSenderId) !== "system" && prevMsg?.type !== "system";
                const nextIsSameSender = nextMsg && String(nextSenderId) === String(senderId)
                  && String(nextSenderId) !== "system" && nextMsg?.type !== "system";
                const prevWithin2Min = prevMsg?.createdAt && msg?.createdAt
                  && Math.abs(new Date(msg.createdAt) - new Date(prevMsg.createdAt)) < 120000;
                const nextWithin2Min = nextMsg?.createdAt && msg?.createdAt
                  && Math.abs(new Date(nextMsg.createdAt) - new Date(msg.createdAt)) < 120000;
                const isFirstInGroup = !(prevIsSameSender && prevWithin2Min && !dateLabel && !showNewMsgDivider);
                const isLastInGroup = !(nextIsSameSender && nextWithin2Min);

                // Deleted message placeholder
                if (msg?.isDeleted) {
                  return (
                    <Box key={msgId} id={`msg-${msgId}`}>
                      {newMsgDividerEl}
                      {dateDividerEl}
                      <Box sx={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start", px: 1.5 }}>
                        <Box
                          sx={{
                            px: 1.5,
                            py: 0.75,
                            borderRadius: isOwn ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                            backgroundColor: "rgba(0,0,0,0.03)",
                            border: "1px dashed rgba(0,0,0,0.1)",
                            maxWidth: { xs: "85%", md: "65%" },
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              color: "#94a3b8",
                              fontStyle: "italic",
                              fontSize: "0.82rem",
                            }}
                          >
                            This message was deleted
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  );
                }

                return (
                  <Box key={msgId} id={`msg-${msgId}`} sx={{
                    transition: "background-color 500ms",
                    backgroundColor: highlightedMsgId === msgId ? "rgba(99,102,241,0.1)" : "transparent",
                    borderRadius: 2,
                  }}>
                    {newMsgDividerEl}
                    {dateDividerEl}
                    <MessageBubble
                      message={msg}
                      isOwn={isOwn}
                      isFirstInGroup={isFirstInGroup}
                      isLastInGroup={isLastInGroup}
                      highlightText={searchText}
                      canEditOrDelete
                      loggedInUserId={loggedInUserId}
                      isPinned={pinnedMessageId === msgId}
                      reactions={reactions?.[msgId] || null}
                      onToggleReaction={onToggleReaction ? (emoji) => onToggleReaction(msgId, emoji) : undefined}
                      onPin={(m) => setPinnedMessageId((prev) => prev === (m?._id || m?.id) ? null : (m?._id || m?.id))}
                      onEdit={handleEdit}
                      onDelete={() => setDeleteTarget(msg)}
                      onForward={() => setForwardTarget(msg)}
                      onReply={() => setReplyTarget(msg)}
                      onScrollToMessage={scrollToMessage}
                      onRetry={msg?.failed ? () => onRetryMessage?.(msg) : undefined}
                    />
                  </Box>
                );
              });
            })()}
          </Box>
        )}

        <div ref={bottomRef} />
      </Box>

      {/* Typing indicator — outside scroll area so it's always visible */}
      {typingUser && (
        <Box sx={{ px: 3, py: 0.5, display: "flex", alignItems: "center", gap: 1, flexShrink: 0, backgroundColor: "#fff", borderTop: "1px solid rgba(0,0,0,0.04)" }} aria-live="polite">
          <Avatar
            src={typingUser?.photo}
            sx={{ width: 24, height: 24, bgcolor: "#f1f5f9", color: "#64748b", fontSize: 10, fontWeight: 700 }}
          >
            {(typingUser?.userName || "U")?.[0]?.toUpperCase?.() || "U"}
          </Avatar>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Typography sx={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 500 }}>
              {typingUser?.userName || "Someone"} is typing
            </Typography>
            <Box sx={{ display: "flex", gap: 0.3, alignItems: "center" }}>
              {[0, 1, 2].map((i) => (
                <Box
                  key={i}
                  sx={{
                    width: 5, height: 5, borderRadius: "50%",
                    backgroundColor: "#94a3b8",
                    animation: "typingBounce 1.2s infinite",
                    animationDelay: `${i * 0.2}s`,
                    "@keyframes typingBounce": {
                      "0%, 60%, 100%": { transform: "translateY(0)" },
                      "30%": { transform: "translateY(-3px)" },
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        </Box>
      )}

      {/* Scroll-to-bottom FAB */}
      {showScrollBtn && hasConversation && (
        <IconButton
          onClick={() => scrollToBottom("smooth")}
          sx={{
            position: "absolute",
            bottom: 90,
            right: 20,
            width: 36,
            height: 36,
            backgroundColor: "#fff",
            border: "1px solid rgba(0,0,0,0.1)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            color: "#6366f1",
            zIndex: 10,
            "&:hover": { backgroundColor: "#f8fafc", boxShadow: "0 6px 16px rgba(0,0,0,0.14)" },
          }}
        >
          <KeyboardArrowDownIcon />
        </IconButton>
      )}

      <Divider />
      <MessageComposer
        disabled={!hasConversation}
        conversationId={conversationId}
        replyTarget={replyTarget}
        onCancelReply={() => setReplyTarget(null)}
        onTyping={onTyping}
        onSend={({ text, files }) => {
          onSendMessage?.({ text, files, replyTo: replyTarget?._id || null });
          setReplyTarget(null);
          // Clear "New Messages" divider when user sends a message (they've seen everything)
          setUnreadDividerIndex(-1);
        }}
      />

      <ConfirmActionDialog
        open={!!deleteTarget}
        title="Delete message?"
        description="This will delete the message for you. This action cannot be undone."
        confirmText="Delete"
        onClose={() => (deleteLoading ? null : setDeleteTarget(null))}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
      />

      <ForwardMessageDialog
        open={!!forwardTarget}
        message={forwardTarget}
        onClose={() => setForwardTarget(null)}
      />
    </Box>
  );
}

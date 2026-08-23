// import {
//   Avatar,
//   Box,
//   IconButton,
//   Stack,
//   TextField,
//   Tooltip,
//   Typography,
// } from "@mui/material";
// import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
// import ForwardOutlinedIcon from "@mui/icons-material/ForwardOutlined";
// import ReplyIcon from "@mui/icons-material/Reply";
// import CloseIcon from "@mui/icons-material/Close";
// import CheckIcon from "@mui/icons-material/Check";
// import DoneAllIcon from "@mui/icons-material/DoneAll";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
// import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
// import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
// import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
// import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
// import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
// import AndroidOutlinedIcon from "@mui/icons-material/AndroidOutlined";
// import OpenInNewIcon from "@mui/icons-material/OpenInNew";
// import ContentCopyIcon from "@mui/icons-material/ContentCopy";
// import DownloadIcon from "@mui/icons-material/Download";
// import { formatTime, isWithinMinutes } from "./chatUtils";
// import { useMemo, useState } from "react";
// import ImageViewerDialog from "./ImageViewerDialog";

// const IMAGE_EXTS = ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "avif"];

// const stripQuery = (url) => String(url || "").split("?")[0].split("#")[0];

// const getExt = (url) => {
//   const raw = stripQuery(url);
//   const name = raw.split("/").pop() || "";
//   const parts = name.split(".");
//   return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
// };

// const isImageUrl = (url) => IMAGE_EXTS.includes(getExt(url));

// const getFileNameFromUrl = (url) => {
//   if (!url) return "";
//   try {
//     const u = new URL(String(url), window.location.href);
//     const name = u.pathname.split("/").pop() || "";
//     return decodeURIComponent(name);
//   } catch {
//     const raw = stripQuery(url);
//     return (raw.split("/").pop() || "").trim();
//   }
// };

// const normalizeAttachment = (att) => {
//   if (!att) return null;
//   if (typeof att === "string") {
//     const url = att;
//     const name = getFileNameFromUrl(url) || String(att);
//     return { url, name };
//   }
//   if (typeof att === "object") {
//     const url = att.url || att.link || att.path || "";
//     const name = att.name || getFileNameFromUrl(url) || "";
//     return { url, name };
//   }
//   return null;
// };

// const getFileIcon = (url) => {
//   const ext = getExt(url);
//   if (ext === "pdf") return PictureAsPdfOutlinedIcon;
//   if (["doc", "docx"].includes(ext)) return DescriptionOutlinedIcon;
//   if (["xls", "xlsx", "csv"].includes(ext)) return InsertDriveFileOutlinedIcon;
//   if (ext === "apk") return AndroidOutlinedIcon;
//   return InsertDriveFileOutlinedIcon;
// };

// const isSafeUrl = (value) => /^https?:\/\//i.test(String(value || "")) || /^www\./i.test(String(value || ""));

// const toHref = (value) => {
//   const raw = String(value || "");
//   if (/^www\./i.test(raw)) return `https://${raw}`;
//   return raw;
// };

// const renderRichText = (text) => {
//   const raw = String(text || "");
//   if (!raw) return null;
//   const re = /(https?:\/\/[^\s]+|www\.[^\s]+|@\w+)/g;
//   const parts = raw.split(re);
//   return parts.map((part, idx) => {
//     if (!part) return null;
//     if (part.startsWith("@")) {
//       return (
//         <Box
//           key={`m-${idx}`}
//           component="span"
//           sx={{ color: "#6366f1", fontWeight: 700, backgroundColor: "rgba(99,102,241,0.08)", px: 0.4, borderRadius: 0.5 }}
//         >
//           {part}
//         </Box>
//       );
//     }
//     if (isSafeUrl(part)) {
//       const href = toHref(part);
//       return (
//         <Box
//           key={`l-${idx}`}
//           component="a"
//           href={href}
//           target="_blank"
//           rel="noopener noreferrer"
//           sx={{
//             color: "#6366f1",
//             textDecoration: "none",
//             fontWeight: 600,
//             "&:hover": { color: "#4f46e5", textDecoration: "underline" },
//           }}
//           onClick={(e) => e.stopPropagation()}
//         >
//           {part}
//         </Box>
//       );
//     }
//     return <Box key={`t-${idx}`} component="span">{part}</Box>;
//   });
// };

// const QUICK_EMOJIS = ["\u{1F44D}", "\u{2764}\u{FE0F}", "\u{1F602}", "\u{1F62E}", "\u{1F622}", "\u{1F525}"];

// export default function MessageBubble({
//   message,
//   isOwn,
//   canEditOrDelete,
//   onEdit,
//   onDelete,
//   onForward,
//   onReply,
//   onPin,
//   isPinned,
//   loggedInUserId,
//   reactions: reactionsProp,
//   onToggleReaction,
// }) {
//   const [isEditing, setIsEditing] = useState(false);
//   const [draft, setDraft] = useState(message?.text || "");
//   const [viewerOpen, setViewerOpen] = useState(false);
//   const [viewerIndex, setViewerIndex] = useState(0);
//   const [showEmojiPicker, setShowEmojiPicker] = useState(false);

//   // Use shared reactions from provider (synced via socket)
//   const reactions = reactionsProp || {};
//   const toggleReaction = (emoji) => {
//     if (onToggleReaction) {
//       onToggleReaction(emoji);
//     }
//     setShowEmojiPicker(false);
//   };

//   const statusIcon = useMemo(() => {
//     if (!isOwn) return null;
//     if (message?.pending) return <AccessTimeIcon sx={{ fontSize: 14, color: "#94a3b8" }} />;
//     if (message?.failed) return <ErrorOutlineIcon sx={{ fontSize: 14, color: "#ef4444" }} />;
//     const seenBy = Array.isArray(message?.seenBy) ? message.seenBy : [];
//     // seenBy elements can be strings ("userId") or objects ({ userId, _id, id, seenAt })
//     const extractId = (s) => {
//       if (s == null) return "";
//       if (typeof s === "string") return s;
//       if (typeof s === "object") return String(s.userId ?? s._id ?? s.id ?? "");
//       return String(s);
//     };
//     const myId = String(loggedInUserId ?? "");
//     const seenByOther = seenBy.some((s) => {
//       const uid = extractId(s);
//       return uid && uid !== myId;
//     });
//     if (seenByOther) return <DoneAllIcon sx={{ fontSize: 14, color: "#3b82f6" }} />;
//     return <DoneAllIcon sx={{ fontSize: 14, color: "#94a3b8" }} />;
//   }, [isOwn, loggedInUserId, message?.failed, message?.pending, message?.seenBy]);

//   const [copied, setCopied] = useState(false);

//   const createdAt = message?.createdAt;
//   const edited = !!message?.isEdited || !!message?.editedAt;

//   const canEdit = isOwn && canEditOrDelete && isWithinMinutes(createdAt, 5);
//   const canShowActionBar = true; // Always show action bar (copy is always available)

//   const handleCopy = () => {
//     const text = message?.text || "";
//     if (!text) return;
//     navigator.clipboard.writeText(text).then(() => {
//       setCopied(true);
//       setTimeout(() => setCopied(false), 1500);
//     });
//   };

//   const handleDownload = (url, name) => {
//     if (!url) return;
//     const link = document.createElement("a");
//     link.href = String(url);
//     link.download = name || "download";
//     link.target = "_blank";
//     link.rel = "noopener noreferrer";
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const attachments = useMemo(() => {
//     if (!Array.isArray(message?.attachments)) return [];
//     return message.attachments.filter(Boolean);
//   }, [message?.attachments]);

//   const normalizedAttachments = useMemo(() => {
//     return attachments.map(normalizeAttachment).filter(Boolean);
//   }, [attachments]);

//   const imageAttachments = useMemo(() => {
//     return normalizedAttachments.filter((a) => a?.url && isImageUrl(a.url));
//   }, [normalizedAttachments]);

//   const handleStartEdit = () => {
//     setDraft(message?.text || "");
//     setIsEditing(true);
//   };

//   const handleCancelEdit = () => {
//     setDraft(message?.text || "");
//     setIsEditing(false);
//   };

//   const handleSaveEdit = () => {
//     const next = (draft || "").trim();
//     if (!next) return;
//     onEdit?.(message, next, () => setIsEditing(false));
//   };

//   const openFileInNewTab = (url) => {
//     if (!url) return;
//     window.open(String(url), "_blank", "noopener,noreferrer");
//   };

//   return (
//     <Box
//       sx={{
//         display: "flex",
//         justifyContent: isOwn ? "flex-end" : "flex-start",
//         alignItems: "flex-end",
//         gap: 1,
//         px: 1.5,
//       }}
//     >
//       {/* {!isOwn && (
//         <Box display="flex" justifyContent="center" alignItems="flex-end" pb={2.5}>
//           <Avatar
//             sx={{
//               width: 30,
//               height: 30,
//               bgcolor: "#f1f5f9",
//               color: "#64748b",
//               fontSize: 12,
//               fontWeight: 700,
//             }}
//           >
//             {(message?.senderName || "U")?.[0]?.toUpperCase?.() || "U"}
//           </Avatar>
//         </Box>
//       )} */}

//       <Box sx={{ maxWidth: { xs: "85%", md: "65%" }, position: "relative" }}>
//         <Typography
//           variant="caption"
//           sx={{
//             color: "#94a3b8",
//             fontSize: "0.68rem",
//             fontWeight: 500,
//             pl: 0.75,
//             display: "block",
//             textAlign: isOwn ? "right" : "left",
//             mb: 0.3,
//           }}
//         >
//           {isOwn ? "You" : (message?.senderName || "Unknown")}
//         </Typography>

//         <Box
//           sx={{
//             px: 1.5,
//             py: 1,
//             borderRadius: isOwn ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
//             backgroundColor: isOwn
//               ? "#6366f1"
//               : "#f1f5f9",
//             color: isOwn ? "#fff" : "#1e293b",
//             position: "relative",
//             transition: "all 140ms cubic-bezier(0.4,0,0.2,1)",
//             "&:hover": {
//               boxShadow: isOwn
//                 ? "0 4px 16px rgba(99,102,241,0.3)"
//                 : "0 4px 16px rgba(0,0,0,0.06)",
//             },
//             "&:hover .chat-actions": {
//               opacity: canShowActionBar ? 1 : 0,
//               transform: canShowActionBar ? "translateY(0)" : undefined,
//             },
//           }}
//         >
//           {isEditing ? (
//             <Stack spacing={1}>
//               <TextField
//                 value={draft}
//                 onChange={(e) => setDraft(e.target.value)}
//                 size="small"
//                 autoFocus
//                 multiline
//                 maxRows={4}
//               />
//               <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
//                 <Tooltip title="Cancel">
//                   <IconButton size="small" onClick={handleCancelEdit}>
//                     <CloseIcon fontSize="small" />
//                   </IconButton>
//                 </Tooltip>
//                 <Tooltip title="Save">
//                   <IconButton size="small" onClick={handleSaveEdit}>
//                     <CheckIcon fontSize="small" />
//                   </IconButton>
//                 </Tooltip>
//               </Box>
//             </Stack>
//           ) : (
//             <>
//               {message?.replyTo && (
//                 <Box
//                   sx={{
//                     mb: 0.75,
//                     px: 1,
//                     py: 0.5,
//                     borderLeft: isOwn ? "3px solid rgba(255,255,255,0.5)" : "3px solid #6366f1",
//                     borderRadius: 1,
//                     backgroundColor: isOwn ? "rgba(255,255,255,0.12)" : "rgba(99,102,241,0.06)",
//                   }}
//                 >
//                   <Typography
//                     variant="caption"
//                     fontWeight={700}
//                     noWrap
//                     sx={{ color: isOwn ? "rgba(255,255,255,0.85)" : "#6366f1" }}
//                   >
//                     {message.replyTo.senderName || "Unknown"}
//                   </Typography>
//                   <Typography
//                     variant="caption"
//                     display="block"
//                     noWrap
//                     sx={{ color: isOwn ? "rgba(255,255,255,0.6)" : "#94a3b8" }}
//                   >
//                     {message.replyTo.text || ""}
//                   </Typography>
//                 </Box>
//               )}
//               <Typography
//                 variant="body2"
//                 sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
//               >
//                 {renderRichText(message?.text || "")}
//               </Typography>

//               {normalizedAttachments.length > 0 && (
//                 <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 1 }}>
//                   {normalizedAttachments.map((att, idx) => {
//                     const url = att?.url;
//                     const name = att?.name || "Attachment";
//                     const isImg = !!url && isImageUrl(url);

//                     if (isImg) {
//                       const imageIdx = imageAttachments.findIndex((x) => String(x?.url) === String(url));
//                       return (
//                         <Box
//                           key={`${url}-${idx}`}
//                           sx={{
//                             width: 140,
//                             height: 92,
//                             borderRadius: 2,
//                             overflow: "hidden",
//                             border: "1px solid var(--color-border)",
//                             backgroundColor: "var(--color-surface-muted)",
//                             cursor: "pointer",
//                             position: "relative",
//                             "&:hover .img-download-btn": { opacity: 1 },
//                             "&:hover": { boxShadow: "0 10px 22px var(--color-black-alpha-12)" },
//                           }}
//                           title={name}
//                         >
//                           <Box
//                             component="img"
//                             src={String(url)}
//                             alt={name}
//                             onClick={() => {
//                               setViewerIndex(Math.max(0, imageIdx));
//                               setViewerOpen(true);
//                             }}
//                             sx={{ width: "100%", height: "100%", objectFit: "cover" }}
//                           />
//                           <IconButton
//                             className="img-download-btn"
//                             size="small"
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               handleDownload(url, name);
//                             }}
//                             sx={{
//                               position: "absolute",
//                               bottom: 4,
//                               right: 4,
//                               opacity: 0,
//                               transition: "opacity 150ms",
//                               backgroundColor: "rgba(0,0,0,0.5)",
//                               color: "#fff",
//                               width: 24,
//                               height: 24,
//                               "&:hover": { backgroundColor: "rgba(0,0,0,0.7)" },
//                             }}
//                           >
//                             <DownloadIcon sx={{ fontSize: 14 }} />
//                           </IconButton>
//                         </Box>
//                       );
//                     }

//                     const Icon = getFileIcon(url);
//                     return (
//                       <Box
//                         key={`${name}-${idx}`}
//                         onClick={() => openFileInNewTab(url)}
//                         sx={{
//                           width: "min(320px, 100%)",
//                           borderRadius: 2,
//                           border: "1px solid var(--color-border)",
//                           backgroundColor: "var(--color-surface)",
//                           px: 1.25,
//                           py: 1,
//                           display: "flex",
//                           alignItems: "center",
//                           gap: 1,
//                           cursor: url ? "pointer" : "default",
//                           "&:hover": url ? { backgroundColor: "var(--color-violet-alpha-8)" } : undefined,
//                         }}
//                         title={name}
//                       >
//                         <Box
//                           sx={{
//                             width: 38,
//                             height: 38,
//                             borderRadius: 2,
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             border: "1px solid var(--color-border)",
//                             backgroundColor: "var(--color-surface-muted)",
//                             flex: "0 0 auto",
//                             color: "var(--color-text-secondary)",
//                           }}
//                         >
//                           <Icon fontSize="small" />
//                         </Box>
//                         <Box sx={{ minWidth: 0, flex: 1 }}>
//                           <Typography variant="body2" fontWeight={800} noWrap>
//                             {name}
//                           </Typography>
//                           <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
//                             {getExt(url) ? getExt(url).toUpperCase() : "FILE"}
//                           </Typography>
//                         </Box>
//                         {url && (
//                           <Box sx={{ display: "flex", gap: 0.25 }}>
//                             <IconButton
//                               size="small"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 handleDownload(url, name);
//                               }}
//                               title="Download"
//                             >
//                               <DownloadIcon fontSize="inherit" />
//                             </IconButton>
//                             <IconButton
//                               size="small"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 openFileInNewTab(url);
//                               }}
//                               title="Open in new tab"
//                             >
//                               <OpenInNewIcon fontSize="inherit" />
//                             </IconButton>
//                           </Box>
//                         )}
//                       </Box>
//                     );
//                   })}
//                 </Box>
//               )}

//               {canShowActionBar && (
//                 <Box
//                   className="chat-actions"
//                   sx={{
//                     position: "absolute",
//                     top: -14,
//                     right: 8,
//                     display: "flex",
//                     gap: 0.25,
//                     opacity: 0,
//                     transform: "translateY(4px)",
//                     transition: "all 160ms cubic-bezier(0.4,0,0.2,1)",
//                     backgroundColor: "#fff",
//                     border: "1px solid rgba(0,0,0,0.08)",
//                     borderRadius: 2,
//                     boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
//                     px: 0.4,
//                     py: 0.25,
//                   }}
//                 >
//                   {!!onReply && (
//                     <Tooltip title="Reply">
//                       <IconButton size="small" onClick={() => onReply?.(message)}>
//                         <ReplyIcon fontSize="inherit" />
//                       </IconButton>
//                     </Tooltip>
//                   )}
//                   <Tooltip title={copied ? "Copied!" : "Copy"}>
//                     <IconButton size="small" onClick={handleCopy}>
//                       <ContentCopyIcon fontSize="inherit" sx={{ color: copied ? "#22c55e" : undefined }} />
//                     </IconButton>
//                   </Tooltip>
//                   <Box sx={{ position: "relative", display: "inline-flex" }}>
//                     <Tooltip title="React">
//                       <IconButton size="small" onClick={() => setShowEmojiPicker((p) => !p)}>
//                         <Typography sx={{ fontSize: 14, lineHeight: 1 }}>{"\u{1F600}"}</Typography>
//                       </IconButton>
//                     </Tooltip>
//                     {showEmojiPicker && (
//                       <Box
//                         sx={{
//                           position: "absolute",
//                           top: -4,
//                           [isOwn ? "right" : "left"]: 0,
//                           transform: "translateY(-100%)",
//                           display: "flex",
//                           gap: 0.25,
//                           backgroundColor: "#fff",
//                           border: "1px solid rgba(0,0,0,0.08)",
//                           borderRadius: 99,
//                           boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
//                           px: 0.5,
//                           py: 0.3,
//                           zIndex: 10,
//                         }}
//                       >
//                         {QUICK_EMOJIS.map((e) => (
//                           <Box
//                             key={e}
//                             onClick={() => toggleReaction(e)}
//                             sx={{
//                               cursor: "pointer",
//                               fontSize: 18,
//                               px: 0.3,
//                               borderRadius: 1,
//                               "&:hover": { backgroundColor: "rgba(0,0,0,0.05)", transform: "scale(1.25)" },
//                               transition: "transform 120ms",
//                             }}
//                           >
//                             {e}
//                           </Box>
//                         ))}
//                       </Box>
//                     )}
//                   </Box>
//                   {!!onPin && (
//                     <Tooltip title={isPinned ? "Unpin" : "Pin"}>
//                       <IconButton size="small" onClick={() => onPin?.(message)}>
//                         <PushPinOutlinedIcon fontSize="inherit" sx={{ color: isPinned ? "#6366f1" : undefined }} />
//                       </IconButton>
//                     </Tooltip>
//                   )}
//                   {!!onForward && (
//                     <Tooltip title="Forward">
//                       <IconButton size="small" onClick={() => onForward?.(message)}>
//                         <ForwardOutlinedIcon fontSize="inherit" />
//                       </IconButton>
//                     </Tooltip>
//                   )}
//                   {canEdit && (
//                     <>
//                       <Tooltip title="Edit">
//                         <IconButton size="small" onClick={handleStartEdit}>
//                           <EditOutlinedIcon fontSize="inherit" />
//                         </IconButton>
//                       </Tooltip>
//                       <Tooltip title="Delete">
//                         <IconButton
//                           size="small"
//                           color="error"
//                           onClick={() => onDelete?.(message)}
//                         >
//                           <DeleteOutlineIcon fontSize="inherit" />
//                         </IconButton>
//                       </Tooltip>
//                     </>
//                   )}
//                 </Box>
//               )}
//             </>
//           )}
//         </Box>

//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: isOwn ? "flex-end" : "flex-start",
//             alignItems: "center",
//             gap: 0.5,
//             px: 0.75,
//             mt: 0.3,
//           }}
//         >
//           {isPinned && (
//             <PushPinOutlinedIcon sx={{ fontSize: 12, color: "#6366f1" }} />
//           )}
//           <Typography
//             sx={{ color: "#b0b8c4", fontSize: "0.65rem", fontWeight: 400 }}
//           >
//             {formatTime(createdAt)}
//           </Typography>
//           {edited && (
//             <Typography
//               sx={{ color: "#b0b8c4", fontSize: "0.65rem", fontStyle: "italic" }}
//             >
//               edited
//             </Typography>
//           )}
//           {statusIcon}
//         </Box>

//         {/* Emoji reactions */}
//         {Object.keys(reactions).length > 0 && (
//           <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", px: 0.5, mt: 0.25, justifyContent: isOwn ? "flex-end" : "flex-start" }}>
//             {Object.entries(reactions).map(([emoji, users]) => (
//               <Box
//                 key={emoji}
//                 onClick={() => toggleReaction(emoji)}
//                 sx={{
//                   display: "inline-flex",
//                   alignItems: "center",
//                   gap: 0.3,
//                   px: 0.6,
//                   py: 0.15,
//                   borderRadius: 99,
//                   border: users.includes(String(loggedInUserId || "me"))
//                     ? "1px solid rgba(99,102,241,0.4)"
//                     : "1px solid rgba(0,0,0,0.08)",
//                   backgroundColor: users.includes(String(loggedInUserId || "me"))
//                     ? "rgba(99,102,241,0.08)"
//                     : "#fff",
//                   cursor: "pointer",
//                   fontSize: "0.75rem",
//                   "&:hover": { backgroundColor: "rgba(99,102,241,0.1)" },
//                 }}
//               >
//                 <span>{emoji}</span>
//                 {users.length > 1 && (
//                   <Typography sx={{ fontSize: "0.6rem", color: "#64748b", fontWeight: 600 }}>
//                     {users.length}
//                   </Typography>
//                 )}
//               </Box>
//             ))}
//           </Box>
//         )}
//       </Box>

//       {/* {isOwn && (
//         <Box display="flex" justifyContent="center" alignItems="flex-end" pb={2.5}>
//           <Avatar
//             sx={{
//               width: 30,
//               height: 30,
//               background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
//               color: "#fff",
//               fontSize: 12,
//               fontWeight: 700,
//             }}
//           >
//             Y
//           </Avatar>
//         </Box>
//       )} */}

//       <ImageViewerDialog
//         open={viewerOpen}
//         images={imageAttachments.map((img) => ({
//           ...img,
//           senderName: message?.senderName,
//           messageText: message?.text,
//           createdAt: message?.createdAt,
//         }))}
//         initialIndex={viewerIndex}
//         onClose={() => setViewerOpen(false)}
//       />
//     </Box>
//   );
// }


import {
  Avatar,
  Box,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ForwardOutlinedIcon from "@mui/icons-material/ForwardOutlined";
import ReplyIcon from "@mui/icons-material/Reply";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import AndroidOutlinedIcon from "@mui/icons-material/AndroidOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import { formatTime, isWithinMinutes } from "./chatUtils";
import { useCallback, useMemo, useRef, useState } from "react";
import ImageViewerDialog from "./ImageViewerDialog";

const IMAGE_EXTS = ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "avif"];

const stripQuery = (url) => String(url || "").split("?")[0].split("#")[0];

const getExt = (url) => {
  const raw = stripQuery(url);
  const name = raw.split("/").pop() || "";
  const parts = name.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
};

const isImageUrl = (url) => IMAGE_EXTS.includes(getExt(url));

const getFileNameFromUrl = (url) => {
  if (!url) return "";
  try {
    const u = new URL(String(url), window.location.href);
    const name = u.pathname.split("/").pop() || "";
    return decodeURIComponent(name);
  } catch {
    const raw = stripQuery(url);
    return (raw.split("/").pop() || "").trim();
  }
};

const normalizeAttachment = (att) => {
  if (!att) return null;
  if (typeof att === "string") {
    const url = att;
    const name = getFileNameFromUrl(url) || String(att);
    return { url, name };
  }
  if (typeof att === "object") {
    const url = att.url || att.link || att.path || "";
    const name = att.name || getFileNameFromUrl(url) || "";
    return { url, name };
  }
  return null;
};

const getFileIcon = (url) => {
  const ext = getExt(url);
  if (ext === "pdf") return PictureAsPdfOutlinedIcon;
  if (["doc", "docx"].includes(ext)) return DescriptionOutlinedIcon;
  if (["xls", "xlsx", "csv"].includes(ext)) return InsertDriveFileOutlinedIcon;
  if (ext === "apk") return AndroidOutlinedIcon;
  return InsertDriveFileOutlinedIcon;
};

const isSafeUrl = (value) => /^https?:\/\//i.test(String(value || "")) || /^www\./i.test(String(value || ""));

// Extract first URL from message text for link preview card
const extractFirstUrl = (text) => {
  const match = String(text || "").match(/(https?:\/\/[^\s]+|www\.[^\s]+)/);
  if (!match) return null;
  const raw = match[0];
  const href = /^www\./i.test(raw) ? `https://${raw}` : raw;
  try {
    const url = new URL(href);
    return {
      href,
      domain: url.hostname.replace(/^www\./, ""),
      path: url.pathname !== "/" ? url.pathname.slice(0, 50) : "",
      favicon: `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=32`,
    };
  } catch {
    return null;
  }
};

const toHref = (value) => {
  const raw = String(value || "");
  if (/^www\./i.test(raw)) return `https://${raw}`;
  return raw;
};

// Highlight search matches within a plain text segment
const applyHighlight = (text, highlight, keyPrefix) => {
  if (!highlight || !text) return text;
  const q = highlight.trim().toLowerCase();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);
  return (
    <>
      {before}
      <Box key={`${keyPrefix}-hl`} component="mark" sx={{ backgroundColor: "#fde68a", color: "inherit", borderRadius: 0.5, px: 0.2 }}>{match}</Box>
      {after}
    </>
  );
};

const renderRichText = (text, highlight) => {
  const raw = String(text || "");
  if (!raw) return null;
  const re = /(https?:\/\/[^\s]+|www\.[^\s]+|@\w+)/g;
  const parts = raw.split(re);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("@")) {
      return (
        <Box
          key={`m-${idx}`}
          component="span"
          sx={{ color: "#6366f1", fontWeight: 700, backgroundColor: "rgba(99,102,241,0.08)", px: 0.4, borderRadius: 0.5 }}
        >
          {applyHighlight(part, highlight, `m-${idx}`)}
        </Box>
      );
    }
    if (isSafeUrl(part)) {
      const href = toHref(part);
      return (
        <Box
          key={`l-${idx}`}
          component="a"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            color: "#6366f1",
            textDecoration: "none",
            fontWeight: 600,
            "&:hover": { color: "#4f46e5", textDecoration: "underline" },
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </Box>
      );
    }
    return <Box key={`t-${idx}`} component="span">{applyHighlight(part, highlight, `t-${idx}`)}</Box>;
  });
};

const QUICK_EMOJIS = ["\u{1F44D}", "\u{2764}\u{FE0F}", "\u{1F602}", "\u{1F62E}", "\u{1F622}", "\u{1F525}"];

export default function MessageBubble({
  message,
  isOwn,
  isFirstInGroup = true,
  isLastInGroup = true,
  highlightText = "",
  canEditOrDelete,
  onEdit,
  onDelete,
  onForward,
  onReply,
  onPin,
  onScrollToMessage,
  onRetry,
  isPinned,
  loggedInUserId,
  reactions: reactionsProp,
  onToggleReaction,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(message?.text || "");
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [contextMenu, setContextMenu] = useState(null); // { mouseX, mouseY } or null
  const [textExpanded, setTextExpanded] = useState(false);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const touchStartRef = useRef(null);

  // Swipe-to-reply (mobile)
  const handleTouchStart = useCallback((e) => {
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, time: Date.now() };
    setSwipeOffset(0);
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!touchStartRef.current) return;
    const dx = e.touches[0].clientX - touchStartRef.current.x;
    const dy = Math.abs(e.touches[0].clientY - touchStartRef.current.y);
    // Only horizontal swipe, ignore vertical scroll
    if (dy > 30) { touchStartRef.current = null; setSwipeOffset(0); return; }
    if (dx > 0) setSwipeOffset(Math.min(dx, 80)); // cap at 80px
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (swipeOffset > 50 && onReply) {
      onReply(message);
    }
    setSwipeOffset(0);
    touchStartRef.current = null;
  }, [swipeOffset, onReply, message]);

  // Use shared reactions from provider (synced via socket)
  const reactions = reactionsProp || {};
  const toggleReaction = (emoji) => {
    if (onToggleReaction) {
      onToggleReaction(emoji);
    }
    setShowEmojiPicker(false);
  };

  const statusIcon = useMemo(() => {
    if (!isOwn) return null;
    if (message?.pending) return <AccessTimeIcon aria-label="Sending" sx={{ fontSize: 14, color: "#94a3b8" }} />;
    if (message?.failed) return <ErrorOutlineIcon aria-label="Failed to send" sx={{ fontSize: 14, color: "#ef4444" }} />;
    const seenBy = Array.isArray(message?.seenBy) ? message.seenBy : [];
    const extractId = (s) => {
      if (s == null) return "";
      if (typeof s === "string") return s;
      if (typeof s === "object") return String(s.userId ?? s._id ?? s.id ?? "");
      return String(s);
    };
    const myId = String(loggedInUserId ?? "");
    const seenByOther = seenBy.some((s) => {
      const uid = extractId(s);
      return uid && uid !== myId;
    });
    if (seenByOther) return <DoneAllIcon aria-label="Seen" sx={{ fontSize: 14, color: "#3b82f6" }} />;
    return <DoneAllIcon aria-label="Delivered" sx={{ fontSize: 14, color: "#94a3b8" }} />;
  }, [isOwn, loggedInUserId, message?.failed, message?.pending, message?.seenBy]);

  const [copied, setCopied] = useState(false);

  const createdAt = message?.createdAt;
  const edited = !!message?.isEdited || !!message?.editedAt;

  const canEdit = isOwn && canEditOrDelete && isWithinMinutes(createdAt, 5);
  const canShowActionBar = true; // Always show action bar (copy is always available)

  const handleCopy = () => {
    const text = message?.text || "";
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleDownload = (url, name) => {
    if (!url) return;
    const link = document.createElement("a");
    link.href = String(url);
    link.download = name || "download";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const attachments = useMemo(() => {
    if (!Array.isArray(message?.attachments)) return [];
    return message.attachments.filter(Boolean);
  }, [message?.attachments]);

  const normalizedAttachments = useMemo(() => {
    return attachments.map(normalizeAttachment).filter(Boolean);
  }, [attachments]);

  const imageAttachments = useMemo(() => {
    return normalizedAttachments.filter((a) => a?.url && isImageUrl(a.url));
  }, [normalizedAttachments]);

  const handleStartEdit = () => {
    setDraft(message?.text || "");
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraft(message?.text || "");
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    const next = (draft || "").trim();
    if (!next) return;
    onEdit?.(message, next, () => setIsEditing(false));
  };

  const openFileInNewTab = (url) => {
    if (!url) return;
    window.open(String(url), "_blank", "noopener,noreferrer");
  };

  return (
    <Box
      onTouchStart={onReply ? handleTouchStart : undefined}
      onTouchMove={onReply ? handleTouchMove : undefined}
      onTouchEnd={onReply ? handleTouchEnd : undefined}
      sx={{
        display: "flex",
        justifyContent: isOwn ? "flex-end" : "flex-start",
        alignItems: "flex-end",
        gap: 1,
        px: 1.5,
        mt: isFirstInGroup ? 1.5 : 0.25,
        position: "relative",
      }}
    >
      {/* Swipe reply indicator */}
      {swipeOffset > 10 && (
        <Box sx={{
          position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)",
          opacity: Math.min(swipeOffset / 50, 1),
          transition: swipeOffset === 0 ? "opacity 200ms" : "none",
        }}>
          <ReplyIcon sx={{ fontSize: 20, color: "#6366f1" }} />
        </Box>
      )}
      <Box sx={{
        maxWidth: { xs: "85%", md: "65%" }, position: "relative",
        transform: swipeOffset > 0 ? `translateX(${swipeOffset}px)` : "none",
        transition: swipeOffset === 0 ? "transform 200ms ease-out" : "none",
      }}>
        {/* Sender name — only for first message in a group */}
        {isFirstInGroup && (
          <Typography
            variant="caption"
            sx={{
              color: "#94a3b8",
              fontSize: "0.68rem",
              fontWeight: 500,
              pl: 0.75,
              display: "block",
              textAlign: isOwn ? "right" : "left",
              mb: 0.3,
            }}
          >
            {isOwn ? "You" : (message?.senderName || "Unknown")}
          </Typography>
        )}

        <Box
          onContextMenu={(e) => {
            e.preventDefault();
            setContextMenu(contextMenu ? null : { mouseX: e.clientX, mouseY: e.clientY });
          }}
          sx={{
            px: 1.5,
            py: 1,
            borderRadius: isOwn ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
            backgroundColor: isOwn
              ? "#6366f1"
              : "#f1f5f9",
            color: isOwn ? "#fff" : "#1e293b",
            position: "relative",
            transition: "all 140ms cubic-bezier(0.4,0,0.2,1)",
            "&:hover": {
              boxShadow: isOwn
                ? "0 4px 16px rgba(99,102,241,0.3)"
                : "0 4px 16px rgba(0,0,0,0.06)",
            },
            "&:hover .chat-actions": {
              opacity: canShowActionBar ? 1 : 0,
              transform: canShowActionBar ? "translateY(0)" : undefined,
            },
          }}
        >
          {isEditing ? (
            <Stack spacing={1}>
              <TextField
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                size="small"
                autoFocus
                multiline
                maxRows={4}
              />
              <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                <Tooltip title="Cancel">
                  <IconButton size="small" onClick={handleCancelEdit}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Save">
                  <IconButton size="small" onClick={handleSaveEdit}>
                    <CheckIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Stack>
          ) : (
            <>
              {message?.replyTo && (
                <Box
                  onClick={(e) => {
                    e.stopPropagation();
                    const replyId = message.replyTo?._id || message.replyTo?.id;
                    if (replyId && onScrollToMessage) onScrollToMessage(replyId);
                  }}
                  sx={{
                    mb: 0.75,
                    px: 1,
                    py: 0.5,
                    borderLeft: isOwn ? "3px solid rgba(255,255,255,0.5)" : "3px solid #6366f1",
                    borderRadius: 1,
                    backgroundColor: isOwn ? "rgba(255,255,255,0.12)" : "rgba(99,102,241,0.06)",
                    cursor: onScrollToMessage ? "pointer" : "default",
                    transition: "background 150ms",
                    "&:hover": onScrollToMessage ? { backgroundColor: isOwn ? "rgba(255,255,255,0.2)" : "rgba(99,102,241,0.12)" } : {},
                  }}
                >
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    noWrap
                    sx={{ color: isOwn ? "rgba(255,255,255,0.85)" : "#6366f1" }}
                  >
                    {message.replyTo.senderName || "Unknown"}
                  </Typography>
                  <Typography
                    variant="caption"
                    display="block"
                    noWrap
                    sx={{ color: isOwn ? "rgba(255,255,255,0.6)" : "#94a3b8" }}
                  >
                    {message.replyTo.text || ""}
                  </Typography>
                </Box>
              )}
              {(() => {
                const TEXT_LIMIT = 300;
                const fullText = message?.text || "";
                const isLong = fullText.length > TEXT_LIMIT;
                const displayText = isLong && !textExpanded ? fullText.slice(0, TEXT_LIMIT) + "..." : fullText;
                return (
                  <>
                    <Typography
                      variant="body2"
                      sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
                    >
                      {renderRichText(displayText, highlightText)}
                    </Typography>
                    {isLong && (
                      <Typography
                        component="span"
                        onClick={(e) => { e.stopPropagation(); setTextExpanded((p) => !p); }}
                        sx={{
                          display: "inline-block",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          color: isOwn ? "rgba(255,255,255,0.7)" : "#6366f1",
                          cursor: "pointer",
                          mt: 0.5,
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        {textExpanded ? "Show less" : "Show more"}
                      </Typography>
                    )}
                  </>
                );
              })()}

              {/* Link preview card */}
              {(() => {
                const linkInfo = extractFirstUrl(message?.text);
                if (!linkInfo) return null;
                return (
                  <Box
                    component="a"
                    href={linkInfo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    sx={{
                      display: "flex", alignItems: "center", gap: 1.25, mt: 1, p: 1,
                      borderRadius: 1.5, backgroundColor: isOwn ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.03)",
                      border: isOwn ? "1px solid rgba(255,255,255,0.15)" : "1px solid rgba(0,0,0,0.06)",
                      textDecoration: "none", transition: "background 150ms",
                      "&:hover": { backgroundColor: isOwn ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.06)" },
                    }}
                  >
                    <Box component="img" src={linkInfo.favicon} alt="" sx={{ width: 20, height: 20, borderRadius: 0.5, flexShrink: 0 }} onError={(e) => { e.target.style.display = "none"; }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: isOwn ? "#fff" : "#1e293b", lineHeight: 1.3 }} noWrap>
                        {linkInfo.domain}
                      </Typography>
                      {linkInfo.path && (
                        <Typography sx={{ fontSize: "0.68rem", color: isOwn ? "rgba(255,255,255,0.6)" : "#94a3b8", lineHeight: 1.2 }} noWrap>
                          {linkInfo.path}
                        </Typography>
                      )}
                    </Box>
                    <OpenInNewIcon sx={{ fontSize: 14, color: isOwn ? "rgba(255,255,255,0.5)" : "#94a3b8", flexShrink: 0, ml: "auto" }} />
                  </Box>
                );
              })()}

              {normalizedAttachments.length > 0 && (
                <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {normalizedAttachments.map((att, idx) => {
                    const url = att?.url;
                    const name = att?.name || "Attachment";
                    const isImg = !!url && isImageUrl(url);

                    if (isImg) {
                      const imageIdx = imageAttachments.findIndex((x) => String(x?.url) === String(url));
                      return (
                        <Box
                          key={`${url}-${idx}`}
                          sx={{
                            width: 140,
                            height: 92,
                            borderRadius: 2,
                            overflow: "hidden",
                            border: "1px solid var(--color-border)",
                            backgroundColor: "var(--color-surface-muted)",
                            cursor: "pointer",
                            position: "relative",
                            "&:hover .img-download-btn": { opacity: 1 },
                            "&:hover": { boxShadow: "0 10px 22px var(--color-black-alpha-12)" },
                          }}
                          title={name}
                        >
                          <Box
                            component="img"
                            src={String(url)}
                            alt={name}
                            onClick={() => {
                              setViewerIndex(Math.max(0, imageIdx));
                              setViewerOpen(true);
                            }}
                            sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                          <IconButton
                            className="img-download-btn"
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(url, name);
                            }}
                            sx={{
                              position: "absolute",
                              bottom: 4,
                              right: 4,
                              opacity: 0,
                              transition: "opacity 150ms",
                              backgroundColor: "rgba(0,0,0,0.5)",
                              color: "#fff",
                              width: 24,
                              height: 24,
                              "&:hover": { backgroundColor: "rgba(0,0,0,0.7)" },
                            }}
                          >
                            <DownloadIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Box>
                      );
                    }

                    const Icon = getFileIcon(url);
                    return (
                      <Box
                        key={`${name}-${idx}`}
                        onClick={() => openFileInNewTab(url)}
                        sx={{
                          width: "min(320px, 100%)",
                          borderRadius: 2,
                          border: "1px solid var(--color-border)",
                          backgroundColor: "var(--color-surface)",
                          px: 1.25,
                          py: 1,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          cursor: url ? "pointer" : "default",
                          "&:hover": url ? { backgroundColor: "var(--color-violet-alpha-8)" } : undefined,
                        }}
                        title={name}
                      >
                        <Box
                          sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "1px solid var(--color-border)",
                            backgroundColor: "var(--color-surface-muted)",
                            flex: "0 0 auto",
                            color: "var(--color-text-secondary)",
                          }}
                        >
                          <Icon fontSize="small" />
                        </Box>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="body2" fontWeight={800} noWrap>
                            {name}
                          </Typography>
                          <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
                            {getExt(url) ? getExt(url).toUpperCase() : "FILE"}
                          </Typography>
                        </Box>
                        {url && (
                          <Box sx={{ display: "flex", gap: 0.25 }}>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(url, name);
                              }}
                              title="Download"
                            >
                              <DownloadIcon fontSize="inherit" />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                openFileInNewTab(url);
                              }}
                              title="Open in new tab"
                            >
                              <OpenInNewIcon fontSize="inherit" />
                            </IconButton>
                          </Box>
                        )}
                      </Box>
                    );
                  })}
                </Box>
              )}

              {canShowActionBar && (
                <Box
                  className="chat-actions"
                  sx={{
                    position: "absolute",
                    top: -14,
                    right: 8,
                    display: "flex",
                    gap: 0.25,
                    opacity: 0,
                    transform: "translateY(4px)",
                    transition: "all 160ms cubic-bezier(0.4,0,0.2,1)",
                    backgroundColor: "#fff",
                    border: "1px solid rgba(0,0,0,0.08)",
                    borderRadius: 2,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    px: 0.4,
                    py: 0.25,
                  }}
                >
                  {!!onReply && (
                    <Tooltip title="Reply">
                      <IconButton size="small" onClick={() => onReply?.(message)}>
                        <ReplyIcon fontSize="inherit" />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title={copied ? "Copied!" : "Copy"}>
                    <IconButton size="small" onClick={handleCopy}>
                      <ContentCopyIcon fontSize="inherit" sx={{ color: copied ? "#22c55e" : undefined }} />
                    </IconButton>
                  </Tooltip>
                  <Box sx={{ position: "relative", display: "inline-flex" }}>
                    <Tooltip title="React">
                      <IconButton size="small" onClick={() => setShowEmojiPicker((p) => !p)}>
                        <Typography sx={{ fontSize: 14, lineHeight: 1 }}>{"\u{1F600}"}</Typography>
                      </IconButton>
                    </Tooltip>
                    {showEmojiPicker && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: -4,
                          [isOwn ? "right" : "left"]: 0,
                          transform: "translateY(-100%)",
                          display: "flex",
                          gap: 0.25,
                          backgroundColor: "#fff",
                          border: "1px solid rgba(0,0,0,0.08)",
                          borderRadius: 99,
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                          px: 0.5,
                          py: 0.3,
                          zIndex: 10,
                        }}
                      >
                        {QUICK_EMOJIS.map((e) => (
                          <Box
                            key={e}
                            onClick={() => toggleReaction(e)}
                            sx={{
                              cursor: "pointer",
                              fontSize: 18,
                              px: 0.3,
                              borderRadius: 1,
                              "&:hover": { backgroundColor: "rgba(0,0,0,0.05)", transform: "scale(1.25)" },
                              transition: "transform 120ms",
                            }}
                          >
                            {e}
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Box>
                  {!!onPin && (
                    <Tooltip title={isPinned ? "Unpin" : "Pin"}>
                      <IconButton size="small" onClick={() => onPin?.(message)}>
                        <PushPinOutlinedIcon fontSize="inherit" sx={{ color: isPinned ? "#6366f1" : undefined }} />
                      </IconButton>
                    </Tooltip>
                  )}
                  {!!onForward && (
                    <Tooltip title="Forward">
                      <IconButton size="small" onClick={() => onForward?.(message)}>
                        <ForwardOutlinedIcon fontSize="inherit" />
                      </IconButton>
                    </Tooltip>
                  )}
                  {canEdit && (
                    <>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={handleStartEdit}>
                          <EditOutlinedIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => onDelete?.(message)}
                        >
                          <DeleteOutlineIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                </Box>
              )}
            </>
          )}
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: isOwn ? "flex-end" : "flex-start",
            alignItems: "center",
            gap: 0.5,
            px: 0.75,
            mt: 0.3,
          }}
        >
          {isPinned && (
            <PushPinOutlinedIcon sx={{ fontSize: 12, color: "#6366f1" }} />
          )}
          <Typography
            sx={{ color: "#b0b8c4", fontSize: "0.65rem", fontWeight: 400 }}
          >
            {formatTime(createdAt)}
          </Typography>
          {edited && (
            <Typography
              sx={{ color: "#b0b8c4", fontSize: "0.65rem", fontStyle: "italic" }}
            >
              edited
            </Typography>
          )}
          {statusIcon}
          {message?.failed && onRetry && (
            <Typography
              component="span"
              onClick={(e) => { e.stopPropagation(); onRetry(); }}
              sx={{ fontSize: "0.65rem", color: "#ef4444", fontWeight: 600, cursor: "pointer", ml: 0.5, "&:hover": { textDecoration: "underline" } }}
            >
              Retry
            </Typography>
          )}
        </Box>

        {/* Emoji reactions */}
        {Object.keys(reactions).length > 0 && (
          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", px: 0.5, mt: 0.25, justifyContent: isOwn ? "flex-end" : "flex-start" }}>
            {Object.entries(reactions).map(([emoji, users]) => {
              const userList = Array.isArray(users) ? users : [];
              const isMine = userList.includes(String(loggedInUserId || "me"));
              // Build tooltip showing who reacted
              const names = userList.map((uid) => {
                if (String(uid) === String(loggedInUserId)) return "You";
                // Try to find name from message context or fall back to ID
                return uid;
              });
              const tooltipText = names.length <= 3
                ? names.join(", ")
                : `${names.slice(0, 3).join(", ")} +${names.length - 3} more`;
              return (
                <Tooltip key={emoji} title={tooltipText} arrow placement="top">
                  <Box
                    onClick={() => toggleReaction(emoji)}
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.3,
                      px: 0.6,
                      py: 0.15,
                      borderRadius: 99,
                      border: isMine
                        ? "1px solid rgba(99,102,241,0.4)"
                        : "1px solid rgba(0,0,0,0.08)",
                      backgroundColor: isMine
                        ? "rgba(99,102,241,0.08)"
                        : "#fff",
                      cursor: "pointer",
                      fontSize: "0.75rem",
                      "&:hover": { backgroundColor: "rgba(99,102,241,0.1)" },
                    }}
                  >
                    <span>{emoji}</span>
                    <Typography sx={{ fontSize: "0.6rem", color: "#64748b", fontWeight: 600 }}>
                      {userList.length}
                    </Typography>
                  </Box>
                </Tooltip>
              );
            })}
          </Box>
        )}
      </Box>

      {/* {isOwn && (
        <Box display="flex" justifyContent="center" alignItems="flex-end" pb={2.5}>
          <Avatar
            sx={{
              width: 30,
              height: 30,
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
              color: "#fff",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            Y
          </Avatar>
        </Box>
      )} */}

      {/* Right-click context menu */}
      <Menu
        open={!!contextMenu}
        onClose={() => setContextMenu(null)}
        anchorReference="anchorPosition"
        anchorPosition={contextMenu ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined}
        PaperProps={{ sx: { borderRadius: 2, minWidth: 160, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" } }}
      >
        {!!onReply && (
          <MenuItem dense onClick={() => { onReply(message); setContextMenu(null); }}>
            <ListItemIcon><ReplyIcon fontSize="small" /></ListItemIcon>
            <ListItemText>Reply</ListItemText>
          </MenuItem>
        )}
        <MenuItem dense onClick={() => { handleCopy(); setContextMenu(null); }}>
          <ListItemIcon><ContentCopyIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Copy</ListItemText>
        </MenuItem>
        {!!onForward && (
          <MenuItem dense onClick={() => { onForward(message); setContextMenu(null); }}>
            <ListItemIcon><ForwardOutlinedIcon fontSize="small" /></ListItemIcon>
            <ListItemText>Forward</ListItemText>
          </MenuItem>
        )}
        {!!onPin && (
          <MenuItem dense onClick={() => { onPin(message); setContextMenu(null); }}>
            <ListItemIcon><PushPinOutlinedIcon fontSize="small" /></ListItemIcon>
            <ListItemText>{isPinned ? "Unpin" : "Pin"}</ListItemText>
          </MenuItem>
        )}
        {canEdit && (
          <MenuItem dense onClick={() => { handleStartEdit(); setContextMenu(null); }}>
            <ListItemIcon><EditOutlinedIcon fontSize="small" /></ListItemIcon>
            <ListItemText>Edit</ListItemText>
          </MenuItem>
        )}
        {canEdit && (
          <MenuItem dense onClick={() => { onDelete?.(message); setContextMenu(null); }} sx={{ color: "#ef4444" }}>
            <ListItemIcon><DeleteOutlineIcon fontSize="small" sx={{ color: "#ef4444" }} /></ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        )}
      </Menu>

      <ImageViewerDialog
        open={viewerOpen}
        images={imageAttachments.map((img) => ({
          ...img,
          senderName: message?.senderName,
          messageText: message?.text,
          createdAt: message?.createdAt,
        }))}
        initialIndex={viewerIndex}
        onClose={() => setViewerOpen(false)}
      />
    </Box>
  );
}

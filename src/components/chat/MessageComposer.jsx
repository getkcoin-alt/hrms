



// import { Avatar, Box, Button, CircularProgress, InputAdornment, Paper, Popper, IconButton, Stack, TextField, Tooltip, Typography } from "@mui/material";
// import AttachFileIcon from "@mui/icons-material/AttachFile";
// import SendIcon from "@mui/icons-material/Send";
// import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
// import CloseIcon from "@mui/icons-material/Close";
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { chatService } from "../../api";

// export default function MessageComposer({
//   disabled,
//   conversationId,
//   onSend,
//   replyTarget,
//   onCancelReply,
//   onTyping,
// }) {
//   const draftKey = conversationId ? `hrms-chat:draft:${conversationId}` : "";
//   const [text, setText] = useState(() => {
//     if (!draftKey) return "";
//     try { return localStorage.getItem(draftKey) || ""; } catch { return ""; }
//   });
//   const [files, setFiles] = useState([]);
//   const fileInputRef = useRef(null);
//   const inputAnchorRef = useRef(null);
//   const draftTimerRef = useRef(null);
//   const typingTimerRef = useRef(null);

//   const [mentionOpen, setMentionOpen] = useState(false);
//   const [mentionLoading, setMentionLoading] = useState(false);
//   const [mentionResults, setMentionResults] = useState([]);
//   const [mentionQuery, setMentionQuery] = useState("");

//   // Save draft to localStorage (debounced)
//   useEffect(() => {
//     if (!draftKey) return;
//     clearTimeout(draftTimerRef.current);
//     draftTimerRef.current = setTimeout(() => {
//       try {
//         if (text) localStorage.setItem(draftKey, text);
//         else localStorage.removeItem(draftKey);
//       } catch { /* ignore */ }
//     }, 400);
//     return () => clearTimeout(draftTimerRef.current);
//   }, [text, draftKey]);

//   const canSend = useMemo(() => {
//     return !disabled && ((text || "").trim().length > 0 || files.length > 0);
//   }, [disabled, files.length, text]);

//   useEffect(() => {
//     // Load draft for new conversation
//     let draft = "";
//     const key = conversationId ? `hrms-chat:draft:${conversationId}` : "";
//     try { draft = key ? localStorage.getItem(key) || "" : ""; } catch { /* */ }
//     setText(draft);
//     setFiles([]);
//     setMentionOpen(false);
//     setMentionQuery("");
//     setMentionResults([]);
//   }, [conversationId]);

//   const handlePickFiles = () => {
//     if (disabled) return;
//     fileInputRef.current?.click();
//   };

//   const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB per file

//   const handleFilesSelected = (e) => {
//     const picked = Array.from(e.target.files || []);
//     if (picked.length) {
//       const valid = picked.filter((f) => {
//         if (f.size > MAX_FILE_SIZE) {
//           console.warn(`[CHAT] File "${f.name}" skipped: exceeds 10MB limit`);
//           return false;
//         }
//         return true;
//       });
//       if (valid.length) {
//         setFiles((prev) => {
//           const remaining = Math.max(0, 5 - prev.length);
//           if (remaining <= 0) return prev;
//           return [...prev, ...valid.slice(0, remaining)];
//         });
//       }
//     }
//     e.target.value = "";
//   };

//   const removeFileAt = (idx) => {
//     setFiles((prev) => prev.filter((_, i) => i !== idx));
//   };

//   const handleSend = async () => {
//     if (!canSend) return;
//     const payload = {
//       text: (text || "").trim(),
//       files,
//     };
//     const ok = await onSend?.(payload);
//     if (ok !== false) {
//       setText("");
//       setFiles([]);
//       // Clear draft
//       try { if (draftKey) localStorage.removeItem(draftKey); } catch { /* */ }
//     }
//   };

//   // Emit typing indicator (debounced, fires at most once per 2s)
//   const emitTyping = useCallback(() => {
//     if (!onTyping || disabled) return;
//     if (typingTimerRef.current) return; // throttled
//     onTyping();
//     typingTimerRef.current = setTimeout(() => { typingTimerRef.current = null; }, 2000);
//   }, [disabled, onTyping]);

//   const findMentionQuery = useCallback((value) => {
//     const raw = String(value || "");
//     const at = raw.lastIndexOf("@");
//     if (at === -1) return null;
//     const prev = raw[at - 1];
//     if (prev && !/\s/.test(prev)) return null;
//     const after = raw.slice(at + 1);
//     const token = after.split(/\s/)[0];
//     return { atIndex: at, token: token ?? "" };
//   }, []);

//   const fetchMentions = useCallback(async (q) => {
//     const query = (q || "").trim();
//     setMentionLoading(true);
//     try {
//       const res = await chatService.searchCompanyUsers(query);
//       const users = res?.data ?? [];
//       setMentionResults(Array.isArray(users) ? users : []);
//     } catch {
//       setMentionResults([]);
//     } finally {
//       setMentionLoading(false);
//     }
//   }, []);

//   const fetchMentionsRef = useRef(fetchMentions);
//   useEffect(() => { fetchMentionsRef.current = fetchMentions; }, [fetchMentions]);

//   const debouncedMentionSearch = useMemo(
//     () => debounce((...args) => fetchMentionsRef.current(...args), 250),
//     [],
//   );

//   useEffect(() => {
//     if (disabled) return;
//     const info = findMentionQuery(text);
//     if (!info) {
//       setMentionOpen(false);
//       setMentionQuery("");
//       return;
//     }
//     setMentionQuery(info.token || "");
//     setMentionOpen(true);
//     debouncedMentionSearch(info.token || "");
//     return () => debouncedMentionSearch.cancel?.();
//   }, [debouncedMentionSearch, disabled, findMentionQuery, text]);

//   const insertMention = (user) => {
//     const info = findMentionQuery(text);
//     if (!info) return;
//     const nameRaw = (user?.name || user?.email || "").trim();
//     const handle = (nameRaw.split(/\s+/)[0] || "user").replace(/[^\w]/g, "");
//     const before = text.slice(0, info.atIndex);
//     const after = text.slice(info.atIndex + 1 + (info.token || "").length);
//     const next = `${before}@${handle} ${after}`.replace(/\s{2,}/g, " ");
//     setText(next);
//     setMentionOpen(false);
//   };

//   return (
//     <Box
//       sx={{
//         p: 1.5,
//         borderTop: "1px solid rgba(0,0,0,0.06)",
//         backgroundColor: "#fafbfc",
//       }}
//     >
//       {replyTarget && (
//         <Box
//           sx={{
//             mb: 1,
//             px: 1.25,
//             py: 0.75,
//             display: "flex",
//             alignItems: "center",
//             gap: 1,
//             borderLeft: "3px solid #6366f1",
//             borderRadius: 1.5,
//             backgroundColor: "rgba(99,102,241,0.05)",
//           }}
//         >
//           <Box sx={{ flex: 1, minWidth: 0 }}>
//             <Typography
//               variant="caption"
//               noWrap
//               sx={{ fontWeight: 600, color: "#6366f1", fontSize: "0.75rem" }}
//             >
//               Replying to {replyTarget.senderName || "Unknown"}
//             </Typography>
//             <Typography
//               variant="caption"
//               display="block"
//               noWrap
//               sx={{ color: "#94a3b8", fontSize: "0.72rem" }}
//             >
//               {replyTarget.text || ""}
//             </Typography>
//           </Box>
//           <IconButton
//             size="small"
//             onClick={onCancelReply}
//             sx={{
//               p: 0.25,
//               color: "#94a3b8",
//               "&:hover": { color: "#ef4444", backgroundColor: "rgba(239,68,68,0.06)" },
//             }}
//           >
//             <CloseIcon sx={{ fontSize: 15 }} />
//           </IconButton>
//         </Box>
//       )}
//       {files.length > 0 && (
//         <Stack
//           direction="row"
//           spacing={1}
//           sx={{
//             mb: 1,
//             flexWrap: "wrap",
//             maxHeight: 96,
//             overflowY: "auto",
//             pr: 0.5,
//           }}
//         >
//           {files.map((file, idx) => (
//             <Box
//               key={`${file.name}-${idx}`}
//               sx={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: 0.5,
//                 px: 1,
//                 py: 0.6,
//                 borderRadius: 999,
//                 border: "1px solid var(--color-border)",
//                 backgroundColor: "var(--color-surface-muted)",
//                 maxWidth: "100%",
//               }}
//             >
//               <Typography
//                 variant="caption"
//                 noWrap
//                 title={file.name}
//                 sx={{ maxWidth: 220, color: "var(--color-text-secondary)" }}
//               >
//                 {file.name}
//               </Typography>
//               <IconButton size="small" onClick={() => removeFileAt(idx)} disabled={disabled}>
//                 <CloseIcon fontSize="inherit" />
//               </IconButton>
//             </Box>
//           ))}
//         </Stack>
//       )}

//       <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
//         <Tooltip title="Attach files">
//           <IconButton
//             onClick={handlePickFiles}
//             disabled={disabled}
//             sx={{
//               color: "#94a3b8",
//               "&:hover": { color: "#6366f1", backgroundColor: "rgba(99,102,241,0.06)" },
//             }}
//           >
//             <AttachFileIcon sx={{ fontSize: 20 }} />
//           </IconButton>
//         </Tooltip>
//         <input
//           ref={fileInputRef}
//           type="file"
//           multiple
//           hidden
//           onChange={handleFilesSelected}
//         />

//         <Box ref={inputAnchorRef} sx={{ flex: 1, position: "relative" }}>
//           <TextField
//             value={text}
//             onChange={(e) => { setText(e.target.value); emitTyping(); }}
//             placeholder="Type a message..."
//             fullWidth
//             multiline
//             maxRows={4}
//             size="small"
//             sx={{
//               "& .MuiOutlinedInput-root": {
//                 borderRadius: 3,
//                 backgroundColor: "#fff",
//                 fontSize: "0.875rem",
//                 "& fieldset": { borderColor: "rgba(0,0,0,0.08)" },
//                 "&:hover fieldset": { borderColor: "rgba(99,102,241,0.3)" },
//                 "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: 1.5 },
//               },
//             }}
//             InputProps={{
//               endAdornment: (
//                 <InputAdornment position="end">
//                   <IconButton size="small" sx={{ color: "#94a3b8", "&:hover": { color: "#6366f1" } }}>
//                     <SentimentSatisfiedAltIcon sx={{ fontSize: 20 }} />
//                   </IconButton>
//                 </InputAdornment>
//               ),
//             }}
//             onKeyDown={(e) => {
//               const hasFiles = files.length > 0;
//               const shouldSend = hasFiles
//                 ? e.key === "Enter" && e.shiftKey
//                 : e.key === "Enter" && !e.shiftKey;

//               if (shouldSend) {
//                 e.preventDefault();
//                 handleSend();
//               }
//               if (e.key === "Escape") {
//                 setMentionOpen(false);
//               }
//             }}
//             disabled={disabled}
//           />

//           <Popper
//             open={mentionOpen && !disabled}
//             anchorEl={inputAnchorRef.current}
//             placement="top-start"
//             disablePortal
//             style={{ zIndex: 1700, width: inputAnchorRef.current?.offsetWidth }}
//           >
//             <Paper
//               elevation={0}
//               sx={{
//                 mb: 1,
//                 border: "1px solid var(--color-border)",
//                 borderRadius: 2,
//                 overflow: "hidden",
//                 boxShadow: "0 14px 28px var(--color-black-alpha-12)",
//                 backgroundColor: "var(--color-surface)",
//               }}
//             >
//               <Box sx={{ px: 1.5, py: 1, borderBottom: "1px solid var(--color-border)" }}>
//                 <Typography variant="caption" fontWeight={800}>
//                   Mention{mentionQuery ? `: ${mentionQuery}` : ""}
//                 </Typography>
//               </Box>
//               <Box sx={{ maxHeight: 220, overflowY: "auto" }}>
//                 {mentionLoading ? (
//                   <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
//                     <CircularProgress size={16} />
//                     <Typography variant="body2">Loading…</Typography>
//                   </Box>
//                 ) : mentionResults.length ? (
//                   mentionResults.slice(0, 20).map((u) => (
//                     <Box
//                       key={u.userId}
//                       onClick={() => insertMention(u)}
//                       sx={{
//                         px: 1.5,
//                         py: 1,
//                         display: "flex",
//                         gap: 1,
//                         alignItems: "center",
//                         cursor: "pointer",
//                         borderBottom: "1px solid var(--color-border)",
//                         "&:hover": { backgroundColor: "var(--color-violet-alpha-8)" },
//                       }}
//                     >
//                       <Avatar
//                         src={u?.photo ? String(u.photo) : undefined}
//                         sx={{
//                           width: 28,
//                           height: 28,
//                           bgcolor: "var(--color-surface-muted)",
//                           color: "var(--color-text-secondary)",
//                           border: "1px solid var(--color-border)",
//                           fontWeight: 900,
//                           flex: "0 0 auto",
//                         }}
//                       >
//                         {(u?.name || "U")?.[0]?.toUpperCase?.() || "U"}
//                       </Avatar>
//                       <Box sx={{ minWidth: 0, flex: 1 }}>
//                         <Typography variant="body2" fontWeight={800} noWrap>
//                           {u.name}
//                         </Typography>
//                         <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
//                           {u.email}
//                         </Typography>
//                       </Box>
//                     </Box>
//                   ))
//                 ) : (
//                   <Box sx={{ px: 2, py: 1.5 }}>
//                     <Typography variant="body2" color="var(--color-text-secondary)">
//                       No suggestions
//                     </Typography>
//                   </Box>
//                 )}
//               </Box>
//             </Paper>
//           </Popper>
//         </Box>

//         <IconButton
//           onClick={handleSend}
//           disabled={!canSend}
//           sx={{
//             width: 40,
//             height: 40,
//             borderRadius: "50%",
//             background: canSend
//               ? "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"
//               : "rgba(0,0,0,0.06)",
//             color: canSend ? "#fff" : "#cbd5e1",
//             transition: "all 200ms ease",
//             "&:hover": canSend ? {
//               boxShadow: "0 4px 14px rgba(99,102,241,0.4)",
//               transform: "scale(1.05)",
//             } : {},
//             "&:disabled": {
//               background: "rgba(0,0,0,0.06)",
//               color: "#cbd5e1",
//             },
//           }}
//         >
//           <SendIcon sx={{ fontSize: 18 }} />
//         </IconButton>
//       </Box>
//     </Box>
//   );
// }

// function debounce(func, delay) {
//   let timeoutId;
//   function debounced(...args) {
//     clearTimeout(timeoutId);
//     timeoutId = setTimeout(() => func(...args), delay);
//   }
//   debounced.cancel = () => clearTimeout(timeoutId);
//   return debounced;
// }






import { Avatar, Box, Button, CircularProgress, InputAdornment, Paper, Popper, IconButton, Stack, TextField, Tooltip, Typography } from "@mui/material";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import SendIcon from "@mui/icons-material/Send";
import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
import CloseIcon from "@mui/icons-material/Close";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chatService } from "../../api";

export default function MessageComposer({
  disabled,
  conversationId,
  onSend,
  replyTarget,
  onCancelReply,
  onTyping,
}) {
  const draftKey = conversationId ? `hrms-chat:draft:${conversationId}` : "";
  const [text, setText] = useState(() => {
    if (!draftKey) return "";
    try { return localStorage.getItem(draftKey) || ""; } catch { return ""; }
  });
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef(null);
  const inputAnchorRef = useRef(null);
  const draftTimerRef = useRef(null);
  const typingTimerRef = useRef(null);

  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionLoading, setMentionLoading] = useState(false);
  const [mentionResults, setMentionResults] = useState([]);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionIndex, setMentionIndex] = useState(0);

  // Save draft to localStorage (debounced)
  useEffect(() => {
    if (!draftKey) return;
    clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      try {
        if (text) localStorage.setItem(draftKey, text);
        else localStorage.removeItem(draftKey);
      } catch { /* ignore */ }
    }, 400);
    return () => clearTimeout(draftTimerRef.current);
  }, [text, draftKey]);

  const [sending, setSending] = useState(false);

  const canSend = useMemo(() => {
    if (disabled || sending) return false;
    const hasText = (text || "").trim().length > 0;
    const hasFiles = files.length > 0;
    return hasText || hasFiles;
  }, [disabled, sending, files.length, text]);

  useEffect(() => {
    // Load draft for new conversation
    let draft = "";
    const key = conversationId ? `hrms-chat:draft:${conversationId}` : "";
    try { draft = key ? localStorage.getItem(key) || "" : ""; } catch { /* */ }
    setText(draft);
    setFiles([]);
    setMentionOpen(false);
    setMentionQuery("");
    setMentionResults([]);
  }, [conversationId]);

  const handlePickFiles = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB per file

  const handleFilesSelected = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length) {
      const valid = picked.filter((f) => {
        if (f.size > MAX_FILE_SIZE) {
          console.warn(`[CHAT] File "${f.name}" skipped: exceeds 10MB limit`);
          return false;
        }
        return true;
      });
      if (valid.length) {
        setFiles((prev) => {
          const remaining = Math.max(0, 5 - prev.length);
          if (remaining <= 0) return prev;
          return [...prev, ...valid.slice(0, remaining)];
        });
      }
    }
    e.target.value = "";
  };

  const removeFileAt = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSend = async () => {
    if (!canSend || sending) return;
    const hasFiles = files.length > 0;
    const payload = {
      text: (text || "").trim(),
      files,
    };
    if (hasFiles) setSending(true);
    try {
      const ok = await onSend?.(payload);
      if (ok !== false) {
        setText("");
        setFiles([]);
        try { if (draftKey) localStorage.removeItem(draftKey); } catch { /* */ }
      }
    } finally {
      setSending(false);
    }
  };

  // Emit typing indicator (debounced, fires at most once per 2s)
  const emitTyping = useCallback(() => {
    if (!onTyping || disabled) return;
    if (typingTimerRef.current) return; // throttled
    onTyping();
    typingTimerRef.current = setTimeout(() => { typingTimerRef.current = null; }, 2000);
  }, [disabled, onTyping]);

  const findMentionQuery = useCallback((value) => {
    const raw = String(value || "");
    const at = raw.lastIndexOf("@");
    if (at === -1) return null;
    const prev = raw[at - 1];
    if (prev && !/\s/.test(prev)) return null;
    const after = raw.slice(at + 1);
    const token = after.split(/\s/)[0];
    return { atIndex: at, token: token ?? "" };
  }, []);

  const fetchMentions = useCallback(async (q) => {
    const query = (q || "").trim();
    setMentionLoading(true);
    try {
      const res = await chatService.searchCompanyUsers(query);
      const users = res?.data ?? [];
      setMentionResults(Array.isArray(users) ? users : []);
    } catch {
      setMentionResults([]);
    } finally {
      setMentionLoading(false);
    }
  }, []);

  const fetchMentionsRef = useRef(fetchMentions);
  useEffect(() => { fetchMentionsRef.current = fetchMentions; }, [fetchMentions]);

  const debouncedMentionSearch = useMemo(
    () => debounce((...args) => fetchMentionsRef.current(...args), 250),
    [],
  );

  useEffect(() => {
    if (disabled) return;
    const info = findMentionQuery(text);
    if (!info) {
      setMentionOpen(false);
      setMentionQuery("");
      return;
    }
    setMentionQuery(info.token || "");
    setMentionOpen(true);
    setMentionIndex(0);
    debouncedMentionSearch(info.token || "");
    return () => debouncedMentionSearch.cancel?.();
  }, [debouncedMentionSearch, disabled, findMentionQuery, text]);

  const insertMention = (user) => {
    const info = findMentionQuery(text);
    if (!info) return;
    const nameRaw = (user?.name || user?.email || "").trim();
    const handle = (nameRaw.split(/\s+/)[0] || "user").replace(/[^\w]/g, "");
    const before = text.slice(0, info.atIndex);
    const after = text.slice(info.atIndex + 1 + (info.token || "").length);
    const next = `${before}@${handle} ${after}`.replace(/\s{2,}/g, " ");
    setText(next);
    setMentionOpen(false);
  };

  return (
    <Box
      sx={{
        p: 1.5,
        borderTop: "1px solid rgba(0,0,0,0.06)",
        backgroundColor: "#fafbfc",
      }}
    >
      {replyTarget && (
        <Box
          sx={{
            mb: 1,
            px: 1.25,
            py: 0.75,
            display: "flex",
            alignItems: "center",
            gap: 1,
            borderLeft: "3px solid #6366f1",
            borderRadius: 1.5,
            backgroundColor: "rgba(99,102,241,0.05)",
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="caption"
              noWrap
              sx={{ fontWeight: 600, color: "#6366f1", fontSize: "0.75rem" }}
            >
              Replying to {replyTarget.senderName || "Unknown"}
            </Typography>
            <Typography
              variant="caption"
              display="block"
              noWrap
              sx={{ color: "#94a3b8", fontSize: "0.72rem" }}
            >
              {replyTarget.text || ""}
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={onCancelReply}
            sx={{
              p: 0.25,
              color: "#94a3b8",
              "&:hover": { color: "#ef4444", backgroundColor: "rgba(239,68,68,0.06)" },
            }}
          >
            <CloseIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Box>
      )}
      {files.length > 0 && (
        <Stack
          direction="row"
          spacing={1}
          sx={{
            mb: 1,
            flexWrap: "wrap",
            maxHeight: 96,
            overflowY: "auto",
            pr: 0.5,
          }}
        >
          {files.map((file, idx) => (
            <Box
              key={`${file.name}-${idx}`}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                px: 1,
                py: 0.6,
                borderRadius: 999,
                border: "1px solid var(--color-border)",
                backgroundColor: "var(--color-surface-muted)",
                maxWidth: "100%",
                opacity: sending ? 0.7 : 1,
              }}
            >
              {sending && <CircularProgress size={12} sx={{ color: "#6366f1", flexShrink: 0 }} />}
              <Typography
                variant="caption"
                noWrap
                title={file.name}
                sx={{ maxWidth: 220, color: "var(--color-text-secondary)" }}
              >
                {sending ? "Uploading..." : file.name}
              </Typography>
              {!sending && (
                <IconButton size="small" onClick={() => removeFileAt(idx)} disabled={disabled}>
                  <CloseIcon fontSize="inherit" />
                </IconButton>
              )}
            </Box>
          ))}
        </Stack>
      )}

      <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
        <Tooltip title="Attach files">
          <IconButton
            onClick={handlePickFiles}
            disabled={disabled}
            aria-label="Attach files"
            sx={{
              color: "#94a3b8",
              "&:hover": { color: "#6366f1", backgroundColor: "rgba(99,102,241,0.06)" },
            }}
          >
            <AttachFileIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Tooltip>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          hidden
          aria-label="Select files to attach"
          onChange={handleFilesSelected}
        />

        <Box ref={inputAnchorRef} sx={{ flex: 1, position: "relative" }}>
          <TextField
            value={text}
            onChange={(e) => { setText(e.target.value); emitTyping(); }}
            placeholder="Type a message..."
            fullWidth
            multiline
            maxRows={4}
            size="small"
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
                backgroundColor: "#fff",
                fontSize: "0.875rem",
                "& fieldset": { borderColor: "rgba(0,0,0,0.08)" },
                "&:hover fieldset": { borderColor: "rgba(99,102,241,0.3)" },
                "&.Mui-focused fieldset": { borderColor: "#6366f1", borderWidth: 1.5 },
              },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" sx={{ color: "#94a3b8", "&:hover": { color: "#6366f1" } }}>
                    <SentimentSatisfiedAltIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            onKeyDown={(e) => {
              // Mention dropdown keyboard navigation
              if (mentionOpen && mentionResults.length > 0) {
                const maxIdx = Math.min(mentionResults.length, 20) - 1;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setMentionIndex((prev) => Math.min(prev + 1, maxIdx));
                  return;
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setMentionIndex((prev) => Math.max(prev - 1, 0));
                  return;
                }
                if (e.key === "Enter" || e.key === "Tab") {
                  e.preventDefault();
                  const selected = mentionResults[mentionIndex];
                  if (selected) insertMention(selected);
                  return;
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  setMentionOpen(false);
                  return;
                }
              }

              const hasFiles = files.length > 0;
              const shouldSend = hasFiles
                ? e.key === "Enter" && e.shiftKey
                : e.key === "Enter" && !e.shiftKey;

              if (shouldSend) {
                e.preventDefault();
                handleSend();
              }
              if (e.key === "Escape") {
                setMentionOpen(false);
              }
            }}
            disabled={disabled}
          />

          <Popper
            open={mentionOpen && !disabled}
            anchorEl={inputAnchorRef.current}
            placement="top-start"
            disablePortal
            style={{ zIndex: 1700, width: inputAnchorRef.current?.offsetWidth }}
          >
            <Paper
              elevation={0}
              sx={{
                mb: 1,
                border: "1px solid var(--color-border)",
                borderRadius: 2,
                overflow: "hidden",
                boxShadow: "0 14px 28px var(--color-black-alpha-12)",
                backgroundColor: "var(--color-surface)",
              }}
            >
              <Box sx={{ px: 1.5, py: 1, borderBottom: "1px solid var(--color-border)" }}>
                <Typography variant="caption" fontWeight={800}>
                  Mention{mentionQuery ? `: ${mentionQuery}` : ""}
                </Typography>
              </Box>
              <Box sx={{ maxHeight: 220, overflowY: "auto" }}>
                {mentionLoading ? (
                  <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
                    <CircularProgress size={16} />
                    <Typography variant="body2">Loading…</Typography>
                  </Box>
                ) : mentionResults.length ? (
                  mentionResults.slice(0, 20).map((u, idx) => (
                    <Box
                      key={u.userId}
                      onClick={() => insertMention(u)}
                      onMouseEnter={() => setMentionIndex(idx)}
                      sx={{
                        px: 1.5,
                        py: 1,
                        display: "flex",
                        gap: 1,
                        alignItems: "center",
                        cursor: "pointer",
                        borderBottom: "1px solid var(--color-border)",
                        backgroundColor: idx === mentionIndex ? "var(--color-violet-alpha-8)" : "transparent",
                        "&:hover": { backgroundColor: "var(--color-violet-alpha-8)" },
                      }}
                    >
                      <Avatar
                        src={u?.photo ? String(u.photo) : undefined}
                        sx={{
                          width: 28,
                          height: 28,
                          bgcolor: "var(--color-surface-muted)",
                          color: "var(--color-text-secondary)",
                          border: "1px solid var(--color-border)",
                          fontWeight: 900,
                          flex: "0 0 auto",
                        }}
                      >
                        {(u?.name || "U")?.[0]?.toUpperCase?.() || "U"}
                      </Avatar>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="body2" fontWeight={800} noWrap>
                          {u.name}
                        </Typography>
                        <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
                          {u.email}
                        </Typography>
                      </Box>
                    </Box>
                  ))
                ) : (
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="body2" color="var(--color-text-secondary)">
                      No suggestions
                    </Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </Popper>
        </Box>

        <IconButton
          onClick={handleSend}
          disabled={!canSend || sending}
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: sending
              ? "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"
              : canSend
                ? "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"
                : "rgba(0,0,0,0.06)",
            color: canSend || sending ? "#fff" : "#cbd5e1",
            transition: "all 200ms ease",
            "&:hover": canSend && !sending ? {
              boxShadow: "0 4px 14px rgba(99,102,241,0.4)",
              transform: "scale(1.05)",
            } : {},
            "&:disabled": {
              background: sending ? "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)" : "rgba(0,0,0,0.06)",
              color: sending ? "#fff" : "#cbd5e1",
            },
          }}
        >
          {sending ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : <SendIcon sx={{ fontSize: 18 }} />}
        </IconButton>
      </Box>
    </Box>
  );
}

function debounce(func, delay) {
  let timeoutId;
  function debounced(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  }
  debounced.cancel = () => clearTimeout(timeoutId);
  return debounced;
}

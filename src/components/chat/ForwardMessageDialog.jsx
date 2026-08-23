// import {
//   Alert,
//   Avatar,
//   Box,
//   Button,
//   CircularProgress,
//   Dialog,
//   Divider,
//   IconButton,
//   Paper,
//   TextField,
//   Typography,
// } from "@mui/material";
// import CloseIcon from "@mui/icons-material/Close";
// import SearchIcon from "@mui/icons-material/Search";
// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { chatService } from "../../api";

// const normalizeAttachmentUrls = (attachments) => {
//   const list = Array.isArray(attachments) ? attachments : [];
//   return list
//     .map((att) => {
//       if (!att) return "";
//       if (typeof att === "string") return att;
//       if (typeof att === "object") {
//         return att.url || att.link || att.path || "";
//       }
//       return "";
//     })
//     .filter(Boolean);
// };

// const buildForwardText = (message) => {
//   const base = (message?.text || "").trim();
//   const urls = normalizeAttachmentUrls(message?.attachments);
//   if (!urls.length) return base;
//   const suffix = `\n\n${urls.join("\n")}`;
//   return base ? `${base}${suffix}` : urls.join("\n");
// };

// export default function ForwardMessageDialog({
//   open,
//   message,
//   onClose,
// }) {
//   const didLoadDefaultRef = useRef(false);

//   const [searchVal, setSearchVal] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [forwarding, setForwarding] = useState(false);
//   const [error, setError] = useState("");
//   const [results, setResults] = useState([]);
//   const [allUsers, setAllUsers] = useState([]);
//   const [selectedIds, setSelectedIds] = useState([]);

//   const selectedSet = useMemo(() => new Set(selectedIds.map((id) => String(id))), [selectedIds]);
//   const selectedCount = selectedIds.length;

//   const fetchUsers = useCallback(async (query, { isDefault = false } = {}) => {
//     const q = (query || "").trim();
//     setLoading(true);
//     setError("");
//     try {
//       const res = await chatService.searchCompanyUsers(q);
//       const users = res?.data ?? [];
//       const list = Array.isArray(users) ? users : [];
//       setResults(list);
//       if (isDefault) {
//         setAllUsers(list);
//         didLoadDefaultRef.current = true;
//       }
//     } catch (err) {
//       setError(err?.message || "Search failed");
//       setResults([]);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   const debouncedSearch = useMemo(() => debounce(fetchUsers, 400), [fetchUsers]);

//   useEffect(() => {
//     if (!open) return;
//     setSearchVal("");
//     setSelectedIds([]);
//     setError("");
//     didLoadDefaultRef.current = false;
//     fetchUsers("", { isDefault: true });
//   }, [fetchUsers, open]);

//   useEffect(() => {
//     if (!open) return;
//     const q = (searchVal || "").trim();
//     if (!q) {
//       if (didLoadDefaultRef.current) {
//         setResults(allUsers);
//       } else {
//         fetchUsers("", { isDefault: true });
//       }
//       return;
//     }
//     debouncedSearch(q);
//     return () => debouncedSearch.cancel?.();
//   }, [allUsers, debouncedSearch, fetchUsers, open, searchVal]);

//   const toggleSelectUser = (user) => {
//     const id = user?.userId;
//     if (id == null) return;
//     const sid = String(id);
//     setSelectedIds((prev) => {
//       const exists = prev.some((x) => String(x) === sid);
//       if (exists) return prev.filter((x) => String(x) !== sid);
//       return [...prev, id];
//     });
//     if ((searchVal || "").trim()) {
//       setSearchVal("");
//       if (didLoadDefaultRef.current) {
//         setResults(allUsers);
//       }
//     }
//   };

//   const handleForward = async () => {
//     if (!selectedCount || forwarding) return;
//     setForwarding(true);
//     setError("");
//     const text = buildForwardText(message);

//     const unique = Array.from(new Set(selectedIds.map((id) => String(id))));
//     let successCount = 0;
//     let failCount = 0;

//     for (const receiverId of unique) {
//       try {
//         const res = await chatService.createConversation({ receiverId });
//         const conversationId = res?.data?._id;
//         if (!conversationId) { failCount++; continue; }
//         await chatService.sendMessage({ conversationId, text, files: [] });
//         successCount++;
//       } catch {
//         failCount++;
//       }
//     }

//     setForwarding(false);

//     if (failCount === 0) {
//       onClose?.();
//     } else if (successCount > 0) {
//       setError(`Forwarded to ${successCount} of ${unique.length} recipients. ${failCount} failed.`);
//     } else {
//       setError("Could not forward message to any recipient");
//     }
//   };

//   return (
//     <Dialog
//       open={!!open}
//       onClose={forwarding ? undefined : onClose}
//       fullWidth
//       maxWidth="sm"
//       sx={{ zIndex: 2000 }}
//       PaperProps={{ sx: { borderRadius: 2, overflow: "visible" } }}
//     >
//       <Box
//         sx={{
//           px: 2,
//           py: 1.25,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//           backgroundColor: "var(--color-surface)",
//         }}
//       >
//         <Box sx={{ minWidth: 0 }}>
//           <Typography variant="subtitle1" fontWeight={900} noWrap>
//             Forward message
//           </Typography>
//           <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
//             Select employees to forward to
//           </Typography>
//         </Box>
//         <IconButton onClick={onClose} disabled={forwarding}>
//           <CloseIcon />
//         </IconButton>
//       </Box>
//       <Divider />

//       <Box sx={{ p: 2 }}>
//         {error && (
//           <Alert severity="error" sx={{ mb: 1.5 }}>
//             {error}
//           </Alert>
//         )}

//         <Box sx={{ position: "relative" }}>
//           <TextField
//             value={searchVal}
//             onChange={(e) => setSearchVal(e.target.value)}
//             placeholder="Search employees…"
//             fullWidth
//             size="small"
//             onKeyDown={(e) => {
//               if (e.key === "Escape") setSearchVal("");
//             }}
//             InputProps={{
//               endAdornment: (
//                 <Box
//                   sx={{
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                     width: 34,
//                     height: 34,
//                     borderRadius: 2,
//                     color: "var(--color-text-secondary)",
//                   }}
//                   title="Search"
//                 >
//                   {loading ? <CircularProgress size={16} /> : <SearchIcon fontSize="small" />}
//                 </Box>
//               ),
//             }}
//           />
//         </Box>

//         <Paper
//           elevation={0}
//           sx={{
//             mt: 1.25,
//             border: "1px solid var(--color-border)",
//             borderRadius: 2,
//             overflow: "hidden",
//             boxShadow: "0 14px 28px var(--color-black-alpha-12)",
//             backgroundColor: "var(--color-surface)",
//           }}
//         >
//           <Box sx={{ maxHeight: "min(55vh, 520px)", overflowY: "auto" }}>
//             {loading ? (
//               <Box sx={{ px: 2, py: 2, display: "flex", alignItems: "center", gap: 1 }}>
//                 <CircularProgress size={18} />
//                 <Typography variant="body2">Searching…</Typography>
//               </Box>
//             ) : results.length > 0 ? (
//               results.map((u) => {
//                 const isSelected = selectedSet.has(String(u?.userId));
//                 return (
//                   <Box
//                     key={u.userId}
//                     onClick={() => toggleSelectUser(u)}
//                     sx={{
//                       px: 2,
//                       py: 1.1,
//                       cursor: forwarding ? "default" : "pointer",
//                       borderBottom: "1px solid var(--color-border)",
//                       "&:hover": { backgroundColor: "var(--color-violet-alpha-8)" },
//                       opacity: forwarding ? 0.6 : 1,
//                       pointerEvents: forwarding ? "none" : "auto",
//                       display: "flex",
//                       gap: 1.25,
//                       alignItems: "center",
//                     }}
//                   >
//                     {isSelected ? (
//                       <Box
//                         sx={{
//                           width: 36,
//                           height: 36,
//                           borderRadius: "50%",
//                           display: "flex",
//                           alignItems: "center",
//                           justifyContent: "center",
//                           backgroundColor: "var(--color-blue-50-alt11)",
//                           border: "1px solid var(--color-blue-50-alt2)",
//                           color: "var(--color-primary)",
//                           flex: "0 0 auto",
//                         }}
//                       >
//                         <CheckCircleIcon fontSize="small" />
//                       </Box>
//                     ) : (
//                       <Avatar
//                         src={u?.photo ? String(u.photo) : undefined}
//                         sx={{
//                           width: 36,
//                           height: 36,
//                           bgcolor: "var(--color-surface-muted)",
//                           color: "var(--color-text-secondary)",
//                           border: "1px solid var(--color-border)",
//                           fontWeight: 900,
//                           flex: "0 0 auto",
//                         }}
//                       >
//                         {(u?.name || "U")?.[0]?.toUpperCase?.() || "U"}
//                       </Avatar>
//                     )}

//                     <Box sx={{ minWidth: 0, flex: 1 }}>
//                       <Typography variant="body2" fontWeight={800} noWrap>
//                         {u.name}
//                       </Typography>
//                       <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
//                         {u.email}
//                       </Typography>
//                     </Box>
//                   </Box>
//                 );
//               })
//             ) : (
//               <Box sx={{ px: 2, py: 2 }}>
//                 <Typography variant="body2" color="var(--color-text-secondary)">
//                   {(searchVal || "").trim() ? "No results found" : "No employees found"}
//                 </Typography>
//               </Box>
//             )}
//           </Box>
//         </Paper>
//       </Box>

//       <Divider />

//       <Box
//         sx={{
//           px: 2,
//           py: 1.5,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//           gap: 2,
//           backgroundColor: "var(--color-surface)",
//         }}
//       >
//         <Typography variant="caption" color="var(--color-text-secondary)">
//           {selectedCount ? `Selected: ${selectedCount}` : "Select at least 1 employee"}
//         </Typography>
//         <Button
//           variant="contained"
//           onClick={handleForward}
//           disabled={!selectedCount || forwarding}
//           sx={{ borderRadius: 2, minWidth: 140 }}
//         >
//           {forwarding ? "Forwarding…" : "Forward"}
//         </Button>
//       </Box>
//     </Dialog>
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

import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  Divider,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chatService } from "../../api";

const normalizeAttachmentUrls = (attachments) => {
  const list = Array.isArray(attachments) ? attachments : [];
  return list
    .map((att) => {
      if (!att) return "";
      if (typeof att === "string") return att;
      if (typeof att === "object") {
        return att.url || att.link || att.path || "";
      }
      return "";
    })
    .filter(Boolean);
};

const buildForwardText = (message) => {
  const base = (message?.text || "").trim();
  const urls = normalizeAttachmentUrls(message?.attachments);
  if (!urls.length) return base;
  const suffix = `\n\n${urls.join("\n")}`;
  return base ? `${base}${suffix}` : urls.join("\n");
};

export default function ForwardMessageDialog({
  open,
  message,
  onClose,
}) {
  const didLoadDefaultRef = useRef(false);

  const [searchVal, setSearchVal] = useState("");
  const [loading, setLoading] = useState(false);
  const [forwarding, setForwarding] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  const selectedSet = useMemo(() => new Set(selectedIds.map((id) => String(id))), [selectedIds]);
  const selectedCount = selectedIds.length;

  const fetchUsers = useCallback(async (query, { isDefault = false } = {}) => {
    const q = (query || "").trim();
    setLoading(true);
    setError("");
    try {
      const res = await chatService.searchCompanyUsers(q);
      const users = res?.data ?? [];
      const list = Array.isArray(users) ? users.slice(0, 50) : []; // Cap at 50 results
      setResults(list);
      if (isDefault) {
        setAllUsers(list);
        didLoadDefaultRef.current = true;
      }
    } catch (err) {
      setError(err?.message || "Search failed");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedSearch = useMemo(() => debounce(fetchUsers, 250), [fetchUsers]);

  useEffect(() => {
    if (!open) return;
    setSearchVal("");
    setSelectedIds([]);
    setError("");
    didLoadDefaultRef.current = false;
    fetchUsers("", { isDefault: true });
  }, [fetchUsers, open]);

  useEffect(() => {
    if (!open) return;
    const q = (searchVal || "").trim();
    if (!q) {
      if (didLoadDefaultRef.current) {
        setResults(allUsers);
      } else {
        fetchUsers("", { isDefault: true });
      }
      return;
    }
    debouncedSearch(q);
    return () => debouncedSearch.cancel?.();
  }, [allUsers, debouncedSearch, fetchUsers, open, searchVal]);

  const toggleSelectUser = (user) => {
    const id = user?.userId;
    if (id == null) return;
    const sid = String(id);
    setSelectedIds((prev) => {
      const exists = prev.some((x) => String(x) === sid);
      if (exists) return prev.filter((x) => String(x) !== sid);
      return [...prev, id];
    });
    if ((searchVal || "").trim()) {
      setSearchVal("");
      if (didLoadDefaultRef.current) {
        setResults(allUsers);
      }
    }
  };

  const handleForward = async () => {
    if (!selectedCount || forwarding) return;
    setForwarding(true);
    setError("");
    const text = buildForwardText(message);

    const unique = Array.from(new Set(selectedIds.map((id) => String(id))));
    let successCount = 0;
    let failCount = 0;

    for (const receiverId of unique) {
      try {
        const res = await chatService.createConversation({ receiverId });
        const conversationId = res?.data?._id;
        if (!conversationId) { failCount++; continue; }
        await chatService.sendMessage({ conversationId, text, files: [] });
        successCount++;
      } catch {
        failCount++;
      }
    }

    setForwarding(false);

    if (failCount === 0) {
      onClose?.();
    } else if (successCount > 0) {
      setError(`Forwarded to ${successCount} of ${unique.length} recipients. ${failCount} failed.`);
    } else {
      setError("Could not forward message to any recipient");
    }
  };

  return (
    <Dialog
      open={!!open}
      onClose={forwarding ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      sx={{ zIndex: 2000 }}
      PaperProps={{ sx: { borderRadius: 2, overflow: "visible" } }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.25,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "var(--color-surface)",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={900} noWrap>
            Forward message
          </Typography>
          <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
            Select employees to forward to
          </Typography>
        </Box>
        <IconButton onClick={onClose} disabled={forwarding}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      <Box sx={{ p: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ position: "relative" }}>
          <TextField
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search employees…"
            fullWidth
            size="small"
            onKeyDown={(e) => {
              if (e.key === "Escape") setSearchVal("");
            }}
            InputProps={{
              endAdornment: (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 34,
                    height: 34,
                    borderRadius: 2,
                    color: "var(--color-text-secondary)",
                  }}
                  title="Search"
                >
                  {loading ? <CircularProgress size={16} /> : <SearchIcon fontSize="small" />}
                </Box>
              ),
            }}
          />
        </Box>

        <Paper
          elevation={0}
          sx={{
            mt: 1.25,
            border: "1px solid var(--color-border)",
            borderRadius: 2,
            overflow: "hidden",
            boxShadow: "0 14px 28px var(--color-black-alpha-12)",
            backgroundColor: "var(--color-surface)",
          }}
        >
          <Box sx={{ maxHeight: "min(55vh, 520px)", overflowY: "auto" }}>
            {loading ? (
              <Box sx={{ px: 2, py: 2, display: "flex", alignItems: "center", gap: 1 }}>
                <CircularProgress size={18} />
                <Typography variant="body2">Searching…</Typography>
              </Box>
            ) : results.length > 0 ? (
              results.map((u) => {
                const isSelected = selectedSet.has(String(u?.userId));
                return (
                  <Box
                    key={u.userId}
                    onClick={() => toggleSelectUser(u)}
                    sx={{
                      px: 2,
                      py: 1.1,
                      cursor: forwarding ? "default" : "pointer",
                      borderBottom: "1px solid var(--color-border)",
                      "&:hover": { backgroundColor: "var(--color-violet-alpha-8)" },
                      opacity: forwarding ? 0.6 : 1,
                      pointerEvents: forwarding ? "none" : "auto",
                      display: "flex",
                      gap: 1.25,
                      alignItems: "center",
                    }}
                  >
                    {isSelected ? (
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "var(--color-blue-50-alt11)",
                          border: "1px solid var(--color-blue-50-alt2)",
                          color: "var(--color-primary)",
                          flex: "0 0 auto",
                        }}
                      >
                        <CheckCircleIcon fontSize="small" />
                      </Box>
                    ) : (
                      <Avatar
                        src={u?.photo ? String(u.photo) : undefined}
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: "var(--color-surface-muted)",
                          color: "var(--color-text-secondary)",
                          border: "1px solid var(--color-border)",
                          fontWeight: 900,
                          flex: "0 0 auto",
                        }}
                      >
                        {(u?.name || "U")?.[0]?.toUpperCase?.() || "U"}
                      </Avatar>
                    )}

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="body2" fontWeight={800} noWrap>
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
              <Box sx={{ px: 2, py: 2 }}>
                <Typography variant="body2" color="var(--color-text-secondary)">
                  {(searchVal || "").trim() ? "No results found" : "No employees found"}
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      </Box>

      <Divider />

      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          backgroundColor: "var(--color-surface)",
        }}
      >
        <Typography variant="caption" color="var(--color-text-secondary)">
          {selectedCount ? `Selected: ${selectedCount}` : "Select at least 1 employee"}
        </Typography>
        <Button
          variant="contained"
          onClick={handleForward}
          disabled={!selectedCount || forwarding}
          sx={{ borderRadius: 2, minWidth: 140 }}
        >
          {forwarding ? "Forwarding…" : "Forward"}
        </Button>
      </Box>
    </Dialog>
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

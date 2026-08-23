// import {
//   Alert,
//   Avatar,
//   Box,
//   Button,
//   Chip,
//   CircularProgress,
//   Paper,
//   Popper,
//   TextField,
//   Typography,
// } from "@mui/material";
// import SearchIcon from "@mui/icons-material/Search";
// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// import CloseIcon from "@mui/icons-material/Close";
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { chatService } from "../../api";
// import { User } from "lucide-react";

// export default function UserSearchDropdown({ onConversationCreated }) {
//   const anchorRef = useRef(null);
//   const didLoadDefaultRef = useRef(false);

//   const [searchVal, setSearchVal] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [creating, setCreating] = useState(false);
//   const [error, setError] = useState("");
//   const [results, setResults] = useState([]);
//   const [allUsers, setAllUsers] = useState([]);
//   const [openDropdown, setOpenDropdown] = useState(false);
//   const [selectedIds, setSelectedIds] = useState([]);
//   const [groupName, setGroupName] = useState("");

//   // Create a map for quick lookup: id → user object
//   const selectedUsersMap = useMemo(() => {
//     const map = new Map();
//     selectedIds.forEach((id) => {
//       const user = [...results, ...allUsers].find(
//         (u) => String(u.userId) === String(id),
//       );
//       if (user) map.set(String(id), user);
//     });
//     return map;
//   }, [selectedIds, results, allUsers]);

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
//       setOpenDropdown(true);
//       if (isDefault) {
//         setAllUsers(list);
//         didLoadDefaultRef.current = true;
//       }
//     } catch (err) {
//       setError(err?.message || "Search failed");
//       setResults([]);
//       setOpenDropdown(false);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   const debouncedSearch = useMemo(
//     () => debounce(fetchUsers, 400),
//     [fetchUsers],
//   );

//   useEffect(() => {
//     const q = (searchVal || "").trim();
//     if (!q) {
//       if (didLoadDefaultRef.current) {
//         setResults(allUsers);
//         setOpenDropdown(true);
//       } else {
//         fetchUsers("", { isDefault: true });
//       }
//       return;
//     }

//     debouncedSearch(q);

//     return () => {
//       debouncedSearch.cancel?.();
//     };
//   }, [allUsers, debouncedSearch, fetchUsers, searchVal]);

//   const toggleSelectUser = (user) => {
//     const id = user?.userId;
//     if (id == null) return;
//     const sid = String(id);

//     setSelectedIds((prev) => {
//       const exists = prev.some((x) => String(x) === sid);
//       if (exists) return prev.filter((x) => String(x) !== sid);
//       return [...prev, id];
//     });
//   };

//   // New function: Remove specific user
//   const removeSelectedUser = (userId) => {
//     setSelectedIds((prev) =>
//       prev.filter((id) => String(id) !== String(userId)),
//     );
//   };

//   const runManualSearch = () => {
//     debouncedSearch.cancel?.();
//     const q = (searchVal || "").trim();
//     if (!q) {
//       if (didLoadDefaultRef.current) {
//         setResults(allUsers);
//         setOpenDropdown(true);
//       } else {
//         fetchUsers("", { isDefault: true });
//       }
//       return;
//     }
//     debouncedSearch(q);
//   };

//   const handleCreate = async () => {
//     if (!selectedCount) return;

//     setCreating(true);
//     setError("");

//     try {
//       if (selectedCount === 1) {
//         const receiverId = selectedIds[0];
//         const res = await chatService.createConversation({ receiverId });
//         const conversation = res?.data || null;
//         const conversationId = conversation?._id;
//         if (!conversationId) {
//           setError("Could not create chat");
//           return;
//         }
//         resetForm();
//         onConversationCreated?.({ conversationId, conversation });
//         return;
//       }

//       const name = (groupName || "").trim();
//       if (!name) {
//         setError("Please enter a group name");
//         return;
//       }

//       const members = Array.from(new Set(selectedIds.map((id) => String(id))));
//       const res = await chatService.createConversation({
//         isGroup: true,
//         groupName: `# ${name}`,
//         members,
//       });
//       const conversation = res?.data || null;
//       const conversationId = conversation?._id ?? conversation?.id;
//       if (!conversationId) {
//         setError("Could not create group");
//         return;
//       }
//       resetForm();
//       onConversationCreated?.({ conversationId, conversation });
//     } catch (err) {
//       setError(err?.message || "Could not create chat");
//     } finally {
//       setCreating(false);
//     }
//   };

//   // Helper to reset form after successful creation
//   const resetForm = () => {
//     setOpenDropdown(false);
//     setSearchVal("");
//     setSelectedIds([]);
//     setGroupName("");
//   };

//   return (
//     <Box sx={{ width: "100%", position: "relative" }}>
//       {error && (
//         <Alert severity="error" sx={{ mb: 1 }}>
//           {error}
//         </Alert>
//       )}

//       <Box ref={anchorRef} sx={{ position: "relative" }}>
//         <TextField
//           value={searchVal}
//           onChange={(e) => setSearchVal(e.target.value)}
//           placeholder="Search users…"
//           fullWidth
//           size="small"
//           onKeyDown={(e) => {
//             if (e.key === "Enter") runManualSearch();
//             if (e.key === "Escape") setOpenDropdown(false);
//           }}
//           InputProps={{
//             endAdornment: (
//               <Box
//                 onClick={creating || loading ? undefined : runManualSearch}
//                 sx={{
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "center",
//                   width: 34,
//                   height: 34,
//                   borderRadius: 2,
//                   cursor: creating || loading ? "default" : "pointer",
//                   color: "var(--color-text-secondary)",
//                   "&:hover": { backgroundColor: "var(--color-violet-alpha-8)" },
//                 }}
//                 title="Search"
//               >
//                 {loading ? (
//                   <CircularProgress size={16} />
//                 ) : (
//                   <SearchIcon fontSize="small" />
//                 )}
//               </Box>
//             ),
//           }}
//         />
//       </Box>

//       <Popper
//         open={openDropdown && (!!results?.length || loading)}
//         anchorEl={anchorRef.current}
//         placement="bottom-start"
//         disablePortal
//         style={{ zIndex: 1600, width: anchorRef.current?.offsetWidth }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         <Paper
//           elevation={0}
//           sx={{
//             mt: 1,
//             border: "1px solid var(--color-border)",
//             borderRadius: 2,
//             overflow: "hidden",
//             boxShadow: "0 14px 28px var(--color-black-alpha-12)",
//             backgroundColor: "var(--color-surface)",
//           }}
//         >
//           <Box
//             sx={{
//               maxHeight: 380, // increased a bit to accommodate selected chips
//               overflowY: "auto",
//               overscrollBehavior: "contain",
//             }}
//             onWheel={(e) => e.stopPropagation()}
//             onTouchMove={(e) => e.stopPropagation()}
//           >
//             {/* ==================== SELECTED USERS SECTION ==================== */}
//             {selectedCount > 0 && (
//               <Box
//                 sx={{
//                   position: "sticky",
//                   top: 0,
//                   zIndex: 3,
//                   px: 2,
//                   py: 1.5,
//                   borderBottom: "1px solid var(--color-border)",
//                   backgroundColor: "var(--color-surface)",
//                 }}
//               >
//                 <Typography
//                   variant="caption"
//                   fontWeight={700}
//                   sx={{ mb: 1, display: "block" }}
//                 >
//                   Selected ({selectedCount})
//                 </Typography>

//                 <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
//                   {selectedIds.map((id) => {
//                     const user = selectedUsersMap.get(String(id));
//                     if (!user) return null;

//                     return (
//                       <Chip
//                         key={id}
//                         label={user.name}
//                         avatar={
//                           <Avatar>
//                             {(user.name || "U")?.[0]?.toUpperCase() || <User />}
//                           </Avatar>
//                         }
//                         onDelete={() => removeSelectedUser(id)}
//                         deleteIcon={<CloseIcon />}
//                         sx={{
//                           bgcolor: "var(--color-violet-alpha-8)",
//                           color: "var(--color-text)",
//                           "& .MuiChip-deleteIcon": {
//                             color: "var(--color-text-secondary)",
//                           },
//                         }}
//                       />
//                     );
//                   })}
//                 </Box>

//                 {selectedCount > 1 && (
//                   <TextField
//                     value={groupName}
//                     onChange={(e) => setGroupName(e.target.value)}
//                     placeholder="Group name"
//                     size="small"
//                     fullWidth
//                     sx={{ mt: 1.5 }}
//                   />
//                 )}

//                 <Button
//                   variant="contained"
//                   fullWidth
//                   disabled={creating}
//                   onClick={handleCreate}
//                   sx={{ mt: 1.5, borderRadius: 2 }}
//                 >
//                   {creating
//                     ? "Creating…"
//                     : selectedCount > 1
//                       ? "Create Group"
//                       : "Create Chat"}
//                 </Button>
//               </Box>
//             )}

//             {/* ==================== SEARCH RESULTS ==================== */}
//             {loading ? (
//               <Box sx={{ px: 2, py: 3, textAlign: "center" }}>
//                 <CircularProgress size={18} />
//                 <Typography variant="body2" sx={{ mt: 1 }}>
//                   Searching…
//                 </Typography>
//               </Box>
//             ) : results.length > 0 ? (
//               results.map((u) => {
//                 const isSelected = selectedIds.some(
//                   (id) => String(id) === String(u.userId),
//                 );

//                 return (
//                   <Box
//                     key={u.userId}
//                     onClick={() => toggleSelectUser(u)}
//                     sx={{
//                       px: 2,
//                       py: 1.2,
//                       cursor: creating ? "default" : "pointer",
//                       borderBottom: "1px solid var(--color-border)",
//                       "&:hover": {
//                         backgroundColor: "var(--color-violet-alpha-8)",
//                       },
//                       opacity: creating ? 0.6 : 1,
//                       display: "flex",
//                       gap: 1.5,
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
//                         }}
//                       >
//                         <CheckCircleIcon fontSize="small" />
//                       </Box>
//                     ) : (
//                       <Avatar
//                         src={u?.photo ? String(u.photo) : undefined}
//                         sx={{ width: 36, height: 36, flex: "0 0 auto" }}
//                       >
//                         {(u?.name || "U")?.[0]?.toUpperCase?.() || "U"}
//                       </Avatar>
//                     )}

//                     <Box sx={{ minWidth: 0, flex: 1 }}>
//                       <Typography variant="body2" fontWeight={600} noWrap>
//                         {u.name}
//                       </Typography>
//                       <Typography
//                         variant="caption"
//                         color="var(--color-text-secondary)"
//                         noWrap
//                       >
//                         {u.email}
//                       </Typography>
//                     </Box>
//                   </Box>
//                 );
//               })
//             ) : (
//               <Box sx={{ px: 2, py: 3 }}>
//                 <Typography variant="body2" color="var(--color-text-secondary)">
//                   No results found
//                 </Typography>
//               </Box>
//             )}
//           </Box>
//         </Paper>
//       </Popper>

//       {creating && (
//         <Box sx={{ mt: 1, display: "flex", alignItems: "center", gap: 1 }}>
//           <CircularProgress size={16} />
//           <Typography variant="caption" color="var(--color-text-secondary)">
//             Creating…
//           </Typography>
//         </Box>
//       )}
//     </Box>
//   );
// }

// // debounce function remains the same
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
  Chip,
  CircularProgress,
  Paper,
  Popper,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chatService } from "../../api";
import { User } from "lucide-react";

export default function UserSearchDropdown({ onConversationCreated }) {
  const anchorRef = useRef(null);
  const didLoadDefaultRef = useRef(false);

  const [searchVal, setSearchVal] = useState("");
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [groupName, setGroupName] = useState("");

  // Create a map for quick lookup: id → user object
  const selectedUsersMap = useMemo(() => {
    const map = new Map();
    selectedIds.forEach((id) => {
      const user = [...results, ...allUsers].find(
        (u) => String(u.userId) === String(id),
      );
      if (user) map.set(String(id), user);
    });
    return map;
  }, [selectedIds, results, allUsers]);

  const selectedCount = selectedIds.length;

  const fetchUsers = useCallback(async (query, { isDefault = false } = {}) => {
    const q = (query || "").trim();
    setLoading(true);
    setError("");

    try {
      const res = await chatService.searchCompanyUsers(q);
      const users = res?.data ?? [];
      const list = Array.isArray(users) ? users : [];
      setResults(list);
      setOpenDropdown(true);
      if (isDefault) {
        setAllUsers(list);
        didLoadDefaultRef.current = true;
      }
    } catch (err) {
      setError(err?.message || "Search failed");
      setResults([]);
      setOpenDropdown(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedSearch = useMemo(
    () => debounce(fetchUsers, 400),
    [fetchUsers],
  );

  useEffect(() => {
    const q = (searchVal || "").trim();
    if (!q) {
      if (didLoadDefaultRef.current) {
        setResults(allUsers);
        setOpenDropdown(true);
      } else {
        fetchUsers("", { isDefault: true });
      }
      return;
    }

    debouncedSearch(q);

    return () => {
      debouncedSearch.cancel?.();
    };
  }, [allUsers, debouncedSearch, fetchUsers, searchVal]);

  const toggleSelectUser = (user) => {
    const id = user?.userId;
    if (id == null) return;
    const sid = String(id);

    setSelectedIds((prev) => {
      const exists = prev.some((x) => String(x) === sid);
      if (exists) return prev.filter((x) => String(x) !== sid);
      return [...prev, id];
    });
  };

  // New function: Remove specific user
  const removeSelectedUser = (userId) => {
    setSelectedIds((prev) =>
      prev.filter((id) => String(id) !== String(userId)),
    );
  };

  const runManualSearch = () => {
    debouncedSearch.cancel?.();
    const q = (searchVal || "").trim();
    if (!q) {
      if (didLoadDefaultRef.current) {
        setResults(allUsers);
        setOpenDropdown(true);
      } else {
        fetchUsers("", { isDefault: true });
      }
      return;
    }
    debouncedSearch(q);
  };

  const handleCreate = async () => {
    if (!selectedCount) return;

    setCreating(true);
    setError("");

    try {
      if (selectedCount === 1) {
        const receiverId = selectedIds[0];
        const res = await chatService.createConversation({ receiverId });
        const conversation = res?.data || null;
        const conversationId = conversation?._id;
        if (!conversationId) {
          setError("Could not create chat");
          return;
        }
        resetForm();
        onConversationCreated?.({ conversationId, conversation });
        return;
      }

      const name = (groupName || "").trim();
      if (!name) {
        setError("Please enter a group name");
        return;
      }

      const members = Array.from(new Set(selectedIds.map((id) => String(id))));
      const res = await chatService.createConversation({
        isGroup: true,
        groupName: `# ${name}`,
        members,
      });
      const conversation = res?.data || null;
      const conversationId = conversation?._id ?? conversation?.id;
      if (!conversationId) {
        setError("Could not create group");
        return;
      }
      resetForm();
      onConversationCreated?.({ conversationId, conversation });
    } catch (err) {
      setError(err?.message || "Could not create chat");
    } finally {
      setCreating(false);
    }
  };

  // Helper to reset form after successful creation
  const resetForm = () => {
    setOpenDropdown(false);
    setSearchVal("");
    setSelectedIds([]);
    setGroupName("");
  };

  return (
    <Box sx={{ width: "100%", position: "relative" }}>
      {error && (
        <Alert severity="error" sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}

      <Box ref={anchorRef} sx={{ position: "relative" }}>
        <TextField
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          placeholder="Search users…"
          fullWidth
          size="small"
          autoFocus
          onKeyDown={(e) => {
            if (e.key === "Enter") runManualSearch();
            if (e.key === "Escape") setOpenDropdown(false);
          }}
          InputProps={{
            endAdornment: (
              <Box
                onClick={creating || loading ? undefined : runManualSearch}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  cursor: creating || loading ? "default" : "pointer",
                  color: "var(--color-text-secondary)",
                  "&:hover": { backgroundColor: "var(--color-violet-alpha-8)" },
                }}
                title="Search"
              >
                {loading ? (
                  <CircularProgress size={16} />
                ) : (
                  <SearchIcon fontSize="small" />
                )}
              </Box>
            ),
          }}
        />
      </Box>

      <Popper
        open={openDropdown && (!!results?.length || loading)}
        anchorEl={anchorRef.current}
        placement="bottom-start"
        disablePortal
        style={{ zIndex: 1600, width: anchorRef.current?.offsetWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <Paper
          elevation={0}
          sx={{
            mt: 1,
            border: "1px solid var(--color-border)",
            borderRadius: 2,
            overflow: "hidden",
            boxShadow: "0 14px 28px var(--color-black-alpha-12)",
            backgroundColor: "var(--color-surface)",
          }}
        >
          <Box
            sx={{
              maxHeight: 380, // increased a bit to accommodate selected chips
              overflowY: "auto",
              overscrollBehavior: "contain",
            }}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            {/* ==================== SELECTED USERS SECTION ==================== */}
            {selectedCount > 0 && (
              <Box
                sx={{
                  position: "sticky",
                  top: 0,
                  zIndex: 3,
                  px: 2,
                  py: 1.5,
                  borderBottom: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                }}
              >
                <Typography
                  variant="caption"
                  fontWeight={700}
                  sx={{ mb: 1, display: "block" }}
                >
                  Selected ({selectedCount})
                </Typography>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {selectedIds.map((id) => {
                    const user = selectedUsersMap.get(String(id));
                    if (!user) return null;

                    return (
                      <Chip
                        key={id}
                        label={user.name}
                        avatar={
                          <Avatar>
                            {(user.name || "U")?.[0]?.toUpperCase() || <User />}
                          </Avatar>
                        }
                        onDelete={() => removeSelectedUser(id)}
                        deleteIcon={<CloseIcon />}
                        sx={{
                          bgcolor: "var(--color-violet-alpha-8)",
                          color: "var(--color-text)",
                          "& .MuiChip-deleteIcon": {
                            color: "var(--color-text-secondary)",
                          },
                        }}
                      />
                    );
                  })}
                </Box>

                {selectedCount > 1 && (
                  <TextField
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Group name"
                    size="small"
                    fullWidth
                    sx={{ mt: 1.5 }}
                  />
                )}

                <Button
                  variant="contained"
                  fullWidth
                  disabled={creating}
                  onClick={handleCreate}
                  sx={{ mt: 1.5, borderRadius: 2 }}
                >
                  {creating
                    ? "Creating…"
                    : selectedCount > 1
                      ? "Create Group"
                      : "Create Chat"}
                </Button>
              </Box>
            )}

            {/* ==================== SEARCH RESULTS ==================== */}
            {loading ? (
              <Box sx={{ px: 2, py: 3, textAlign: "center" }}>
                <CircularProgress size={18} />
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Searching…
                </Typography>
              </Box>
            ) : results.length > 0 ? (
              results.map((u) => {
                const isSelected = selectedIds.some(
                  (id) => String(id) === String(u.userId),
                );

                return (
                  <Box
                    key={u.userId}
                    onClick={() => toggleSelectUser(u)}
                    sx={{
                      px: 2,
                      py: 1.2,
                      cursor: creating ? "default" : "pointer",
                      borderBottom: "1px solid var(--color-border)",
                      "&:hover": {
                        backgroundColor: "var(--color-violet-alpha-8)",
                      },
                      opacity: creating ? 0.6 : 1,
                      display: "flex",
                      gap: 1.5,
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
                        }}
                      >
                        <CheckCircleIcon fontSize="small" />
                      </Box>
                    ) : (
                      <Avatar
                        src={u?.photo ? String(u.photo) : undefined}
                        sx={{ width: 36, height: 36, flex: "0 0 auto" }}
                      >
                        {(u?.name || "U")?.[0]?.toUpperCase?.() || "U"}
                      </Avatar>
                    )}

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {u.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="var(--color-text-secondary)"
                        noWrap
                      >
                        {u.email}
                      </Typography>
                    </Box>
                  </Box>
                );
              })
            ) : (
              <Box sx={{ px: 2, py: 3 }}>
                <Typography variant="body2" color="var(--color-text-secondary)">
                  No results found
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      </Popper>

      {creating && (
        <Box sx={{ mt: 1, display: "flex", alignItems: "center", gap: 1 }}>
          <CircularProgress size={16} />
          <Typography variant="caption" color="var(--color-text-secondary)">
            Creating…
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// debounce function remains the same
function debounce(func, delay) {
  let timeoutId;
  function debounced(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  }
  debounced.cancel = () => clearTimeout(timeoutId);
  return debounced;
}

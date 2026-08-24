

// // src/components/layout/Navbar.jsx
// import { useCallback, useContext, useEffect, useState } from "react";
// import {
//   AppBar,
//   Toolbar,
//   IconButton,
//   Box,
//   InputBase,
//   Button,
//   Drawer,
//   FormControl,
//   Select,
//   MenuItem,
//   useTheme,
//   Typography,
//   Badge,
//   Popper,
//   Paper,
//   List,
//   ListItem,
//   ListItemText,
//   ClickAwayListener,
//   useMediaQuery,
// } from "@mui/material";
// import MenuIcon from "@mui/icons-material/Menu";
// import ArrowRightAltOutlinedIcon from "@mui/icons-material/ArrowRightAltOutlined";
// import SearchIcon from "@mui/icons-material/Search";
// import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
// import DefaultUserProfileImage from "/assets/images/dummy-user.png";
// import { useNavigate } from "react-router-dom";
// import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
// import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
// import { AuthContext } from "../../context/AuthContext.types";
// import { useProfile } from "../../context/useProfile";
// import { useSubscription } from "../../hooks/useSubscription";
// import { useChatWidget } from "../chat/ChatWidgetContext";
// import { useAuth } from "../../hooks/useAuth";
// import { ThemeContext } from "../../theme/ThemeContext.jsx";
// import ShimmerBlock from "../common/shimmer/ShimmerBlock";
// import ListShimmer from "../common/shimmer/ListShimmer";
// import { notificationService } from "../../api";
// import { toastAPI } from "../../services/toastBridge";
// import { getErrorMessage, safeArray } from "../../utils/apiGuards";
// import { uniqueByKeys } from "../../utils/statusFilters";
// import { formatDistanceToNowStrict } from "date-fns";

// export default function Navbar({ toggleSidebar, sidebarOpen }) {
//   const theme = useTheme();
//   const { logout } = useAuth();
//   const isMobile = useMediaQuery(theme.breakpoints.down("md"));
//   const [searchOpen, setSearchOpen] = useState(false);

//   const sidebarWidth = sidebarOpen ? 260 : 65;
//   const navigate = useNavigate();
//   const [notifications, setNotifications] = useState([]);
//   const [notifLoading, setNotifLoading] = useState(false);
//   const [markAllLoading, setMarkAllLoading] = useState(false);
//   const [markingIds, setMarkingIds] = useState({});

//   const isTruthy = useCallback((value) => {
//     if (value === true || value === 1) return true;
//     if (value === false || value === 0 || value == null) return false;
//     const v = String(value).toLowerCase();
//     return v === "true" || v === "1" || v === "yes";
//   }, []);

//   const getNotifId = useCallback((notif) => notif?.notificationId, []);

//   const isNotifRead = useCallback(
//     (notif) =>
//       isTruthy(notif?.read) ||
//       isTruthy(notif?.isRead) ||
//       isTruthy(notif?.is_read),
//     [isTruthy],
//   );

//   const unreadCount = notifications.reduce(
//     (count, n) => count + (isNotifRead(n) ? 0 : 1),
//     0,
//   );
//   const hasUnread = unreadCount > 0;

//   const getNotificationTitle = useCallback(
//     (notif) =>
//       String(
//         notif?.title ?? notif?.heading ?? notif?.subject ?? "No title",
//       ).trim() || "No title",
//     [],
//   );

//   const getNotificationBody = useCallback(
//     (notif) =>
//       String(
//         notif?.body ??
//         notif?.message ??
//         notif?.description ??
//         "No details available.",
//       ).trim() || "No details available.",
//     [],
//   );

//   const getNotificationTime = useCallback((notif) => {
//     const rawDate = notif?.createdAt ?? notif?.updatedAt ?? notif?.time ?? null;
//     if (!rawDate) return "Time unavailable";

//     const parsedDate = new Date(rawDate);
//     if (Number.isNaN(parsedDate.getTime())) return "Time unavailable";

//     try {
//       return formatDistanceToNowStrict(parsedDate, { addSuffix: true });
//     } catch {
//       return "Time unavailable";
//     }
//   }, []);

//   // Notification drawer
//   const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

//   const normalizeNotifications = useCallback(
//     (data) =>
//       uniqueByKeys(
//         safeArray(data).map((n, index) => ({
//           ...n,
//           id: getNotifId(n) ?? n?.id ?? `${index}`,
//           read: isNotifRead(n),
//           _title: getNotificationTitle(n),
//           _body: getNotificationBody(n),
//           _time: getNotificationTime(n),
//         })),
//         ["notificationId", "id", "_title", "_body", "createdAt"],
//       ),
//     [
//       getNotifId,
//       getNotificationBody,
//       getNotificationTime,
//       getNotificationTitle,
//       isNotifRead,
//     ],
//   );

//   const fetchNotifications = useCallback(
//     async ({ silent = false } = {}) => {
//       try {
//         setNotifLoading(true);
//         const res = await notificationService.getAllNotifications();

//         if (res?.success === false) {
//           setNotifications([]);
//           if (!silent) {
//             toastAPI.error(res?.message || "Failed to load notifications");
//           }
//           return;
//         }

//         setNotifications(normalizeNotifications(res?.data));
//       } catch (err) {
//         setNotifications([]);
//         if (!silent) {
//           toastAPI.error(getErrorMessage(err, "Failed to load notifications"));
//         }
//       } finally {
//         setNotifLoading(false);
//       }
//     },
//     [normalizeNotifications],
//   );

//   useEffect(() => {
//     fetchNotifications({ silent: true });

//     const handleLogin = () => {
//       fetchNotifications({ silent: true });
//     };

//     window.addEventListener("auth-login", handleLogin);
//     return () => {
//       window.removeEventListener("auth-login", handleLogin);
//     };
//   }, [fetchNotifications]);

//   const handleOpenNotifDrawer = async () => {
//     setNotifDrawerOpen(true);
//     await fetchNotifications();
//   };

//   const handleMarkAsRead = async (notif) => {
//     const id = getNotifId(notif);
//     if (!id) return;
//     if (isNotifRead(notif)) return;

//     setMarkingIds((prev) => ({ ...prev, [id]: true }));
//     try {
//       const res = await notificationService.markAsRead(id);
//       if (res?.success === false) {
//         toastAPI.error(res?.message || "Failed to mark notification as read");
//         return;
//       }
//       setNotifications((prev) =>
//         prev.map((n) => (getNotifId(n) === id ? { ...n, read: true } : n)),
//       );
//     } catch (err) {
//       toastAPI.error(
//         err?.response?.data?.message || "Failed to mark notification as read",
//       );
//     } finally {
//       setMarkingIds((prev) => {
//         const next = { ...prev };
//         delete next[id];
//         return next;
//       });
//     }
//   };

//   const handleMarkAllRead = async () => {
//     if (notifications.length === 0) return;
//     setMarkAllLoading(true);
//     try {
//       const res = await notificationService.readAll();
//       if (res?.success === false) {
//         toastAPI.error(
//           res?.message || "Failed to mark all notifications as read",
//         );
//         return;
//       }
//       setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
//     } catch (err) {
//       toastAPI.error(
//         err?.response?.data?.message ||
//         "Failed to mark all notifications as read",
//       );
//     } finally {
//       setMarkAllLoading(false);
//     }
//   };

//   const handleCloseNotifDrawer = () => {
//     setNotifDrawerOpen(false);
//   };

//   // User Profile Dropdown
//   const [userAnchorEl, setUserAnchorEl] = useState(null);
//   const userMenuOpen = Boolean(userAnchorEl);

//   const handleUserMenuClick = (event) => {
//     setUserAnchorEl(event.currentTarget);
//   };

//   const handleUserMenuClose = () => {
//     setUserAnchorEl(null);
//   };

//   // 1. Better typed + safer state
//   const { profile, loading: profileLoading } = useProfile();
//   // or: useState({ profile: { name: "", role: "", image: "" } })

//   const { clearSubscription } = useSubscription();
//   const chat = useChatWidget();
//   const handleLogout = () => {
//     clearSubscription();
//     // Clear chat state so next user doesn't see previous user's chats
//     chat.closeChat?.();
//     chat.clearActiveConversation?.();
//     chat.setConversations?.([]);
//     chat.setMessages?.([]);
//     logout();
//     handleUserMenuClose();
//   };
//   // Profile data yahan se directly use karo
//   const displayName = profile?.firstName?.trim() || "--";
//   const displayEmail = profile?.email || "--";
//   const userRole = profile?.role || "Role";
//   const avatar = profile?.image || "/default-avatar.png";

//   const { themeKey, setThemeKey, themeOptions } = useContext(ThemeContext);
//   const handleThemeChange = (event) => {
//     setThemeKey(event.target.value);
//   };
//   const activeThemeOption =
//     themeOptions.find((opt) => opt.value === themeKey) || themeOptions[0];

//   const { role } = useContext(AuthContext);
//   return (
//     <AppBar
//       position="fixed"
//       color="transparent"
//       elevation={0}
//       sx={{
//         width: { xs: "100%", md: `calc(100% - ${sidebarWidth}px)` },
//         ml: { md: `${sidebarWidth}px` },
//         transition: theme.transitions.create(["margin", "width"], {
//           easing: theme.transitions.easing.sharp,
//           duration: theme.transitions.duration.enteringScreen,
//         }),
//         backgroundColor: "var(--color-neutral-50-alt5)",
//         backdropFilter: "blur(10px)",
//         borderTopLeftRadius: { xs: 0, md: "12px" },
//         p: { xs: 1, md: 1.5 },
//       }}
//     >
//       <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1, md: 2 } }}>
//         {/* Menu Toggle */}
//         <IconButton
//           data-tour="navbar-toggle"
//           onClick={toggleSidebar}
//           edge="start"
//         >
//           {sidebarOpen ? <MenuIcon /> : <ArrowRightAltOutlinedIcon />}
//         </IconButton>

//         {/* Search + Right Section */}
//         <Box
//           sx={{
//             flexGrow: 1,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "space-between",
//             gap: { xs: 1, sm: 3 },
//             ml: 1,
//           }}
//         >
//           <Box></Box>
//           {/* Desktop Search */}
//           {/* {!isMobile && (
//             <Box
//               data-tour="navbar-search"
//               sx={{
//                 display: "flex",
//                 alignItems: "center",
//                 backgroundColor: "var(--color-surface)",
//                 borderRadius: 10,
//                 px: 2,
//                 py: 0.8,
//                 boxShadow: "0px 1px 3px var(--color-black-alpha-10)",
//                 minWidth: 400,
//               }}
//             >
//               <SearchIcon sx={{ color: "var(--color-neutral-400-alt2)", mr: 1 }} />
//               <InputBase placeholder="Search..." sx={{ flexGrow: 1 }} />
//               <Button
//                 disableRipple
//                 sx={{
//                   color: "var(--color-primary)",
//                   textTransform: "none",
//                   fontWeight: 600,
//                 }}
//               >
//                 Search
//               </Button>
//             </Box>
//           )} */}

//           {/* Mobile Search Icon */}
//           {/* {isMobile && (
//             <IconButton
//               data-tour="navbar-search-mobile"
//               onClick={() => setSearchOpen(true)}
//             >
//               <SearchIcon />
//             </IconButton>
//           )} */}

//           {/* Bell + User Profile */}
//           <Box
//             sx={{
//               display: "flex",
//               alignItems: "center",
//               gap: { xs: 1, sm: 3 },
//             }}
//           >
//             <FormControl
//               size="small"
//               sx={{
//                 minWidth: 160,

//                 backgroundColor: "var(--color-surface)",

//                 borderRadius: 100,

//                 boxShadow: "0 1px 3px var(--color-black-alpha-10)",

//                 display: { xs: "none", sm: "block", textAlign: "center" },
//               }}
//             >
//               <Select
//                 value={themeKey}
//                 onChange={handleThemeChange}
//                 sx={{
//                   fontSize: "0.85rem",

//                   color: "var(--color-text-primary)",

//                   ".MuiOutlinedInput-notchedOutline": {
//                     border: "none",
//                     width: "100%",
//                   },

//                   "& .MuiSelect-select": { py: 2, px: 1.8 },
//                 }}
//                 renderValue={() => (
//                   <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
//                     <FiberManualRecordIcon
//                       sx={{
//                         fontSize: 18,
//                         color: activeThemeOption?.circle || "var(--color-primary)",
//                       }}
//                     />
//                     <Typography sx={{ fontSize: "0.85rem" }}>
//                       {activeThemeOption?.label || themeKey}
//                     </Typography>
//                   </Box>
//                 )}
//                 MenuProps={{
//                   PaperProps: {
//                     sx: {
//                       mt: 1,

//                       borderRadius: "2",

//                       boxShadow: "0 8px 24px var(--color-black-alpha-12)",

//                       backgroundColor: "var(--color-surface)",
//                     },
//                   },
//                 }}
//               >
//                 {themeOptions.map((option) => (
//                   <MenuItem key={option.value} value={option.value}>
//                     <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
//                       <FiberManualRecordIcon
//                         sx={{ fontSize: 18, color: option.circle || option.color }}
//                       />
//                       <Typography sx={{ fontSize: "0.85rem" }}>
//                         {option.label}
//                       </Typography>
//                     </Box>
//                   </MenuItem>
//                 ))}
//               </Select>
//             </FormControl>

//             {/* Notifications Bell */}

//             <Box data-tour="navbar-notification">
//               <IconButton onClick={handleOpenNotifDrawer}>
//                 <Badge
//                   badgeContent={unreadCount}
//                   color="error"
//                   overlap="circular"
//                   invisible={unreadCount === 0}
//                 >
//                   <Box
//                     sx={{
//                       display: "flex",
//                       alignItems: "center",
//                       animation: hasUnread
//                         ? "bellRing 2s infinite ease-in-out"
//                         : "none",
//                     }}
//                   >
//                     <NotificationsActiveIcon fontSize="large" />
//                   </Box>
//                 </Badge>
//               </IconButton>
//             </Box>

//             {/* User Profile with Dropdown */}
//             <Box
//               data-tour="navbar-profile"
//               display="flex"
//               alignItems="center"
//               gap={1.5}
//               onClick={handleUserMenuClick}
//               sx={{
//                 px: 2,
//                 py: 0.8,
//                 cursor: "pointer",
//                 bgcolor: "var(--color-surface)",
//                 borderRadius: "999px",
//                 boxShadow: "0px 6px 18px var(--color-black-alpha-8)",
//                 border: "1px solid var(--color-blue-alpha-75)",
//               }}
//             >
//               <Box
//                 sx={{
//                   p: 0.4,
//                   borderRadius: "50%",
//                   bgcolor: "var(--color-surface)",
//                   border: "2px solid var(--color-primary)",
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "center",
//                 }}
//               >
//                 {profileLoading ? (
//                   <ShimmerBlock width={30} height={30} radius={999} />
//                 ) : (
//                   <img
//                     src={avatar}
//                     alt="User Profile"
//                     style={{
//                       width: 30,
//                       height: 30,
//                       borderRadius: "50%",
//                       objectFit: "cover",
//                       backgroundColor: "var(--color-neutral-50-alt4)",
//                     }}
//                     onError={(e) => {
//                       e.currentTarget.src = DefaultUserProfileImage;
//                     }}
//                   />
//                 )}
//               </Box>

//               {/* User Name + Role (visible on sm and up) */}
//               <Box sx={{ display: { xs: "none", sm: "block" } }}>
//                 {profileLoading ? (
//                   <>
//                     <ShimmerBlock width={120} height={12} radius={6} />
//                     <ShimmerBlock
//                       width={80}
//                       height={10}
//                       radius={6}
//                       sx={{ mt: 0.6 }}
//                     />
//                   </>
//                 ) : (
//                   <>
//                     <Typography variant="subtitle2" fontWeight="600" noWrap>
//                       {displayName === "--" ? displayEmail : displayName}
//                     </Typography>
//                     <Typography variant="caption" color="text.secondary" noWrap>
//                       {userRole}
//                     </Typography>
//                   </>
//                 )}
//               </Box>

//               <KeyboardArrowUpIcon
//                 sx={{
//                   fontSize: 22,
//                   color: "var(--color-text-secondary)",
//                   transition: "transform 0.2s ease",
//                   transform: userMenuOpen ? "rotate(0deg)" : "rotate(180deg)",
//                 }}
//               />
//             </Box>
//           </Box>
//         </Box>
//       </Toolbar>

//       {/* Mobile Search Overlay */}
//       {isMobile && searchOpen && (
//         <Box
//           sx={{
//             position: "fixed",
//             top: 0,
//             left: 0,
//             right: 0,
//             bottom: 0,
//             bgcolor: "var(--color-black-alpha-50)",
//             zIndex: 9999,
//             display: "flex",
//             alignItems: "flex-start",
//             justifyContent: "center",
//             pt: 10,
//           }}
//           onClick={() => setSearchOpen(false)}
//         >
//           <Box
//             onClick={(e) => e.stopPropagation()}
//             sx={{
//               width: "90%",
//               bgcolor: "var(--color-surface)",
//               borderRadius: 3,
//               p: 2,
//               boxShadow: 5,
//               display: "flex",
//               alignItems: "center",
//             }}
//           >
//             <SearchIcon
//               sx={{ mr: 1, color: "var(--color-neutral-400-alt2)" }}
//             />
//             <InputBase placeholder="Search..." autoFocus sx={{ flexGrow: 1 }} />
//             <Button onClick={() => setSearchOpen(false)} color="error">
//               Cancel
//             </Button>
//           </Box>
//         </Box>
//       )}

//       {/* Notifications Drawer */}
//       <Drawer
//         anchor="right"
//         open={notifDrawerOpen}
//         onClose={handleCloseNotifDrawer}
//         sx={{
//           "& .MuiDrawer-paper": {
//             width: { xs: "100%", sm: 380 },
//             height: "100vh",
//             borderLeft: "1px solid var(--color-blue-50-alt2)",
//             overflow: "hidden",
//           },
//         }}
//       >
//         <Box>

//           <Box
//             display="flex"
//             alignItems="center"
//             justifyContent="space-between"
//             sx={{
//               px: 2,
//               py: 2,
//               borderBottom: "1px solid var(--color-border-strong)",
//               backgroundColor: "var(--color-surface)",
//               position: "sticky",
//               top: 0,
//               zIndex: 10,
//             }}
//           >
//             <Box>
//               <Typography variant="h6" fontWeight={700}>
//                 Notifications
//               </Typography>

//               {unreadCount > 0 && (
//                 <Typography variant="caption" color="text.secondary">
//                   {unreadCount} unread
//                 </Typography>
//               )}
//             </Box>

//             {unreadCount > 0 && (
//               <Button
//                 size="small"
//                 onClick={handleMarkAllRead}
//                 disabled={markAllLoading}
//                 sx={{
//                   textTransform: "none",
//                   fontWeight: 600,
//                   color: "var(--color-primary)",
//                   "&:hover": {
//                     backgroundColor: "transparent",
//                     textDecoration: "underline",
//                   },
//                 }}
//               >
//                 {markAllLoading ? "Marking..." : "Mark all as read"}
//               </Button>
//             )}
//           </Box>
//         </Box>
//         <List
//           sx={{
//             px: 2,
//             py: 2,
//             borderTop: "1px solid var(--color-neutral-200-alt5)",
//             overflow: "scroll",
//           }}
//         >
//           {notifLoading ? (
//             <Box sx={{ p: 2 }}>
//               <ListShimmer items={16} height={40} />
//             </Box>
//           ) : notifications.length > 0 ? (
//             notifications.map((notif) => {
//               const id = getNotifId(notif);
//               const read = isNotifRead(notif);
//               const highlight = !read;
//               const isMarking = Boolean(id && markingIds[id]);

//               return (
//                 <ListItem
//                   key={id ?? notif.id}
//                   sx={{
//                     mb: 1,
//                     borderRadius: 2,
//                     bgcolor: "var(--color-surface)",
//                     border: "1px solid var(--color-blue-50-alt2)",
//                     position: "relative",
//                     overflow: "hidden",
//                     display: "flex",
//                     alignItems: "flex-start",
//                     justifyContent: "space-between",
//                     gap: 2,
//                   }}
//                 >
//                   {/* LEFT CONTENT */}
//                   <Box sx={{ flex: 1, minWidth: 0 }}>
//                     <Typography
//                       variant="body2"
//                       sx={{
//                         fontSize: "0.95rem",
//                         fontWeight: !read ? 700 : 600,
//                         mb: 0.5,
//                         wordBreak: "break-word",
//                       }}
//                     >
//                       {notif?._title || "No title"}
//                     </Typography>

//                     <Typography
//                       variant="body2"
//                       sx={{
//                         color: "var(--color-text-secondary)",
//                         lineHeight: 1.5,
//                         mb: 1,
//                         wordBreak: "break-word",
//                       }}
//                     >
//                       {notif?._body || "No details available."}
//                     </Typography>

//                     <Box
//                       sx={{
//                         display: "flex",
//                         alignItems: "center",
//                         gap: 0.75,
//                         color: "var(--color-text-tertiary)",
//                       }}
//                     >
//                       <AccessTimeIcon sx={{ fontSize: 14 }} />
//                       <Typography variant="caption">
//                         {notif?._time || "Time unavailable"}
//                       </Typography>
//                     </Box>
//                   </Box>

//                   {/* RIGHT ACTION */}
//                   {!read && (
//                     <Box
//                       sx={{
//                         flexShrink: 0,
//                         display: "flex",
//                         alignItems: "flex-start",
//                       }}
//                     >
//                       <Button
//                         size="small"
//                         onClick={() => handleMarkAsRead(notif)}
//                         disabled={isMarking}
//                         sx={{
//                           textTransform: "none",
//                           whiteSpace: "nowrap",
//                           alignSelf: "flex-start",
//                           mt: 0.5,
//                         }}
//                       >
//                         Mark read
//                       </Button>
//                     </Box>
//                   )}
//                 </ListItem>

//               );
//             })
//           ) : (
//             <Box sx={{ p: 4, textAlign: "center" }}>
//               <Typography>No notifications</Typography>
//             </Box>
//           )}
//         </List>
//       </Drawer>

//       {/* User Profile Dropdown Menu */}
//       <Popper
//         open={userMenuOpen}
//         anchorEl={userAnchorEl}
//         placement="bottom-end"
//         modifiers={[{ name: "offset", options: { offset: [0, 12] } }]}
//         sx={{ zIndex: 1300 }}
//       >
//         <ClickAwayListener onClickAway={handleUserMenuClose}>
//           <Paper
//             elevation={0}
//             sx={{
//               width: 220,
//               borderRadius: 1,
//               border: "1px solid var(--color-border-strong)",
//               bgcolor: "var(--color-surface)",
//               boxShadow: "0px 4px 12px var(--color-black-alpha-8)",
//               overflow: "hidden",
//             }}
//           >
//             <Box
//               sx={{
//                 p: 1.5,
//                 borderBottom: "1px solid var(--color-border-strong)",
//                 cursor: "pointer",
//                 "&:hover": {
//                   bgcolor: "var(--color-blue-50-alt11)",
//                 },
//                 transition: "background-color 0.2s ease",
//               }}
//             // onClick={() => {
//             //   handleUserMenuClose();
//             //   navigate("/personalDetails");
//             // }}
//             >
//               <Box sx={{ display: { xs: "none", sm: "block" } }}>
//                 {profileLoading ? (
//                   <>
//                     <ShimmerBlock width={120} height={12} radius={6} />
//                     <ShimmerBlock
//                       width={80}
//                       height={10}
//                       radius={6}
//                       sx={{ mt: 0.6 }}
//                     />
//                   </>
//                 ) : (
//                   <>
//                     <Typography variant="subtitle2" fontWeight="600" noWrap>
//                       {displayName === "--" ? displayEmail : displayName}
//                     </Typography>
//                     <Typography variant="caption" color="text.secondary" noWrap>
//                       {userRole}
//                     </Typography>
//                   </>
//                 )}
//               </Box>
//               {/* <Typography
//                     variant="body1"
//                     fontWeight={500}
//                     color="text.primary"
//                     >
//                     Profile
//                   </Typography> */}
//             </Box>
//             {role === "admin" && (
//               <>
//                 <Box
//                   sx={{
//                     p: 1.5,
//                     borderBottom: "1px solid var(--color-border-strong)",
//                     cursor: "pointer",
//                     "&:hover": {
//                       bgcolor: "var(--color-blue-50-alt11)",
//                     },
//                     transition: "background-color 0.2s ease",
//                   }}
//                   onClick={() => {
//                     handleUserMenuClose();
//                     navigate("/profile");
//                   }}
//                 >
//                   <Typography
//                     variant="body1"
//                     fontWeight={500}
//                     color="text.primary"
//                   >
//                     Profile
//                   </Typography>
//                 </Box>

//                 <Box
//                   sx={{
//                     p: 1.5,
//                     borderBottom: "1px solid var(--color-border-strong)",
//                     cursor: "pointer",
//                     "&:hover": {
//                       bgcolor: "var(--color-blue-50-alt11)",
//                     },
//                     transition: "background-color 0.2s ease",
//                   }}
//                   onClick={() => {
//                     handleUserMenuClose();
//                     navigate("/mySubscription"); // ✅ Add your subscription route
//                   }}
//                 >
//                   <Typography
//                     variant="body1"
//                     fontWeight={500}
//                     color="text.primary"
//                   >
//                     My Subscription
//                   </Typography>
//                 </Box>
//               </>
//             )}
//             {role === "employee" && (
//               <>
//                 <Box
//                   sx={{
//                     p: 1.5,
//                     borderBottom: "1px solid var(--color-border-strong)",
//                     cursor: "pointer",
//                     "&:hover": {
//                       bgcolor: "var(--color-blue-50-alt11)",
//                     },
//                     transition: "background-color 0.2s ease",
//                   }}
//                   onClick={() => {
//                     handleUserMenuClose();
//                     navigate("/personalDetails");
//                   }}
//                 >
//                   <Typography
//                     variant="body1"
//                     fontWeight={500}
//                     color="text.primary"
//                   >
//                     Profile
//                   </Typography>
//                 </Box>
//               </>
//             )}
//             {role === "super_admin" && (
//               <>
//                 <Box
//                   sx={{
//                     p: 1.5,
//                     borderBottom: "1px solid var(--color-border-strong)",
//                     cursor: "pointer",
//                     "&:hover": {
//                       bgcolor: "var(--color-blue-50-alt11)",
//                     },
//                     transition: "background-color 0.2s ease",
//                   }}
//                   onClick={() => {
//                     handleUserMenuClose();
//                     navigate("/settings/profile");
//                   }}
//                 >
//                   <Typography
//                     variant="body1"
//                     fontWeight={500}
//                     color="text.primary"
//                   >
//                     Profile
//                   </Typography>
//                 </Box>
//               </>
//             )}
//             {/* Logout */}
//             <Box
//               sx={{
//                 p: 1.5,
//                 cursor: "pointer",
//                 bgcolor: "var(--color-red-50-alt2)",
//                 borderTop: "1px solid var(--color-border-strong)",
//                 "&:hover": {
//                   bgcolor: "var(--color-red-50)",
//                 },
//                 transition: "background-color 0.2s ease",
//               }}
//               onClick={handleLogout}
//             >
//               <Typography
//                 variant="body1"
//                 fontWeight={500}
//                 color="var(--color-red-400-alt3)"
//               >
//                 Logout
//               </Typography>
//             </Box>
//           </Paper>
//         </ClickAwayListener>
//       </Popper>

//       {/* Bell Ring Animation */}
//       <style data-jsx="true" data-global="true">{`
//                 @keyframes bellRing {
//                     0%, 100% { transform: rotate(0deg); }
//                     10% { transform: rotate(25deg); }
//                     20% { transform: rotate(-22deg); }
//                     30% { transform: rotate(15deg); }
//                     40% { transform: rotate(-11deg); }
//                     50% { transform: rotate(6deg); }
//                     60% { transform: rotate(-4deg); }
//                     70% { transform: rotate(3deg); }
//                     80% { transform: rotate(-2deg); }
//                     90% { transform: rotate(1deg); }
//                 }
//                 @keyframes notifHighlight {
//                     0% { opacity: 1; }
//                     50% { opacity: 0; }
//                     100% { opacity: 1; }
//                 }
//             `}</style>
//     </AppBar>
//   );
// }


// src/components/layout/Navbar.jsx
import { useCallback, useContext, useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  InputBase,
  Button,
  Drawer,
  FormControl,
  Select,
  MenuItem,
  useTheme,
  Typography,
  Badge,
  Popper,
  Paper,
  List,
  ListItem,
  ListItemText,
  ClickAwayListener,
  useMediaQuery,
  Chip,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ArrowRightAltOutlinedIcon from "@mui/icons-material/ArrowRightAltOutlined";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import DefaultUserProfileImage from "/assets/images/dummy-user.png";
import { useNavigate } from "react-router-dom";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { AuthContext } from "../../context/AuthContext.types";
import { useProfile } from "../../context/useProfile";
import { useSubscription } from "../../hooks/useSubscription";
import { useAuth } from "../../hooks/useAuth";
import { ThemeContext } from "../../theme/ThemeContext.jsx";
import ShimmerBlock from "../common/shimmer/ShimmerBlock";
import ListShimmer from "../common/shimmer/ListShimmer";
import { notificationService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { getErrorMessage, safeArray } from "../../utils/apiGuards";
import { uniqueByKeys } from "../../utils/statusFilters";
import { formatDistanceToNowStrict } from "date-fns";
import DemoRoleSwitcher from "./DemoRoleSwitcher";
import { usePeopleOS } from "../../features/peopleos/context/usePeopleOS";
import GlobalCountrySwitcher from "../../features/peopleos/components/GlobalCountrySwitcher";

export default function Navbar({ toggleSidebar, sidebarOpen }) {
  const theme = useTheme();
  const { logout } = useAuth();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [searchOpen, setSearchOpen] = useState(false);
  const { setCommandOpen } = usePeopleOS();

  const sidebarWidth = sidebarOpen ? 260 : 65;
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [markAllLoading, setMarkAllLoading] = useState(false);
  const [markingIds, setMarkingIds] = useState({});

  const isTruthy = useCallback((value) => {
    if (value === true || value === 1) return true;
    if (value === false || value === 0 || value == null) return false;
    const v = String(value).toLowerCase();
    return v === "true" || v === "1" || v === "yes";
  }, []);

  const getNotifId = useCallback((notif) => notif?.notificationId, []);

  const isNotifRead = useCallback(
    (notif) =>
      isTruthy(notif?.read) ||
      isTruthy(notif?.isRead) ||
      isTruthy(notif?.is_read),
    [isTruthy],
  );

  const unreadCount = notifications.reduce(
    (count, n) => count + (isNotifRead(n) ? 0 : 1),
    0,
  );
  const hasUnread = unreadCount > 0;

  const getNotificationTitle = useCallback(
    (notif) =>
      String(
        notif?.title ?? notif?.heading ?? notif?.subject ?? "No title",
      ).trim() || "No title",
    [],
  );

  const getNotificationBody = useCallback(
    (notif) =>
      String(
        notif?.body ??
        notif?.message ??
        notif?.description ??
        "No details available.",
      ).trim() || "No details available.",
    [],
  );

  const getNotificationTime = useCallback((notif) => {
    const rawDate = notif?.createdAt ?? notif?.updatedAt ?? notif?.time ?? null;
    if (!rawDate) return "Time unavailable";

    const parsedDate = new Date(rawDate);
    if (Number.isNaN(parsedDate.getTime())) return "Time unavailable";

    try {
      return formatDistanceToNowStrict(parsedDate, { addSuffix: true });
    } catch {
      return "Time unavailable";
    }
  }, []);

  // Notification drawer
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  const normalizeNotifications = useCallback(
    (data) =>
      uniqueByKeys(
        safeArray(data).map((n, index) => ({
          ...n,
          id: getNotifId(n) ?? n?.id ?? `${index}`,
          read: isNotifRead(n),
          _title: getNotificationTitle(n),
          _body: getNotificationBody(n),
          _time: getNotificationTime(n),
        })),
        ["notificationId", "id", "_title", "_body", "createdAt"],
      ),
    [
      getNotifId,
      getNotificationBody,
      getNotificationTime,
      getNotificationTitle,
      isNotifRead,
    ],
  );

  const fetchNotifications = useCallback(
    async ({ silent = false } = {}) => {
      try {
        setNotifLoading(true);
        const res = await notificationService.getAllNotifications();

        if (res?.success === false) {
          setNotifications([]);
          if (!silent) {
            toastAPI.error(res?.message || "Failed to load notifications");
          }
          return;
        }

        setNotifications(normalizeNotifications(res?.data));
      } catch (err) {
        setNotifications([]);
        if (!silent) {
          toastAPI.error(getErrorMessage(err, "Failed to load notifications"));
        }
      } finally {
        setNotifLoading(false);
      }
    },
    [normalizeNotifications],
  );

  useEffect(() => {
    fetchNotifications({ silent: true });

    const handleLogin = () => {
      fetchNotifications({ silent: true });
    };

    window.addEventListener("auth-login", handleLogin);
    return () => {
      window.removeEventListener("auth-login", handleLogin);
    };
  }, [fetchNotifications]);

  const handleOpenNotifDrawer = async () => {
    setNotifDrawerOpen(true);
    await fetchNotifications();
  };

  const handleMarkAsRead = async (notif) => {
    const id = getNotifId(notif);
    if (!id) return;
    if (isNotifRead(notif)) return;

    setMarkingIds((prev) => ({ ...prev, [id]: true }));
    try {
      const res = await notificationService.markAsRead(id);
      if (res?.success === false) {
        toastAPI.error(res?.message || "Failed to mark notification as read");
        return;
      }
      setNotifications((prev) =>
        prev.map((n) => (getNotifId(n) === id ? { ...n, read: true } : n)),
      );
    } catch (err) {
      toastAPI.error(
        err?.response?.data?.message || "Failed to mark notification as read",
      );
    } finally {
      setMarkingIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const handleMarkAllRead = async () => {
    if (notifications.length === 0) return;
    setMarkAllLoading(true);
    try {
      const res = await notificationService.readAll();
      if (res?.success === false) {
        toastAPI.error(
          res?.message || "Failed to mark all notifications as read",
        );
        return;
      }
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      toastAPI.error(
        err?.response?.data?.message ||
        "Failed to mark all notifications as read",
      );
    } finally {
      setMarkAllLoading(false);
    }
  };

  const handleCloseNotifDrawer = () => {
    setNotifDrawerOpen(false);
  };

  // User Profile Dropdown
  const [userAnchorEl, setUserAnchorEl] = useState(null);
  const userMenuOpen = Boolean(userAnchorEl);

  const handleUserMenuClick = (event) => {
    setUserAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserAnchorEl(null);
  };

  // 1. Better typed + safer state
  const { profile, loading: profileLoading } = useProfile();
  // or: useState({ profile: { name: "", role: "", image: "" } })

  const { clearSubscription } = useSubscription();
  const handleLogout = () => {
    clearSubscription();
    // Logout first, then clean up — prevents chat re-renders during token removal
    logout();
    handleUserMenuClose();
  };
  // Profile data yahan se directly use karo
  const displayName = profile?.firstName?.trim() || "--";
  const displayEmail = profile?.email || "--";
  const userRole = profile?.displayRole || profile?.role || "Role";
  const avatar = profile?.image || "/default-avatar.png";

  const { themeKey, setThemeKey, themeOptions } = useContext(ThemeContext);
  const handleThemeChange = (event) => {
    setThemeKey(event.target.value);
  };
  const activeThemeOption =
    themeOptions.find((opt) => opt.value === themeKey) || themeOptions[0];

  const { role } = useContext(AuthContext);
  return (
    <AppBar
      position="fixed"
      color="transparent"
      elevation={0}
      sx={{
        width: { xs: "100%", md: `calc(100% - ${sidebarWidth}px)` },
        ml: { md: `${sidebarWidth}px` },
        transition: theme.transitions.create(["margin", "width"], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
        backgroundColor: "var(--color-neutral-50-alt5)",
        backdropFilter: "blur(10px)",
        borderTopLeftRadius: { xs: 0, md: "12px" },
        p: { xs: 1, md: 1.5 },
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1, md: 2 } }}>
        {/* Menu Toggle */}
        <IconButton
          data-tour="navbar-toggle"
          onClick={toggleSidebar}
          edge="start"
        >
          {sidebarOpen ? <MenuIcon /> : <ArrowRightAltOutlinedIcon />}
        </IconButton>

        {/* Search + Right Section */}
        <Box
          sx={{
            flexGrow: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: { xs: 1, sm: 3 },
            ml: 1,
          }}
        >
          <Button
            data-tour="navbar-search"
            onClick={() => setCommandOpen(true)}
            startIcon={<SearchIcon />}
            aria-label="Open global search and command palette"
            sx={{
              display: { xs: "none", sm: "flex" },
              minWidth: { sm: 250, lg: 360 },
              justifyContent: "flex-start",
              px: 1.75,
              py: 1,
              color: "text.secondary",
              bgcolor: "var(--color-surface)",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2.5,
              textTransform: "none",
              boxShadow: "0 2px 10px var(--color-black-alpha-10)",
            }}
          >
            <Box component="span" flex={1} textAlign="left">Search people or jump anywhere</Box>
            <Chip label="⌘ K" size="small" variant="outlined" sx={{ ml: 1, height: 23 }} />
          </Button>
          <IconButton
            data-tour="navbar-search-mobile"
            aria-label="Open search"
            onClick={() => setCommandOpen(true)}
            sx={{ display: { xs: "inline-flex", sm: "none" } }}
          >
            <SearchIcon />
          </IconButton>
          {/* Desktop Search */}
          {/* {!isMobile && (
            <Box
              data-tour="navbar-search"
              sx={{
                display: "flex",
                alignItems: "center",
                backgroundColor: "var(--color-surface)",
                borderRadius: 10,
                px: 2,
                py: 0.8,
                boxShadow: "0px 1px 3px var(--color-black-alpha-10)",
                minWidth: 400,
              }}
            >
              <SearchIcon sx={{ color: "var(--color-neutral-400-alt2)", mr: 1 }} />
              <InputBase placeholder="Search..." sx={{ flexGrow: 1 }} />
              <Button
                disableRipple
                sx={{
                  color: "var(--color-primary)",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                Search
              </Button>
            </Box>
          )} */}

          {/* Mobile Search Icon */}
          {/* {isMobile && (
            <IconButton
              data-tour="navbar-search-mobile"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon />
            </IconButton>
          )} */}

          {/* Bell + User Profile */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 0.75, sm: 1.5, xl: 2 },
            }}
          >
            <GlobalCountrySwitcher />
            <FormControl
              size="small"
              sx={{
                minWidth: 160,

                backgroundColor: "var(--color-surface)",

                borderRadius: 100,

                boxShadow: "0 1px 3px var(--color-black-alpha-10)",

                display: { xs: "none", xl: "block", textAlign: "center" },
              }}
            >
              <Select
                value={themeKey}
                onChange={handleThemeChange}
                sx={{
                  fontSize: "0.85rem",

                  color: "var(--color-text-primary)",

                  ".MuiOutlinedInput-notchedOutline": {
                    border: "none",
                    width: "100%",
                  },

                  "& .MuiSelect-select": { py: 2, px: 1.8 },
                }}
                renderValue={() => (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <FiberManualRecordIcon
                      sx={{
                        fontSize: 18,
                        color: activeThemeOption?.circle || "var(--color-primary)",
                      }}
                    />
                    <Typography sx={{ fontSize: "0.85rem" }}>
                      {activeThemeOption?.label || themeKey}
                    </Typography>
                  </Box>
                )}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      mt: 1,

                      borderRadius: "2",

                      boxShadow: "0 8px 24px var(--color-black-alpha-12)",

                      backgroundColor: "var(--color-surface)",
                    },
                  },
                }}
              >
                {themeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <FiberManualRecordIcon
                        sx={{ fontSize: 18, color: option.circle || option.color }}
                      />
                      <Typography sx={{ fontSize: "0.85rem" }}>
                        {option.label}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Notifications Bell */}

            <Box data-tour="navbar-notification">
              <IconButton onClick={handleOpenNotifDrawer}>
                <Badge
                  badgeContent={unreadCount}
                  color="error"
                  overlap="circular"
                  invisible={unreadCount === 0}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      animation: hasUnread
                        ? "bellRing 2s infinite ease-in-out"
                        : "none",
                    }}
                  >
                    <NotificationsActiveIcon fontSize="large" />
                  </Box>
                </Badge>
              </IconButton>
            </Box>

            {/* User Profile with Dropdown */}
            <Box
              data-tour="navbar-profile"
              display="flex"
              alignItems="center"
              gap={1.5}
              onClick={handleUserMenuClick}
              sx={{
                px: 2,
                py: 0.8,
                cursor: "pointer",
                bgcolor: "var(--color-surface)",
                borderRadius: "999px",
                boxShadow: "0px 6px 18px var(--color-black-alpha-8)",
                border: "1px solid var(--color-blue-alpha-75)",
              }}
            >
              <Box
                sx={{
                  p: 0.4,
                  borderRadius: "50%",
                  bgcolor: "var(--color-surface)",
                  border: "2px solid var(--color-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {profileLoading ? (
                  <ShimmerBlock width={30} height={30} radius={999} />
                ) : (
                  <img
                    src={avatar}
                    alt="User Profile"
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      objectFit: "cover",
                      backgroundColor: "var(--color-neutral-50-alt4)",
                    }}
                    onError={(e) => {
                      e.currentTarget.src = DefaultUserProfileImage;
                    }}
                  />
                )}
              </Box>

              {/* User Name + Role (visible on sm and up) */}
              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                {profileLoading ? (
                  <>
                    <ShimmerBlock width={120} height={12} radius={6} />
                    <ShimmerBlock
                      width={80}
                      height={10}
                      radius={6}
                      sx={{ mt: 0.6 }}
                    />
                  </>
                ) : (
                  <>
                    <Typography variant="subtitle2" fontWeight="600" noWrap>
                      {displayName === "--" ? displayEmail : displayName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {userRole}
                    </Typography>
                  </>
                )}
              </Box>

              <KeyboardArrowUpIcon
                sx={{
                  fontSize: 22,
                  color: "var(--color-text-secondary)",
                  transition: "transform 0.2s ease",
                  transform: userMenuOpen ? "rotate(0deg)" : "rotate(180deg)",
                }}
              />
            </Box>
          </Box>
        </Box>
      </Toolbar>

      {/* Mobile Search Overlay */}
      {isMobile && searchOpen && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: "var(--color-black-alpha-50)",
            zIndex: 9999,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            pt: 10,
          }}
          onClick={() => setSearchOpen(false)}
        >
          <Box
            onClick={(e) => e.stopPropagation()}
            sx={{
              width: "90%",
              bgcolor: "var(--color-surface)",
              borderRadius: 3,
              p: 2,
              boxShadow: 5,
              display: "flex",
              alignItems: "center",
            }}
          >
            <SearchIcon
              sx={{ mr: 1, color: "var(--color-neutral-400-alt2)" }}
            />
            <InputBase placeholder="Search..." autoFocus sx={{ flexGrow: 1 }} />
            <Button onClick={() => setSearchOpen(false)} color="error">
              Cancel
            </Button>
          </Box>
        </Box>
      )}

      {/* Notifications Drawer */}
      <Drawer
        anchor="right"
        open={notifDrawerOpen}
        onClose={handleCloseNotifDrawer}
        sx={{
          "& .MuiDrawer-paper": {
            width: { xs: "100%", sm: 380 },
            height: "100vh",
            borderLeft: "1px solid var(--color-blue-50-alt2)",
            overflow: "hidden",
          },
        }}
      >
        <Box>

          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              px: 2,
              py: 2,
              borderBottom: "1px solid var(--color-border-strong)",
              backgroundColor: "var(--color-surface)",
              position: "sticky",
              top: 0,
              zIndex: 10,
            }}
          >
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Notifications
              </Typography>

              {unreadCount > 0 && (
                <Typography variant="caption" color="text.secondary">
                  {unreadCount} unread
                </Typography>
              )}
            </Box>

            {unreadCount > 0 && (
              <Button
                size="small"
                onClick={handleMarkAllRead}
                disabled={markAllLoading}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  color: "var(--color-primary)",
                  "&:hover": {
                    backgroundColor: "transparent",
                    textDecoration: "underline",
                  },
                }}
              >
                {markAllLoading ? "Marking..." : "Mark all as read"}
              </Button>
            )}
          </Box>
        </Box>
        <List
          sx={{
            px: 2,
            py: 2,
            borderTop: "1px solid var(--color-neutral-200-alt5)",
            overflow: "scroll",
          }}
        >
          {notifLoading ? (
            <Box sx={{ p: 2 }}>
              <ListShimmer items={16} height={40} />
            </Box>
          ) : notifications.length > 0 ? (
            notifications.map((notif) => {
              const id = getNotifId(notif);
              const read = isNotifRead(notif);
              const isMarking = Boolean(id && markingIds[id]);

              return (
                <ListItem
                  key={id ?? notif.id}
                  sx={{
                    mb: 1,
                    borderRadius: 2,
                    bgcolor: "var(--color-surface)",
                    border: "1px solid var(--color-blue-50-alt2)",
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  {/* LEFT CONTENT */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "0.95rem",
                        fontWeight: !read ? 700 : 600,
                        mb: 0.5,
                        wordBreak: "break-word",
                      }}
                    >
                      {notif?._title || "No title"}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        color: "var(--color-text-secondary)",
                        lineHeight: 1.5,
                        mb: 1,
                        wordBreak: "break-word",
                      }}
                    >
                      {notif?._body || "No details available."}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.75,
                        color: "var(--color-text-tertiary)",
                      }}
                    >
                      <AccessTimeIcon sx={{ fontSize: 14 }} />
                      <Typography variant="caption">
                        {notif?._time || "Time unavailable"}
                      </Typography>
                    </Box>
                  </Box>

                  {/* RIGHT ACTION */}
                  {!read && (
                    <Box
                      sx={{
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "flex-start",
                      }}
                    >
                      <Button
                        size="small"
                        onClick={() => handleMarkAsRead(notif)}
                        disabled={isMarking}
                        sx={{
                          textTransform: "none",
                          whiteSpace: "nowrap",
                          alignSelf: "flex-start",
                          mt: 0.5,
                        }}
                      >
                        Mark read
                      </Button>
                    </Box>
                  )}
                </ListItem>

              );
            })
          ) : (
            <Box sx={{ p: 4, textAlign: "center" }}>
              <Typography>No notifications</Typography>
            </Box>
          )}
        </List>
      </Drawer>

      {/* User Profile Dropdown Menu */}
      <Popper
        open={userMenuOpen}
        anchorEl={userAnchorEl}
        placement="bottom-end"
        modifiers={[{ name: "offset", options: { offset: [0, 12] } }]}
        sx={{ zIndex: 1300 }}
      >
        <ClickAwayListener onClickAway={handleUserMenuClose}>
          <Paper
            elevation={0}
            sx={{
              width: 280,
              borderRadius: 1,
              border: "1px solid var(--color-border-strong)",
              bgcolor: "var(--color-surface)",
              boxShadow: "0px 4px 12px var(--color-black-alpha-8)",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                p: 1.5,
                borderBottom: "1px solid var(--color-border-strong)",
                cursor: "pointer",
                "&:hover": {
                  bgcolor: "var(--color-blue-50-alt11)",
                },
                transition: "background-color 0.2s ease",
              }}
            // onClick={() => {
            //   handleUserMenuClose();
            //   navigate("/personalDetails");
            // }}
            >
              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                {profileLoading ? (
                  <>
                    <ShimmerBlock width={120} height={12} radius={6} />
                    <ShimmerBlock
                      width={80}
                      height={10}
                      radius={6}
                      sx={{ mt: 0.6 }}
                    />
                  </>
                ) : (
                  <>
                    <Typography variant="subtitle2" fontWeight="600" noWrap>
                      {displayName === "--" ? displayEmail : displayName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {userRole}
                    </Typography>
                  </>
                )}
              </Box>
              {/* <Typography
                    variant="body1"
                    fontWeight={500}
                    color="text.primary"
                    >
                    Profile
                  </Typography> */}
            </Box>
            <DemoRoleSwitcher onSwitch={handleUserMenuClose} />
            {role === "admin" && (
              <>
                <Box
                  sx={{
                    p: 1.5,
                    borderBottom: "1px solid var(--color-border-strong)",
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "var(--color-blue-50-alt11)",
                    },
                    transition: "background-color 0.2s ease",
                  }}
                  onClick={() => {
                    handleUserMenuClose();
                    navigate("/profile");
                  }}
                >
                  <Typography
                    variant="body1"
                    fontWeight={500}
                    color="text.primary"
                  >
                    Profile
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 1.5,
                    borderBottom: "1px solid var(--color-border-strong)",
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "var(--color-blue-50-alt11)",
                    },
                    transition: "background-color 0.2s ease",
                  }}
                  onClick={() => {
                    handleUserMenuClose();
                    navigate("/mySubscription"); // ✅ Add your subscription route
                  }}
                >
                  <Typography
                    variant="body1"
                    fontWeight={500}
                    color="text.primary"
                  >
                    My Subscription
                  </Typography>
                </Box>
              </>
            )}
            {role === "employee" && (
              <>
                <Box
                  sx={{
                    p: 1.5,
                    borderBottom: "1px solid var(--color-border-strong)",
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "var(--color-blue-50-alt11)",
                    },
                    transition: "background-color 0.2s ease",
                  }}
                  onClick={() => {
                    handleUserMenuClose();
                    navigate("/personalDetails");
                  }}
                >
                  <Typography
                    variant="body1"
                    fontWeight={500}
                    color="text.primary"
                  >
                    Profile
                  </Typography>
                </Box>
              </>
            )}
            {role === "super_admin" && (
              <>
                <Box
                  sx={{
                    p: 1.5,
                    borderBottom: "1px solid var(--color-border-strong)",
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "var(--color-blue-50-alt11)",
                    },
                    transition: "background-color 0.2s ease",
                  }}
                  onClick={() => {
                    handleUserMenuClose();
                    navigate("/settings/profile");
                  }}
                >
                  <Typography
                    variant="body1"
                    fontWeight={500}
                    color="text.primary"
                  >
                    Profile
                  </Typography>
                </Box>
              </>
            )}
            {/* Logout */}
            <Box
              sx={{
                p: 1.5,
                cursor: "pointer",
                bgcolor: "var(--color-red-50-alt2)",
                borderTop: "1px solid var(--color-border-strong)",
                "&:hover": {
                  bgcolor: "var(--color-red-50)",
                },
                transition: "background-color 0.2s ease",
              }}
              onClick={handleLogout}
            >
              <Typography
                variant="body1"
                fontWeight={500}
                color="var(--color-red-400-alt3)"
              >
                Logout
              </Typography>
            </Box>
          </Paper>
        </ClickAwayListener>
      </Popper>

      {/* Bell Ring Animation */}
      <style data-jsx="true" data-global="true">{`
                @keyframes bellRing {
                    0%, 100% { transform: rotate(0deg); }
                    10% { transform: rotate(25deg); }
                    20% { transform: rotate(-22deg); }
                    30% { transform: rotate(15deg); }
                    40% { transform: rotate(-11deg); }
                    50% { transform: rotate(6deg); }
                    60% { transform: rotate(-4deg); }
                    70% { transform: rotate(3deg); }
                    80% { transform: rotate(-2deg); }
                    90% { transform: rotate(1deg); }
                }
                @keyframes notifHighlight {
                    0% { opacity: 1; }
                    50% { opacity: 0; }
                    100% { opacity: 1; }
                }
            `}</style>
    </AppBar>
  );
}

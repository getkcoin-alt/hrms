


// // src/components/layout/Sidebar.jsx
// import React, { useContext, useEffect, useMemo, useState } from "react";
// import {
//   Drawer,
//   List,
//   ListItemButton,
//   ListItemIcon,
//   ListItemText,
//   Divider,
//   Box,
//   IconButton,
//   Collapse,
//   Tooltip,
// } from "@mui/material";
// import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
// import MenuOpenIcon from "@mui/icons-material/MenuOpen";
// import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import ExpandLessIcon from "@mui/icons-material/ExpandLess";
// import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
// import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
// import SubscriptionsOutlinedIcon from "@mui/icons-material/SubscriptionsOutlined";
// import ReceiptOutlinedIcon from "@mui/icons-material/ReceiptOutlined";
// import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
// import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
// import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
// import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
// import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
// import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
// import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
// import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
// import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
// import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
// import BeachAccessOutlinedIcon from "@mui/icons-material/BeachAccessOutlined";
// import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
// import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
// import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
// import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
// import ContactMailOutlinedIcon from "@mui/icons-material/ContactMailOutlined";
// import MonitorHeartOutlinedIcon from "@mui/icons-material/MonitorHeartOutlined";
// import AppsOutlinedIcon from "@mui/icons-material/AppsOutlined";
// import LeaderboardOutlinedIcon from "@mui/icons-material/LeaderboardOutlined";
// import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { AuthContext } from "../../context/AuthContext.types";
// import { useProfile } from "../../context/useProfile";
// import { useSubscription } from "../../hooks/useSubscription";
// import { getLockedSidebarIds } from "../../config/featureMap";
// import hierarchyService from "../../api/services/hierarchy.service";

// const drawerWidth = 260;
// const collapsedWidth = 65;

// const super_admin = [
//   {
//     id: "Dashboard",
//     text: "Dashboard",
//     icon: DashboardOutlinedIcon,
//     path: "/dashboard",
//   },
//   {
//     id: "Companies",
//     text: "Companies",
//     icon: BusinessOutlinedIcon,
//     path: "/companies",
//   },
//   // { id: 'Contact', text: 'Contact Requests', icon: ContactRequestIcon, path: '/contact-requests' },
//   {
//     id: "SubscriptionPlans",
//     text: "Subscription Plans",
//     icon: SubscriptionsOutlinedIcon,
//     path: "/subscription-plans",
//   },
//   { id: "Invoices", text: "Invoices", icon: ReceiptOutlinedIcon, path: "/invoices" },
//   {
//     id: "Admin",
//     text: "Admin",
//     icon: AdminPanelSettingsOutlinedIcon,
//     path: "/admin",
//   },
//   {
//     id: "Inbound",
//     text: "Inbound Requests",
//     icon: ContactMailOutlinedIcon,
//     // icon: MailOutlineOutlinedIcon,
//     path: "/inbound",
//   },


//   {
//     id: "BlogCMS",
//     text: "Blog CMS",
//     icon: ArticleOutlinedIcon,
//     path: "/blog-cms",
//   },

//   // {
//   //   id: "MoreApps",
//   //   text: "More Apps",
//   //   icon: AppsOutlinedIcon,
//   //   path: "#",
//   //   subItems: [
//   //     {
//   //       id: "LeadManagement",
//   //       text: "Lead Management",
//   //       icon: LeaderboardOutlinedIcon,
//   //       path: "/app/lead-management",
//   //       isExternal: true,
//   //     },
//   //   ],
//   // },
//   // {
//   //   id: "Settings",
//   //   text: "Settings",
//   //   icon: SettingsOutlinedIcon,
//   //   path: "/settings/general-settings",
//   //   subItems: [
//   //     {
//   //       id: "GeneralSettings",
//   //       text: "General Settings",
//   //       // icon: SettingsIcon,
//   //       path: "/settings/general-settings",
//   //     },
//   //     {
//   //       id: "EmailTemplates",
//   //       text: "Email Templates",
//   //       // icon: SettingsIcon,
//   //       path: "/settings/email-templates",
//   //     },
//   //     {
//   //       id: "PaymentSettings",
//   //       text: "Payment Settings",
//   //       // icon: SettingsIcon,
//   //       path: "/settings/payment-settings",
//   //     },
//   //     {
//   //       id: "Language",
//   //       text: "Language",
//   //       // icon: SettingsIcon,
//   //       path: "/settings/language-settings",
//   //     },
//   //     // {
//   //     //   id: "GoogleCaptcha",
//   //     //   text: "Google Captcha",
//   //     //   icon: SettingsIcon,
//   //     //   path: "/settings/google-captcha",
//   //     // },
//   //     {
//   //       id: "ProfileDetails",
//   //       text: "Profile Details",
//   //       icon: SettingsOutlinedIcon,
//   //       path: "/settings/profile",
//   //     },
//   //   ],
//   // },
// ];

// const admin = [
//   {
//     id: "Dashboard",
//     text: "Dashboard",
//     icon: DashboardOutlinedIcon,
//     path: "/dashboard",
//   },
//   {
//     id: "Employees",
//     text: "Employees",
//     icon: GroupsOutlinedIcon,
//     path: "/employees",
//     subItems: [
//       {
//         id: "EmployeeDetails",
//         text: "Employee Details",
//         // icon: SettingsIcon,
//         path: "/employees",
//       },
//       {
//         id: "DepartmentDetails",
//         text: "Department Details",
//         // icon: SettingsIcon,
//         path: "/departments",
//       },
//       {
//         id: "DesignationDetails",
//         text: "Designation Details",
//         // icon: SettingsIcon,
//         path: "/designation",
//       },
//       {
//         id: "Managers",
//         text: "Managers",
//         path: "/employees/managers",
//       },
//       {
//         id: "OrgChart",
//         text: "Org Chart",
//         path: "/employees/org-chart",
//       },
//     ],
//   },
//   {
//     id: "Attendance",
//     text: "Attendance",
//     icon: AssignmentTurnedInOutlinedIcon,
//     path: "/attendances/mark",
//     subItems: [
//       {
//         id: "MarkAttendances",
//         text: "Mark Attendances",
//         // icon: SettingsIcon,
//         path: "/attendances/mark",
//       },
//       {
//         id: "ViewAttendances",
//         text: "View Attendances",
//         // icon: SettingsIcon,
//         path: "/attendances/view",
//       },
//     ],
//   },
//   {
//     id: "LeaveManagement",
//     text: "Leave Management",
//     icon: EventNoteOutlinedIcon,
//     path: "/leave-management/leave-type",
//     subItems: [
//       {
//         id: "LeaveType",
//         text: "Leave Type",
//         // icon: ContactRequestIcon,
//         path: "/leave-management/leave-type",
//       },
//       {
//         id: "AssignLeave",
//         text: "Assign Leave",
//         // icon: ContactRequestIcon,
//         path: "/leave-management/assign-leave",
//       },
//       {
//         id: "LeaveApplication",
//         text: "Leave Application",
//         // icon: ContactRequestIcon,
//         path: "/leave-management/leave-application",
//       },
//     ],
//   },
//   // {
//   //   id: "Recruitment",
//   //   text: "Recruitment",
//   //   icon: SusbscriptionIcon,
//   //   path: "/recruitment/job-opening",
//   //   subItems: [
//   //     {
//   //       id: "Job Openings",
//   //       text: "Job Openings",
//   //       icon: SusbscriptionIcon,
//   //       path: "/recruitment/job-opening",
//   //     },
//   //     {
//   //       id: "Job Applications",
//   //       text: "Job Applications",
//   //       icon: SusbscriptionIcon,
//   //       path: "/recruitment/job-applications",
//   //     },
//   //   ],
//   // },
//   {
//     id: "Appraisals",
//     text: "Appraisals",
//     icon: WorkOutlineOutlinedIcon,
//     path: "/appraisals",
//   },
//   {
//     id: "PayrollManagement",
//     text: "Payroll Management",
//     icon: PaymentsOutlinedIcon,
//     path: "/payroll-management/payroll",
//     subItems: [
//       {
//         id: "Payroll",
//         text: "Payroll",
//         // icon: ContactRequestIcon,
//         path: "/payroll-management/payroll",
//       },
//       {
//         id: "Allowance Details",
//         text: "Allowance Details",
//         // icon: ContactRequestIcon,
//         path: "/payroll-management/allowance",
//       },
//       {
//         id: "Deduction Details",
//         text: "Deduction Details",
//         // icon: ContactRequestIcon,
//         path: "/payroll-management/deduction",
//       },
//     ],
//   },
//   {
//     id: "MyDocument",
//     text: " Employee Documents",
//     icon: DescriptionOutlinedIcon,
//     path: "/documents",
//   },
//   {
//     id: "Reimbursement",
//     text: "Reimbursement",
//     icon: ReceiptLongOutlinedIcon,
//     path: "/reimbursement",
//   },

//   {
//     id: "JobManagement",
//     text: "Job Management",
//     icon: WorkOutlineOutlinedIcon,
//     path: "/job-management/dashboard",
//     subItems: [
//       {
//         id: "JobDashboard",
//         text: "Job Dashboard",
//         path: "/job-management/dashboard",
//       },
//       {
//         id: "ManageJobs",
//         text: "Manage Jobs",
//         path: "/job-management/manage-jobs",
//       },
//       {
//         id: "ApplicationDetails",
//         text: "Application Details",
//         path: "/job-management/application-details",
//       },
//     ],
//   },
//   {
//     id: "Holiday",
//     text: "Holiday",
//     icon: EventAvailableOutlinedIcon,
//     path: "/holiday",
//   },
//   {
//     id: "Announcement",
//     text: "Announcement",
//     icon: CampaignOutlinedIcon,
//     path: "/announcement",
//   },
//   {
//     id: "Notification",
//     text: "Notification",
//     icon: CampaignOutlinedIcon,
//     path: "/notification",
//   },
//   {
//     id: "HealthMonitor",
//     text: "Health Monitor",
//     icon: MonitorHeartOutlinedIcon,
//     path: "/health-monitor",
//   },
//   {
//     id: "Subscription",
//     text: "Subscription",
//     icon: CampaignOutlinedIcon,
//     path: "/subscription",
//   },
//   // {
//   //   id: "MoreApps",
//   //   text: "More Apps",
//   //   icon: AppsOutlinedIcon,
//   //   path: "#",
//   //   subItems: [
//   //     {
//   //       id: "LeadManagement",
//   //       text: "Lead Management",
//   //       icon: LeaderboardOutlinedIcon,
//   //       path: "/app/lead-management",
//   //       isExternal: true,
//   //     },
//   //   ],
//   // },
//   // {
//   //   id: "Notification",
//   //   text: "Notification",
//   //   icon: AdminIcon,
//   //   path: "/notification",
//   // },
// ];

// const employee = [
//   {
//     id: "Dashboard",
//     text: "Dashboard",
//     icon: DashboardOutlinedIcon,
//     path: "/dashboard",
//   },
//   {
//     id: "PersonalDetails",
//     text: "Personal Details",
//     icon: PersonOutlineOutlinedIcon,
//     path: "/personalDetails",
//   },
//   {
//     id: "DepartmentDetails",
//     text: "Department Details",
//     icon: ApartmentOutlinedIcon,
//     path: "/departments",
//   },
//   {
//     id: "Attendances",
//     text: "Attendances",
//     icon: AssignmentTurnedInOutlinedIcon,
//     path: "/attendance",
//   },
//   {
//     id: "LeaveManagement",
//     text: "Leave Management",
//     icon: EventNoteOutlinedIcon,
//     path: "/leave-management",
//   },
//   {
//     id: "MyTeam",
//     text: "My Team",
//     icon: GroupsOutlinedIcon,
//     path: "/my-team",
//     subItems: [
//       {
//         id: "MyTeamMembers",
//         text: "Team Members",
//         path: "/my-team",
//       },
//       {
//         id: "TeamLeaves",
//         text: "Team Leaves",
//         path: "/team-leaves",
//       },
//     ],
//   },
//   {
//     id: "JobOpenings",
//     text: "Job Openings",
//     icon: WorkOutlineOutlinedIcon,
//     path: "/job-openings",
//   },
//   {
//     id: "Reimbursement",
//     text: "Reimbursement",
//     icon: ReceiptLongOutlinedIcon,
//     path: "/reimbursement",
//   },
//   {
//     id: "PayrollManagement",
//     text: "My Payroll",
//     icon: PaymentsOutlinedIcon,
//     path: "/payroll-management",
//   },
//   {
//     id: "MyDocument",
//     text: "My Document",
//     icon: DescriptionOutlinedIcon,
//     path: "/documents",
//   },
//   {
//     id: "Holiday",
//     text: "Holiday",
//     icon: EventAvailableOutlinedIcon,
//     path: "/holiday",
//   },
//   {
//     id: "Announcement",
//     text: "Announcement",
//     icon: CampaignOutlinedIcon,
//     path: "/announcement",
//   },
//   // {
//   //   id: "MoreApps",
//   //   text: "More Apps",
//   //   icon: AppsOutlinedIcon,
//   //   path: "#",
//   //   subItems: [
//   //     {
//   //       id: "LeadManagement",
//   //       text: "Lead Management",
//   //       icon: LeaderboardOutlinedIcon,
//   //       path: "/app/lead-management",
//   //       isExternal: true,
//   //     },
//   //   ],
//   // },
//   // {
//   //   id: "Notification",
//   //   text: "Notification",
//   //   icon: AdminIcon,
//   //   path: "/notification",
//   // },
// ];

// export default function Sidebar({ open, toggleSidebar, isMobile }) {
//   const { role } = useContext(AuthContext);
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { profile } = useProfile();
//   const { allowedFeatures } = useSubscription();
//   const [logoError, setLogoError] = useState(false);
//   const [openSubmenu, setOpenSubmenu] = useState({});
//   const [isManager, setIsManager] = useState(false);

//   // Check if employee has reportees (is a manager)
//   useEffect(() => {
//     if (role !== "employee") return;
//     hierarchyService.getMyReportees()
//       .then((res) => {
//         setIsManager(res?.count > 0);
//       })
//       .catch(() => setIsManager(false));
//   }, [role]);

//   // Feature gating — locked sidebar items for current plan
//   // Admin sees locked items with lock icon, employee items are hidden entirely
//   // Super admin sees everything, no gating
//   const lockedIds = useMemo(() => {
//     if (role === "super_admin") return new Set();
//     return getLockedSidebarIds(allowedFeatures || []);
//   }, [role, allowedFeatures]);
//   const [hoveredItem, setHoveredItem] = useState(null);
//   const [anchorEl, setAnchorEl] = useState(null);
//   const baseMenuItems =
//     role === "super_admin" ? super_admin : role === "admin" ? admin : employee;

//   // Hide "Team Leaves" for non-manager employees
//   const menuItems = useMemo(() => {
//     if (role === "employee" && !isManager) {
//       return baseMenuItems.filter((item) => item.id !== "MyTeam");
//     }
//     return baseMenuItems;
//   }, [baseMenuItems, role, isManager]);

//   // Sidebar logo always comes from the login-time profile API (`/profile/getProfile`).
//   // This keeps navbar + sidebar consistent and updates instantly when ProfileContext updates.
//   const companyLogo = profile?.companyLogo;

//   useEffect(() => {
//     setLogoError(false);
//   }, [companyLogo]);
//   useEffect(() => {
//     // हर बार route change होने पर (navigation) hovered popup hide करो
//     setHoveredItem(null);
//     setAnchorEl(null);
//   }, [location.pathname]);
//   useEffect(() => {
//     menuItems.forEach((item) => {
//       if (item.subItems) {
//         const hasActiveChild = item.subItems.some((sub) =>
//           location.pathname.startsWith(sub.path),
//         );
//         if (hasActiveChild) {
//           setOpenSubmenu((prev) => ({
//             ...prev,
//             [item.text]: true,
//           }));
//         }
//       }
//     });
//   }, [location.pathname, menuItems]);

//   const closeAllSubmenus = () => {
//     setOpenSubmenu({});
//   };

//   const handleToggleSubmenu = (text, item) => {
//     const isCurrentlyOpen = openSubmenu[text];
//     closeAllSubmenus();
//     if (!isCurrentlyOpen) {
//       setOpenSubmenu({
//         [text]: true,
//       });
//       // Only navigate if not already on a route under this parent
//       if (!location.pathname.startsWith(item.path)) {
//         navigate(item.path);
//       }
//     }
//     // If it was open, we close it (no navigation needed, as we're just closing)
//   };

//   const isParentActive = (item) => {
//     if (!item.path) return false;
//     if (item.path === "/") {
//       return location.pathname === "/";
//     }
//     if (item.subItems) {
//       return item.subItems.some((sub) =>
//         location.pathname.startsWith(sub.path),
//       );
//     }
//     return location.pathname.startsWith(item.path);
//   };

//   const MenuItem = ({ item }) => {
//     const hasChildren = !!item.subItems?.length;
//     const active = isParentActive(item);
//     const isOpen = openSubmenu[item.text];
//     const IconComponent = item.icon || null;
//     const isLocked = lockedIds.has(item.id);
//     // Unique data-tour ID har item ke liye
//     const tourId = `sidebar-${item.id.toLowerCase()}`;
//     return (
//       <Box
//         sx={{ position: "relative" }}
//         onMouseEnter={(e) => {
//           if (!open) {
//             setHoveredItem(item.id);
//             setAnchorEl(e.currentTarget);
//           }
//         }}
//         onMouseLeave={() => {
//           if (!open) {
//             setHoveredItem(null);
//             setAnchorEl(null);
//           }
//         }}
//       >
//         {/* Main Menu Item */}
//         <Tooltip title={isLocked ? "Upgrade plan to unlock" : ""} placement="right" arrow>
//           <ListItemButton
//             data-tour={tourId}
//             component={isLocked ? "div" : hasChildren && open ? "div" : item.path === "#" ? "div" : Link}
//             to={isLocked ? undefined : hasChildren && open ? undefined : item.path === "#" ? undefined : item.path}
//             onClick={() => {
//               if (isLocked) {
//                 navigate("/subscription");
//                 return;
//               }
//               if (hasChildren) {
//                 if (open) {
//                   handleToggleSubmenu(item.text, item);
//                 }
//               } else {
//                 closeAllSubmenus();
//               }
//             }}
//             sx={{
//               display: "flex",
//               justifyContent: `${open ? "start" : "center"}`,
//               borderRadius: 2,
//               mb: 0.5,
//               minHeight: 48,
//               opacity: isLocked ? 0.5 : 1,
//               bgcolor: active && !isLocked ? "var(--color-indigo-alpha-70)" : "transparent",
//               color: active && !isLocked
//                 ? "var(--color-surface)"
//                 : "var(--color-white-alpha-78)",
//               "&:hover": {
//                 bgcolor: isLocked ? "rgba(255,255,255,0.05)" : "var(--color-indigo-alpha-70)",
//                 color: "var(--color-surface)",
//               },
//               pl: `${open ? 2 : 1}`,
//               pr: `${open ? 2 : 1}`,
//             }}
//           >
//             <ListItemIcon
//               sx={{
//                 minWidth: "fit-content",
//                 mr: `${open ? "0.7rem" : 0}`,
//                 color: "inherit",
//               }}
//             >
//               <IconComponent
//                 sx={{
//                   fontSize: 22,
//                   color: "inherit",
//                 }}
//               />
//             </ListItemIcon>
//             {open && (
//               <ListItemText
//                 primary={item.text}
//                 primaryTypographyProps={{
//                   whiteSpace: "nowrap",
//                   fontSize: "0.875rem",
//                 }}
//               />
//             )}
//             {/* {open && hasChildren && (openSubmenu[item.text] ? <ExpandLessIcon /> : <ExpandMoreIcon />)} */}
//             {open && isLocked && (
//               <LockOutlinedIcon sx={{ ml: "auto", fontSize: 16, color: "var(--color-white-alpha-78)", opacity: 0.6 }} />
//             )}
//             {open && hasChildren && !isLocked && (
//               <Box
//                 data-tour={`${tourId}-arrow`}
//                 sx={{ ml: "auto", display: "flex", alignItems: "center", pl: 1 }}
//               >
//                 {openSubmenu[item.text] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
//               </Box>
//             )}
//           </ListItemButton>
//         </Tooltip>
//         {/* Submenu Items — hidden for locked features */}
//         {open && hasChildren && !isLocked && (
//           <Collapse
//             in={isOpen}
//             timeout={400}
//             easing="ease-in-out"
//             unmountOnExit
//           >
//             <Box sx={{ position: "relative", ml: 1.5, pl: 3 }}>
//               {/* Vertical connecting line - full height tak chalegi */}
//               <Box
//                 sx={{
//                   position: "absolute",
//                   left: "12px", // var(--color-amber-500) dot ke center se line niklegi
//                   top: 0,
//                   bottom: 0,
//                   width: "2px",
//                   bgcolor: "var(--color-surface)", // var(--color-surface) line (tum var(--color-neutral-200-alt7) ya light var(--color-purple-700) bhi kar sakte ho)
//                   opacity: 0.4, // thoda light kar do Figma vibe ke liye
//                   // borderLeft: '2px dashed var(--color-surface)', // agar dotted chahiye to ye use karo
//                 }}
//               />
//               {item.subItems.map((sub) => {
//                 const subActive = !sub.isExternal && location.pathname.startsWith(sub.path);
//                 const subTourId = `sidebar-${item.id.toLowerCase()}-${sub.id.toLowerCase()}`;
//                 return (
//                   <ListItemButton
//                     data-tour={subTourId}
//                     key={sub.text}
//                     component={sub.isExternal ? "div" : Link}
//                     to={sub.isExternal ? undefined : sub.path}
//                     onClick={sub.isExternal ? () => {
//                       const token = localStorage.getItem("token");
//                       const leadCrmUrl = import.meta.env.VITE_LEAD_CRM_URL || "http://localhost:5174";
//                       window.open(`${leadCrmUrl}/auth/verify?token=${token}`, "_blank");
//                     } : undefined}
//                     sx={{
//                       position: "relative", // important - var(--color-amber-500) dot ke liye
//                       py: 1.2,
//                       mb: 0.8, // thoda space sub-items ke beech
//                       borderRadius: 2,
//                       minHeight: 48,
//                       bgcolor: subActive
//                         ? "var(--color-indigo-alpha-70)"
//                         : "transparent",
//                       color: subActive
//                         ? "var(--color-surface)"
//                         : "var(--color-white-alpha-78)",
//                       "&:hover": {
//                         bgcolor: "var(--color-indigo-alpha-70)",
//                         color: "var(--color-surface)",
//                       },
//                       transition: "all 0.3s ease", // background, color, padding sab smooth
//                       "& .MuiListItemIcon-root": {
//                         transition: "transform 0.3s ease", // icon ko thoda pop feel ke liye (optional)
//                       },
//                       "&:hover .MuiListItemIcon-root": {
//                         transform: "scale(1.1)", // optional nice hover effect
//                       },
//                     }}
//                   >
//                     {/* Orange Circle Dot - Timeline point */}
//                     <Box
//                       sx={{
//                         position: "absolute",
//                         left: "-16px", // line ke center pe dot
//                         top: "50%",
//                         transform: "translateY(-50%)",
//                         width: 10,
//                         height: 10,
//                         borderRadius: "50%",
//                         bgcolor: "var(--color-orange-300-alt4)", // var(--color-amber-500) color (Figma wala shade)
//                         border: "3px solid var(--color-surface)", // var(--color-surface) border for contrast
//                         zIndex: 2, // line ke upar dikhe
//                         boxShadow: "0 0 0 3px var(--color-orange-alpha-30)", // glow effect (optional)
//                       }}
//                     />
//                     <ListItemText
//                       primary={sub.text}
//                       primaryTypographyProps={{
//                         fontSize: "0.82rem",
//                       }}
//                     />
//                   </ListItemButton>
//                 );
//               })}
//             </Box>
//           </Collapse>
//         )}
//         {/* Collapsed Hover Popup - Isme bhi tour ke liye data-tour daal sakte ho (optional) */}
//         {/* Hover Label - Ab 100% hat jayega */}
//         {!open && hoveredItem === item.id && anchorEl && (
//           <Box
//             sx={{
//               position: "fixed",
//               left: anchorEl.getBoundingClientRect().right + 0,
//               top:
//                 anchorEl.getBoundingClientRect().top +
//                 (anchorEl.offsetHeight - 36) / 2,
//               px: 2,
//               pointerEvents: "auto",
//             }}
//           >
//             <Box
//               sx={{
//                 bgcolor: "var(--color-indigo-300)",
//                 color: "var(--color-surface)",
//                 py: 1.2,
//                 px: 2.2,
//                 borderRadius: 1,
//                 fontSize: "0.9rem",
//                 boxShadow: "0 8px 25px var(--color-black-alpha-50)",
//                 zIndex: 9999,
//                 whiteSpace: "nowrap",
//                 border: "1px solid var(--color-white-alpha-15)",
//               }}
//             >
//               <Box sx={{ fontSize: "0.9rem" }}>{item.text}</Box>
//               {hasChildren && (
//                 <>
//                   <Divider
//                     sx={{ bgcolor: "var(--color-white-alpha-30)", mt: 1 }}
//                   />
//                   <List disablePadding>
//                     {item.subItems.map((sub) => {
//                       const isSubActive = !sub.isExternal && location.pathname.startsWith(
//                         sub.path,
//                       );
//                       return (
//                         <ListItemButton
//                           key={sub.text}
//                           component={sub.isExternal ? "div" : Link}
//                           to={sub.isExternal ? undefined : sub.path}
//                           onClick={sub.isExternal ? () => {
//                             const token = localStorage.getItem("token");
//                             const leadCrmUrl = import.meta.env.VITE_LEAD_CRM_URL || "http://localhost:5174";
//                             window.open(`${leadCrmUrl}/auth/verify?token=${token}`, "_blank");
//                           } : undefined}
//                           sx={{
//                             cursor: "pointer",
//                             py: 0.5,
//                             pl: 2,
//                             pr: 4,
//                             color: isSubActive
//                               ? "var(--color-surface)"
//                               : "var(--color-neutral-50)",
//                             bgcolor: isSubActive
//                               ? "var(--color-indigo-alpha-51)"
//                               : "transparent",
//                             "&:hover": {
//                               bgcolor: "var(--color-indigo-alpha-51)",
//                               color: "var(--color-surface)",
//                             },
//                           }}
//                         >
//                           <ListItemText primary={sub.text} />
//                         </ListItemButton>
//                       );
//                     })}
//                   </List>
//                 </>
//               )}
//             </Box>
//           </Box>
//         )}
//       </Box>
//     );
//   };

//   const drawerContent = (
//     <>
//       <Box sx={{ p: 0, textAlign: "center" }}>
//         <Box
//           sx={{
//             p: 1.2,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//           }}
//         >
//           <img
//             onClick={() => navigate("/")}
//             src={
//               !logoError && companyLogo
//                 ? companyLogo
//                 : open
//                   ? "/assets/Scriza.svg"
//                   : "/assets/logo.png"
//             }
//             alt="Company logo"
//             onError={() => setLogoError(true)}
//             style={{
//               cursor: "pointer",
//               height: 68,
//               width: "auto",
//               maxWidth: "60%",
//               objectFit: "contain",
//               display: "block",
//               bgcolor: "#525252",
//             }}
//           />
//         </Box>
//         <Divider sx={{ bgcolor: "var(--color-neutral-200-alt6)" }} />
//         {isMobile && open && (
//           <IconButton
//             onClick={toggleSidebar}
//             sx={{
//               position: "absolute",
//               right: 0,
//               top: 77,
//               bgcolor: "var(--color-surface)",
//               color: "var(--color-indigo-300)",
//             }}
//           >
//             <MenuOpenIcon sx={{ fontSize: 15 }} />
//           </IconButton>
//         )}
//       </Box>
//       <Divider sx={{ bgcolor: "var(--color-white-alpha-15)" }} />
//       <List sx={{ px: 1, py: 1 }}>
//         {menuItems
//           .filter((item) => {
//             // Employees: hide locked items entirely
//             if (role === "employee" && lockedIds.has(item.id)) return false;
//             return true;
//           })
//           .map((item) => (
//             <MenuItem key={item.text} item={item} />
//           ))}
//       </List>
//     </>
//   );

//   return isMobile ? (
//     <Drawer
//       variant="temporary"
//       open={open}
//       onClose={toggleSidebar}
//       ModalProps={{ keepMounted: true }}
//       sx={{
//         transition: "width 0.3s ease",
//         "& .MuiDrawer-paper": {
//           width: drawerWidth,
//           background: "var(--color-indigo-300)",
//           color: "var(--color-surface)",
//         },
//       }}
//     >
//       {drawerContent}
//     </Drawer>
//   ) : (
//     <Drawer
//       variant="permanent"
//       open={open}
//       sx={{
//         width: open ? drawerWidth : collapsedWidth,
//         flexShrink: 0,
//         transition: "width 0.3s ease",
//         "& .MuiDrawer-paper": {
//           width: open ? drawerWidth : collapsedWidth,
//           background: "var(--color-indigo-300) ",
//           // background: "linear-gradient(-25deg, var(--color-indigo-300) 85%, var(--color-indigo-200-alt3) 100%)",
//           color: "var(--color-surface)",
//           position: "fixed",
//           height: "100vh",
//           overflowX: "hidden",
//           transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
//           borderRight: "none",
//         },
//       }}
//     >
//       {drawerContent}
//     </Drawer>
//   );
// }




// src/components/layout/Sidebar.jsx
import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  IconButton,
  Collapse,
  Tooltip,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import SubscriptionsOutlinedIcon from "@mui/icons-material/SubscriptionsOutlined";
import ReceiptOutlinedIcon from "@mui/icons-material/ReceiptOutlined";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
import BeachAccessOutlinedIcon from "@mui/icons-material/BeachAccessOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
import ContactMailOutlinedIcon from "@mui/icons-material/ContactMailOutlined";
import MonitorHeartOutlinedIcon from "@mui/icons-material/MonitorHeartOutlined";
import AppsOutlinedIcon from "@mui/icons-material/AppsOutlined";
import LeaderboardOutlinedIcon from "@mui/icons-material/LeaderboardOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import Diversity3OutlinedIcon from "@mui/icons-material/Diversity3Outlined";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext.types";
import { useProfile } from "../../context/useProfile";
import { useSubscription } from "../../hooks/useSubscription";
import { getLockedSidebarIds } from "../../config/featureMap";
import hierarchyService from "../../api/services/hierarchy.service";

const drawerWidth = 260;
const collapsedWidth = 65;

const super_admin = [
  { id: "Home", text: "Home", icon: DashboardOutlinedIcon, path: "/dashboard" },
  { id: "MyWork", text: "My Work", icon: AssignmentTurnedInOutlinedIcon, path: "/my-work" },
  { id: "AllApps", text: "All Apps", icon: AppsOutlinedIcon, path: "/apps" },
  {
    id: "Platform", text: "Platform", icon: BusinessOutlinedIcon, path: "/companies",
    subItems: [
      { id: "Companies", text: "Organizations", path: "/companies" },
      { id: "Admin", text: "Administrators", path: "/admin" },
      { id: "Inbound", text: "Inbound Requests", path: "/inbound" },
    ],
  },
  {
    id: "Commercial", text: "Commercial", icon: SubscriptionsOutlinedIcon, path: "/subscription-plans",
    subItems: [
      { id: "SubscriptionPlans", text: "Subscription Plans", path: "/subscription-plans" },
      { id: "Invoices", text: "Invoices", path: "/invoices" },
    ],
  },
  { id: "Insights", text: "Insights", icon: LeaderboardOutlinedIcon, path: "/insights" },
  { id: "Workflows", text: "Workflows", icon: BoltOutlinedIcon, path: "/workflows" },
  { id: "Community", text: "Community", icon: Diversity3OutlinedIcon, path: "/community" },
  { id: "CountryOS", text: "Country OS", icon: PublicOutlinedIcon, path: "/country-os" },
  { id: "ScrizaAI", text: "Scriza AI", icon: AutoAwesomeOutlinedIcon, path: "/scriza-ai" },
  {
    id: "CMS", text: "Content", icon: ArticleOutlinedIcon, path: "/blog-cms",
    subItems: [
      { id: "Blogs", text: "Blogs", path: "/blog-cms" },
      { id: "Categories", text: "Categories", path: "/categories" },
      { id: "Promotions", text: "Promotions", path: "/promotions" },
    ],
  },
  { id: "ProfileDetails", text: "Profile", icon: SettingsOutlinedIcon, path: "/settings/profile" },
];

const ADMIN_LEGACY = [
  {
    id: "Dashboard",
    text: "Dashboard",
    icon: DashboardOutlinedIcon,
    path: "/dashboard",
  },
  {
    id: "Employees",
    text: "Employees",
    icon: GroupsOutlinedIcon,
    path: "/employees",
    subItems: [
      {
        id: "EmployeeDetails",
        text: "Employee Details",
        // icon: SettingsIcon,
        path: "/employees",
      },
      {
        id: "DepartmentDetails",
        text: "Department Details",
        // icon: SettingsIcon,
        path: "/departments",
      },
      {
        id: "DesignationDetails",
        text: "Designation Details",
        // icon: SettingsIcon,
        path: "/designation",
      },
      {
        id: "Managers",
        text: "Managers",
        path: "/employees/managers",
      },
      {
        id: "OrgChart",
        text: "Org Chart",
        path: "/employees/org-chart",
      },
    ],
  },
  {
    id: "Attendance",
    text: "Attendance",
    icon: AssignmentTurnedInOutlinedIcon,
    path: "/attendances/mark",
    subItems: [
      {
        id: "MarkAttendances",
        text: "Mark Attendances",
        // icon: SettingsIcon,
        path: "/attendances/mark",
      },
      {
        id: "ViewAttendances",
        text: "View Attendances",
        // icon: SettingsIcon,
        path: "/attendances/view",
      },
    ],
  },
  {
    id: "LeaveManagement",
    text: "Leave Management",
    icon: EventNoteOutlinedIcon,
    path: "/leave-management/leave-type",
    subItems: [
      {
        id: "LeaveType",
        text: "Leave Type",
        // icon: ContactRequestIcon,
        path: "/leave-management/leave-type",
      },
      {
        id: "AssignLeave",
        text: "Assign Leave",
        // icon: ContactRequestIcon,
        path: "/leave-management/assign-leave",
      },
      {
        id: "LeaveApplication",
        text: "Leave Application",
        // icon: ContactRequestIcon,
        path: "/leave-management/leave-application",
      },
    ],
  },
  // {
  //   id: "Recruitment",
  //   text: "Recruitment",
  //   icon: SusbscriptionIcon,
  //   path: "/recruitment/job-opening",
  //   subItems: [
  //     {
  //       id: "Job Openings",
  //       text: "Job Openings",
  //       icon: SusbscriptionIcon,
  //       path: "/recruitment/job-opening",
  //     },
  //     {
  //       id: "Job Applications",
  //       text: "Job Applications",
  //       icon: SusbscriptionIcon,
  //       path: "/recruitment/job-applications",
  //     },
  //   ],
  // },
  {
    id: "Appraisals",
    text: "Appraisals",
    icon: WorkOutlineOutlinedIcon,
    path: "/appraisals",
  },
  {
    id: "PayrollManagement",
    text: "Payroll Management",
    icon: PaymentsOutlinedIcon,
    path: "/payroll-management/payroll",
    subItems: [
      {
        id: "Payroll",
        text: "Payroll",
        // icon: ContactRequestIcon,
        path: "/payroll-management/payroll",
      },
      {
        id: "Allowance Details",
        text: "Allowance Details",
        // icon: ContactRequestIcon,
        path: "/payroll-management/allowance",
      },
      {
        id: "Deduction Details",
        text: "Deduction Details",
        // icon: ContactRequestIcon,
        path: "/payroll-management/deduction",
      },
    ],
  },
  {
    id: "MyDocument",
    text: " Employee Documents",
    icon: DescriptionOutlinedIcon,
    path: "/documents",
  },
  {
    id: "Reimbursement",
    text: "Reimbursement",
    icon: ReceiptLongOutlinedIcon,
    path: "/reimbursement",
  },

  {
    id: "JobManagement",
    text: "Job Management",
    icon: WorkOutlineOutlinedIcon,
    path: "/job-management/dashboard",
    subItems: [
      {
        id: "JobDashboard",
        text: "Job Dashboard",
        path: "/job-management/dashboard",
      },
      {
        id: "ManageJobs",
        text: "Manage Jobs",
        path: "/job-management/manage-jobs",
      },
      {
        id: "ApplicationDetails",
        text: "Application Details",
        path: "/job-management/application-details",
      },
    ],
  },
  {
    id: "Holiday",
    text: "Holiday",
    icon: EventAvailableOutlinedIcon,
    path: "/holiday",
  },
  {
    id: "Announcement",
    text: "Announcement",
    icon: CampaignOutlinedIcon,
    path: "/announcement",
  },
  {
    id: "Notification",
    text: "Notification",
    icon: CampaignOutlinedIcon,
    path: "/notification",
  },
  {
    id: "HealthMonitor",
    text: "Health Monitor",
    icon: MonitorHeartOutlinedIcon,
    path: "/health-monitor",
  },
  {
    id: "Subscription",
    text: "Subscription",
    icon: CampaignOutlinedIcon,
    path: "/subscription",
  },
  // {
  //   id: "MoreApps",
  //   text: "More Apps",
  //   icon: AppsOutlinedIcon,
  //   path: "#",
  //   subItems: [
  //     {
  //       id: "LeadManagement",
  //       text: "Lead Management",
  //       icon: LeaderboardOutlinedIcon,
  //       path: "/app/lead-management",
  //       isExternal: true,
  //     },
  //   ],
  // },
  // {
  //   id: "Notification",
  //   text: "Notification",
  //   icon: AdminIcon,
  //   path: "/notification",
  // },
];

const EMPLOYEE_LEGACY = [
  {
    id: "Dashboard",
    text: "Dashboard",
    icon: DashboardOutlinedIcon,
    path: "/dashboard",
  },
  {
    id: "PersonalDetails",
    text: "Personal Details",
    icon: PersonOutlineOutlinedIcon,
    path: "/personalDetails",
  },
  {
    id: "DepartmentDetails",
    text: "Department Details",
    icon: ApartmentOutlinedIcon,
    path: "/departments",
  },
  {
    id: "Attendances",
    text: "Attendances",
    icon: AssignmentTurnedInOutlinedIcon,
    path: "/attendance",
  },
  {
    id: "LeaveManagement",
    text: "Leave Management",
    icon: EventNoteOutlinedIcon,
    path: "/leave-management",
  },
  {
    id: "MyTeam",
    text: "My Team",
    icon: GroupsOutlinedIcon,
    path: "/my-team",
    subItems: [
      {
        id: "MyTeamMembers",
        text: "Team Members",
        path: "/my-team",
      },
      {
        id: "TeamLeaves",
        text: "Team Leaves",
        path: "/team-leaves",
      },
    ],
  },
  {
    id: "JobOpenings",
    text: "Job Openings",
    icon: WorkOutlineOutlinedIcon,
    path: "/job-openings",
  },
  {
    id: "Reimbursement",
    text: "Reimbursement",
    icon: ReceiptLongOutlinedIcon,
    path: "/reimbursement",
  },
  {
    id: "PayrollManagement",
    text: "My Payroll",
    icon: PaymentsOutlinedIcon,
    path: "/payroll-management",
  },
  {
    id: "MyDocument",
    text: "My Document",
    icon: DescriptionOutlinedIcon,
    path: "/documents",
  },
  {
    id: "Holiday",
    text: "Holiday",
    icon: EventAvailableOutlinedIcon,
    path: "/holiday",
  },
  {
    id: "Announcement",
    text: "Announcement",
    icon: CampaignOutlinedIcon,
    path: "/announcement",
  },
  // {
  //   id: "MoreApps",
  //   text: "More Apps",
  //   icon: AppsOutlinedIcon,
  //   path: "#",
  //   subItems: [
  //     {
  //       id: "LeadManagement",
  //       text: "Lead Management",
  //       icon: LeaderboardOutlinedIcon,
  //       path: "/app/lead-management",
  //       isExternal: true,
  //     },
  //   ],
  // },
  // {
  //   id: "Notification",
  //   text: "Notification",
  //   icon: AdminIcon,
  //   path: "/notification",
  // },
];

const peopleOSAdmin = [
  { id: "Home", text: "Home", icon: DashboardOutlinedIcon, path: "/dashboard" },
  { id: "MyWork", text: "My Work", icon: AssignmentTurnedInOutlinedIcon, path: "/my-work" },
  { id: "AllApps", text: "All Apps", icon: AppsOutlinedIcon, path: "/apps" },
  {
    id: "People", text: "People", icon: GroupsOutlinedIcon, path: "/employees",
    subItems: [
      { id: "EmployeeDetails", text: "People Directory", path: "/employees" },
      { id: "AddEmployee", text: "Add Employee", path: "/employees/add" },
      { id: "DepartmentDetails", text: "Departments", path: "/departments" },
      { id: "OrgChart", text: "Org Chart", path: "/employees/org-chart" },
      { id: "MyDocument", text: "Documents", path: "/documents" },
    ],
  },
  {
    id: "Time", text: "Time", icon: EventNoteOutlinedIcon, path: "/attendances/view",
    subItems: [
      { id: "ViewAttendances", text: "Attendance", path: "/attendances/view" },
      { id: "LeaveApplication", text: "Leave", path: "/leave-management/leave-application" },
      { id: "Holiday", text: "Holidays", path: "/holiday" },
    ],
  },
  {
    id: "Talent", text: "Talent", icon: WorkOutlineOutlinedIcon, path: "/job-management/dashboard",
    subItems: [
      { id: "JobDashboard", text: "Talent Overview", path: "/job-management/dashboard" },
      { id: "ManageJobs", text: "Jobs", path: "/job-management/manage-jobs" },
      { id: "ApplicationDetails", text: "Candidates", path: "/job-management/application-details" },
      { id: "Appraisals", text: "Performance", path: "/appraisals" },
    ],
  },
  {
    id: "PayrollManagement", text: "Payroll", icon: PaymentsOutlinedIcon, path: "/payroll-management/payroll",
    subItems: [
      { id: "Payroll", text: "Run Payroll", path: "/payroll-management/payroll" },
      { id: "Reimbursement", text: "Reimbursements", path: "/reimbursement" },
      { id: "AllowanceDetails", text: "Allowances", path: "/payroll-management/allowance" },
      { id: "DeductionDetails", text: "Deductions", path: "/payroll-management/deduction" },
    ],
  },
  {
    id: "Engage", text: "Engage", icon: CampaignOutlinedIcon, path: "/announcement",
    subItems: [
      { id: "Announcement", text: "Announcements", path: "/announcement" },
      { id: "Notification", text: "Notifications", path: "/notification" },
    ],
  },
  { id: "Insights", text: "Insights", icon: LeaderboardOutlinedIcon, path: "/insights" },
  { id: "Workflows", text: "Workflows", icon: BoltOutlinedIcon, path: "/workflows" },
  { id: "Community", text: "Community", icon: Diversity3OutlinedIcon, path: "/community" },
  { id: "CountryOS", text: "Country OS", icon: PublicOutlinedIcon, path: "/country-os" },
  { id: "ScrizaAI", text: "Scriza AI", icon: AutoAwesomeOutlinedIcon, path: "/scriza-ai" },
  {
    id: "AdminTools", text: "Admin", icon: AdminPanelSettingsOutlinedIcon, path: "/health-monitor",
    subItems: [
      { id: "HealthMonitor", text: "System Health", path: "/health-monitor" },
      { id: "Subscription", text: "Subscription", path: "/subscription" },
      { id: "Profile", text: "Profile", path: "/profile" },
    ],
  },
];

const peopleOSEmployee = [
  { id: "Home", text: "Home", icon: DashboardOutlinedIcon, path: "/dashboard" },
  { id: "MyWork", text: "My Work", icon: AssignmentTurnedInOutlinedIcon, path: "/my-work" },
  { id: "AllApps", text: "All Apps", icon: AppsOutlinedIcon, path: "/apps" },
  {
    id: "People", text: "People", icon: GroupsOutlinedIcon, path: "/personalDetails",
    subItems: [
      { id: "PersonalDetails", text: "My Profile", path: "/personalDetails" },
      { id: "DepartmentDetails", text: "Department", path: "/departments" },
    ],
  },
  {
    id: "Time", text: "Time", icon: EventNoteOutlinedIcon, path: "/attendance",
    subItems: [
      { id: "Attendances", text: "Attendance", path: "/attendance" },
      { id: "LeaveManagement", text: "Leave", path: "/leave-management" },
      { id: "Holiday", text: "Holidays", path: "/holiday" },
    ],
  },
  {
    id: "MyTeam", text: "My Team", icon: AccountTreeOutlinedIcon, path: "/my-team",
    subItems: [
      { id: "MyTeamMembers", text: "Team Members", path: "/my-team" },
      { id: "TeamLeaves", text: "Team Leave", path: "/team-leaves" },
    ],
  },
  {
    id: "Talent", text: "Talent", icon: WorkOutlineOutlinedIcon, path: "/job-openings",
    subItems: [
      { id: "JobOpenings", text: "Job Openings", path: "/job-openings" },
      { id: "MyDocument", text: "My Documents", path: "/documents" },
    ],
  },
  {
    id: "PayrollManagement", text: "Pay & Benefits", icon: PaymentsOutlinedIcon, path: "/payroll-management",
    subItems: [
      { id: "Payroll", text: "My Payroll", path: "/payroll-management" },
      { id: "Reimbursement", text: "Reimbursements", path: "/reimbursement" },
    ],
  },
  { id: "Announcement", text: "Engage", icon: CampaignOutlinedIcon, path: "/announcement" },
  { id: "Community", text: "Community", icon: Diversity3OutlinedIcon, path: "/community" },
  { id: "CountryOS", text: "Country OS", icon: PublicOutlinedIcon, path: "/country-os" },
  { id: "ScrizaAI", text: "Scriza AI", icon: AutoAwesomeOutlinedIcon, path: "/scriza-ai" },
];

export default function Sidebar({ open, toggleSidebar, isMobile }) {
  const { role } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { allowedFeatures } = useSubscription();
  const [logoError, setLogoError] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState({});
  const [isManager, setIsManager] = useState(false);

  // Check if employee has reportees (is a manager)
  useEffect(() => {
    if (role !== "employee") return;
    hierarchyService.getMyReportees()
      .then((res) => {
        setIsManager(res?.count > 0);
      })
      .catch(() => setIsManager(false));
  }, [role]);

  // Feature gating — locked sidebar items for current plan
  // Admin sees locked items with lock icon, employee items are hidden entirely
  // Super admin sees everything, no gating
  const lockedIds = useMemo(() => {
    if (role === "super_admin") return new Set();
    return getLockedSidebarIds(allowedFeatures || []);
  }, [role, allowedFeatures]);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const baseMenuItems =
    role === "super_admin" ? super_admin : role === "admin" ? peopleOSAdmin : peopleOSEmployee;

  // Hide "Team Leaves" for non-manager employees
  const menuItems = useMemo(() => {
    if (role === "employee" && !isManager) {
      return baseMenuItems.filter((item) => item.id !== "MyTeam");
    }
    return baseMenuItems;
  }, [baseMenuItems, role, isManager]);

  // Sidebar logo always comes from the login-time profile API (`/profile/getProfile`).
  // This keeps navbar + sidebar consistent and updates instantly when ProfileContext updates.
  const companyLogo = profile?.companyLogo;

  useEffect(() => {
    setLogoError(false);
  }, [companyLogo]);
  useEffect(() => {
    // हर बार route change होने पर (navigation) hovered popup hide करो
    setHoveredItem(null);
    setAnchorEl(null);
  }, [location.pathname]);
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.subItems) {
        const hasActiveChild = item.subItems.some((sub) =>
          location.pathname.startsWith(sub.path),
        );
        if (hasActiveChild) {
          setOpenSubmenu((prev) => ({
            ...prev,
            [item.text]: true,
          }));
        }
      }
    });
  }, [location.pathname, menuItems]);

  const closeAllSubmenus = () => {
    setOpenSubmenu({});
  };

  const handleToggleSubmenu = (text, item) => {
    const isCurrentlyOpen = openSubmenu[text];
    closeAllSubmenus();
    if (!isCurrentlyOpen) {
      setOpenSubmenu({
        [text]: true,
      });
      // Only navigate if not already on a route under this parent
      if (!location.pathname.startsWith(item.path)) {
        navigate(item.path);
      }
    }
    // If it was open, we close it (no navigation needed, as we're just closing)
  };

  const isParentActive = (item) => {
    if (!item.path) return false;
    if (item.path === "/") {
      return location.pathname === "/";
    }
    if (item.subItems) {
      return item.subItems.some((sub) =>
        location.pathname.startsWith(sub.path),
      );
    }
    return location.pathname.startsWith(item.path);
  };

  const MenuItem = ({ item }) => {
    const hasChildren = !!item.subItems?.length;
    const active = isParentActive(item);
    const isOpen = openSubmenu[item.text];
    const IconComponent = item.icon || null;
    const isLocked = lockedIds.has(item.id);
    // Unique data-tour ID har item ke liye
    const tourId = `sidebar-${item.id.toLowerCase()}`;
    return (
      <Box
        sx={{ position: "relative" }}
        onMouseEnter={(e) => {
          if (!open) {
            setHoveredItem(item.id);
            setAnchorEl(e.currentTarget);
          }
        }}
        onMouseLeave={() => {
          if (!open) {
            setHoveredItem(null);
            setAnchorEl(null);
          }
        }}
      >
        {/* Main Menu Item */}
        <Tooltip title={isLocked ? "Upgrade plan to unlock" : ""} placement="right" arrow>
          <ListItemButton
            data-tour={tourId}
            component={isLocked ? "div" : hasChildren && open ? "div" : item.path === "#" ? "div" : Link}
            to={isLocked ? undefined : hasChildren && open ? undefined : item.path === "#" ? undefined : item.path}
            onClick={() => {
              if (isLocked) {
                navigate("/subscription");
                return;
              }
              if (hasChildren) {
                if (open) {
                  handleToggleSubmenu(item.text, item);
                }
              } else {
                closeAllSubmenus();
              }
            }}
            sx={{
              display: "flex",
              justifyContent: `${open ? "start" : "center"}`,
              borderRadius: 2,
              mb: 0.5,
              minHeight: 48,
              opacity: isLocked ? 0.5 : 1,
              bgcolor: active && !isLocked ? "var(--color-indigo-alpha-70)" : "transparent",
              color: active && !isLocked
                ? "var(--color-surface)"
                : "var(--color-white-alpha-78)",
              "&:hover": {
                bgcolor: isLocked ? "rgba(255,255,255,0.05)" : "var(--color-indigo-alpha-70)",
                color: "var(--color-surface)",
              },
              pl: `${open ? 2 : 1}`,
              pr: `${open ? 2 : 1}`,
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: "fit-content",
                mr: `${open ? "0.7rem" : 0}`,
                color: "inherit",
              }}
            >
              <IconComponent
                sx={{
                  fontSize: 22,
                  color: "inherit",
                }}
              />
            </ListItemIcon>
            {open && (
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  whiteSpace: "nowrap",
                  fontSize: "0.875rem",
                }}
              />
            )}
            {/* {open && hasChildren && (openSubmenu[item.text] ? <ExpandLessIcon /> : <ExpandMoreIcon />)} */}
            {open && isLocked && (
              <LockOutlinedIcon sx={{ ml: "auto", fontSize: 16, color: "var(--color-white-alpha-78)", opacity: 0.6 }} />
            )}
            {open && hasChildren && !isLocked && (
              <Box
                data-tour={`${tourId}-arrow`}
                sx={{ ml: "auto", display: "flex", alignItems: "center", pl: 1 }}
              >
                {openSubmenu[item.text] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </Box>
            )}
          </ListItemButton>
        </Tooltip>
        {/* Submenu Items — hidden for locked features */}
        {open && hasChildren && !isLocked && (
          <Collapse
            in={isOpen}
            timeout={400}
            easing="ease-in-out"
            unmountOnExit
          >
            <Box sx={{ position: "relative", ml: 1.5, pl: 3 }}>
              {/* Vertical connecting line - full height tak chalegi */}
              <Box
                sx={{
                  position: "absolute",
                  left: "12px", // var(--color-amber-500) dot ke center se line niklegi
                  top: 0,
                  bottom: 0,
                  width: "2px",
                  bgcolor: "var(--color-surface)", // var(--color-surface) line (tum var(--color-neutral-200-alt7) ya light var(--color-purple-700) bhi kar sakte ho)
                  opacity: 0.4, // thoda light kar do Figma vibe ke liye
                  // borderLeft: '2px dashed var(--color-surface)', // agar dotted chahiye to ye use karo
                }}
              />
              {item.subItems.map((sub) => {
                const subActive = !sub.isExternal && location.pathname.startsWith(sub.path);
                const subTourId = `sidebar-${item.id.toLowerCase()}-${sub.id.toLowerCase()}`;
                return (
                  <ListItemButton
                    data-tour={subTourId}
                    key={sub.text}
                    component={sub.isExternal ? "div" : Link}
                    to={sub.isExternal ? undefined : sub.path}
                    onClick={sub.isExternal ? () => {
                      const token = localStorage.getItem("token");
                      const leadCrmUrl = import.meta.env.VITE_LEAD_CRM_URL || "http://localhost:5174";
                      window.open(`${leadCrmUrl}/auth/verify?token=${token}`, "_blank");
                    } : undefined}
                    sx={{
                      position: "relative", // important - var(--color-amber-500) dot ke liye
                      py: 1.2,
                      mb: 0.8, // thoda space sub-items ke beech
                      borderRadius: 2,
                      minHeight: 48,
                      bgcolor: subActive
                        ? "var(--color-indigo-alpha-70)"
                        : "transparent",
                      color: subActive
                        ? "var(--color-surface)"
                        : "var(--color-white-alpha-78)",
                      "&:hover": {
                        bgcolor: "var(--color-indigo-alpha-70)",
                        color: "var(--color-surface)",
                      },
                      transition: "all 0.3s ease", // background, color, padding sab smooth
                      "& .MuiListItemIcon-root": {
                        transition: "transform 0.3s ease", // icon ko thoda pop feel ke liye (optional)
                      },
                      "&:hover .MuiListItemIcon-root": {
                        transform: "scale(1.1)", // optional nice hover effect
                      },
                    }}
                  >
                    {/* Orange Circle Dot - Timeline point */}
                    <Box
                      sx={{
                        position: "absolute",
                        left: "-16px", // line ke center pe dot
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        bgcolor: "var(--color-orange-300-alt4)", // var(--color-amber-500) color (Figma wala shade)
                        border: "3px solid var(--color-surface)", // var(--color-surface) border for contrast
                        zIndex: 2, // line ke upar dikhe
                        boxShadow: "0 0 0 3px var(--color-orange-alpha-30)", // glow effect (optional)
                      }}
                    />
                    <ListItemText
                      primary={sub.text}
                      primaryTypographyProps={{
                        fontSize: "0.82rem",
                      }}
                    />
                  </ListItemButton>
                );
              })}
            </Box>
          </Collapse>
        )}
        {/* Collapsed Hover Popup - Isme bhi tour ke liye data-tour daal sakte ho (optional) */}
        {/* Hover Label - Ab 100% hat jayega */}
        {!open && hoveredItem === item.id && anchorEl && (
          <Box
            sx={{
              position: "fixed",
              left: anchorEl.getBoundingClientRect().right + 0,
              top:
                anchorEl.getBoundingClientRect().top +
                (anchorEl.offsetHeight - 36) / 2,
              px: 2,
              pointerEvents: "auto",
            }}
          >
            <Box
              sx={{
                bgcolor: "var(--color-indigo-300)",
                color: "var(--color-surface)",
                py: 1.2,
                px: 2.2,
                borderRadius: 1,
                fontSize: "0.9rem",
                boxShadow: "0 8px 25px var(--color-black-alpha-50)",
                zIndex: 9999,
                whiteSpace: "nowrap",
                border: "1px solid var(--color-white-alpha-15)",
              }}
            >
              <Box sx={{ fontSize: "0.9rem" }}>{item.text}</Box>
              {hasChildren && (
                <>
                  <Divider
                    sx={{ bgcolor: "var(--color-white-alpha-30)", mt: 1 }}
                  />
                  <List disablePadding>
                    {item.subItems.map((sub) => {
                      const isSubActive = !sub.isExternal && location.pathname.startsWith(
                        sub.path,
                      );
                      return (
                        <ListItemButton
                          key={sub.text}
                          component={sub.isExternal ? "div" : Link}
                          to={sub.isExternal ? undefined : sub.path}
                          onClick={sub.isExternal ? () => {
                            const token = localStorage.getItem("token");
                            const leadCrmUrl = import.meta.env.VITE_LEAD_CRM_URL || "http://localhost:5174";
                            window.open(`${leadCrmUrl}/auth/verify?token=${token}`, "_blank");
                          } : undefined}
                          sx={{
                            cursor: "pointer",
                            py: 0.5,
                            pl: 2,
                            pr: 4,
                            color: isSubActive
                              ? "var(--color-surface)"
                              : "var(--color-neutral-50)",
                            bgcolor: isSubActive
                              ? "var(--color-indigo-alpha-51)"
                              : "transparent",
                            "&:hover": {
                              bgcolor: "var(--color-indigo-alpha-51)",
                              color: "var(--color-surface)",
                            },
                          }}
                        >
                          <ListItemText primary={sub.text} />
                        </ListItemButton>
                      );
                    })}
                  </List>
                </>
              )}
            </Box>
          </Box>
        )}
      </Box>
    );
  };

  const drawerContent = (
    <>
      <Box sx={{ p: 0, textAlign: "center" }}>
        <Box
          sx={{
            p: 1.2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            onClick={() => navigate("/")}
            src={
              !logoError && companyLogo
                ? companyLogo
                : open
                  ? "/assets/Scriza.svg"
                  : "/assets/logo.png"
            }
            alt="Company logo"
            onError={() => setLogoError(true)}
            style={{
              cursor: "pointer",
              height: 68,
              width: "auto",
              maxWidth: "60%",
              objectFit: "contain",
              display: "block",
              bgcolor: "#525252",
            }}
          />
        </Box>
        <Divider sx={{ bgcolor: "var(--color-neutral-200-alt6)" }} />
        {isMobile && open && (
          <IconButton
            onClick={toggleSidebar}
            sx={{
              position: "absolute",
              right: 0,
              top: 77,
              bgcolor: "var(--color-surface)",
              color: "var(--color-indigo-300)",
            }}
          >
            <MenuOpenIcon sx={{ fontSize: 15 }} />
          </IconButton>
        )}
      </Box>
      <Divider sx={{ bgcolor: "var(--color-white-alpha-15)" }} />
      <List sx={{ px: 1, py: 1 }}>
        {menuItems
          .filter((item) => {
            // Employees: hide locked items entirely
            if (role === "employee" && lockedIds.has(item.id)) return false;
            return true;
          })
          .map((item) => (
            <MenuItem key={item.text} item={item} />
          ))}
      </List>
    </>
  );

  return isMobile ? (
    <Drawer
      variant="temporary"
      open={open}
      onClose={toggleSidebar}
      ModalProps={{ keepMounted: true }}
      sx={{
        transition: "width 0.3s ease",
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          background: "var(--color-indigo-300)",
          color: "var(--color-surface)",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  ) : (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? drawerWidth : collapsedWidth,
        flexShrink: 0,
        transition: "width 0.3s ease",
        "& .MuiDrawer-paper": {
          width: open ? drawerWidth : collapsedWidth,
          background: "var(--color-indigo-300) ",
          // background: "linear-gradient(-25deg, var(--color-indigo-300) 85%, var(--color-indigo-200-alt3) 100%)",
          color: "var(--color-surface)",
          position: "fixed",
          height: "100vh",
          overflowX: "hidden",
          transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          borderRight: "none",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}

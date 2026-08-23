
// // src/pages/attendance/MyAttendance.jsx
// import React, { useState, useEffect, useCallback, useRef } from "react";
// import { Box, IconButton, Stack, Typography, useMediaQuery, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, CircularProgress } from "@mui/material";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
// import MenuIcon from "@mui/icons-material/Menu";
// import dayjs from "dayjs";
// import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
// import GlobalTable from "../../components/common/GlobalTable";
// import { PrimaryButton } from "../../components/ui/base/buttons";
// import attendanceService from "../../api/services/attendance.service";
// import useGeolocation from "../../hooks/useGeolocation";
// import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
// import ChevronRightIcon from "@mui/icons-material/ChevronRight";
// import AccountCircleIcon from "@mui/icons-material/AccountCircle";
// import LaptopMacIcon from "@mui/icons-material/LaptopMac";
// import { IconBtn } from "../../components/ui/base/CustomButton";
// import { keyframes } from '@mui/system';
// import { toastAPI } from "../../services/toastBridge";
// import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
// import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// import CancelIcon from "@mui/icons-material/Cancel";
// import CloseIcon from "@mui/icons-material/Close";
// import { useProfile } from "../../context/useProfile";
// import useSmartFetch from "../../hooks/useSmartFetch";
// import TableShimmer from "../../components/common/shimmer/TableShimmer";
// import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
// import { captureMirroredDataUrl, fileToBase64Raw } from "../../utils/imageUtils";
// import { formatLocalISODate } from "../../utils/localDate";

// const flowingDash = keyframes`
//   0% {
//     background-position: 0 0;
//   },
//   100% {
//     background-position: 30px 0;
//   }
// `;

// // const statusColors = {
// //   present: { bg: "var(--color-indigo-400-alt3)", color: "var(--color-surface)", label: "Present" },
// //   absent: { bg: "var(--color-red-300)", color: "var(--color-surface)", label: "Absent" },
// //   halfday: { bg: "var(--color-warning)", color: "var(--color-surface)", label: "Half Day" },
// //   weekend: { bg: "var(--color-amber-400-alt3)", color: "var(--color-surface)", label: "Weekend" },
// //   upcoming: { bg: "#bcbcbc", color: "var(--color-surface)", label: "Upcoming" },
// // };


// const statusColors = {
//   present: { bg: "var(--color-indigo-400-alt3)", color: "var(--color-surface)", label: "Present" },
//   absent: { bg: "var(--color-red-300)", color: "var(--color-surface)", label: "Absent" },
//   halfday: { bg: "var(--color-warning)", color: "var(--color-surface)", label: "Half Day" },
//   weekend: { bg: "var(--color-amber-400-alt3)", color: "var(--color-surface)", label: "Weekend" },

//   // ✅ ADD THIS
//   leave: {
//     bg: "var(--color-teal-500)",
//     color: "var(--color-surface)",
//     label: "Leave",
//   },
//   // ✅ ADD THIS
//   "yet to check-in": {
//     bg: "var(--color-orange-400)",
//     color: "var(--color-surface)",
//     label: "Yet to Check-in",
//   },

//   upcoming: { bg: "#bcbcbc", color: "var(--color-surface)", label: "Upcoming" },
// };

// export default function MyAttendance() {
//   const { profile } = useProfile();
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [totalCount, setTotalCount] = useState(0);
//   const [attendanceData, setAttendanceData] = useState([]);
//   const [todayStatus, setTodayStatus] = useState(null);
//   const [elapsedTime, setElapsedTime] = useState("00:00:00");
//   const [actionState, setActionState] = useState("checkin");

//   const [detailsOpen, setDetailsOpen] = useState(false);
//   const [selectedDateDetails, setSelectedDateDetails] = useState(null);
//   const [detailsLoading, setDetailsLoading] = useState(false);

//   const { getLocation, loading: locLoading } = useGeolocation();
//   const isMobile = useMediaQuery("(max-width:800px)");
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [searchKeyValue, setSearchKeyValue] = useState("");
//   const [cameraOpen, setCameraOpen] = useState(false);
//   const [verifyOpen, setVerifyOpen] = useState(false);
//   const [capturedImageUrl, setCapturedImageUrl] = useState("");
//   const [capturedFile, setCapturedFile] = useState(null);
//   const [cameraError, setCameraError] = useState("");
//   const [savingCheckIn, setSavingCheckIn] = useState(false);
//   const [verificationResult, setVerificationResult] = useState("idle");
//   const [faceAction, setFaceAction] = useState("checkin");
//   const captureVideoRef = useRef(null);
//   const captureCanvasRef = useRef(null);
//   const captureStreamRef = useRef(null);

//   const [currentWeekStart, setCurrentWeekStart] = useState(() => {
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     const dayOfWeek = today.getDay();
//     const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
//     const monday = new Date(today);
//     monday.setDate(today.getDate() - daysToSubtract);
//     return monday;
//   });

//   const formatDate = (date) => formatLocalISODate(date);
//   const todayKey = formatDate(new Date());
//   const isFutureAttendanceDate = useCallback(
//     (date) => dayjs(date).isAfter(dayjs(), "day"),
//     [],
//   );

//   const weekStartStr = formatDate(currentWeekStart);
//   const weekEndDate = new Date(currentWeekStart);
//   weekEndDate.setDate(currentWeekStart.getDate() + 6);
//   const weekEndStr = formatDate(weekEndDate);

//   // ─── Time helpers ────────────────────────────────────────────────────────
//   const timeToSeconds = (timeStr = "00:00:00") => {
//     if (!timeStr || timeStr === "00:00:00") return 0;
//     const [h = 0, m = 0, s = 0] = timeStr.split(":").map(Number);
//     return h * 3600 + m * 60 + s;
//   };

//   const secondsToTime = (totalSeconds) => {
//     const hrs = Math.floor(totalSeconds / 3600);
//     const mins = Math.floor((totalSeconds % 3600) / 60);
//     const secs = totalSeconds % 60;
//     return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
//   };
//   // ────────────────────────────────────────────────────────────────────────

//   const fetchAttendance = useCallback(async () => {
//     const params = {
//       fromDate: weekStartStr,
//       toDate: weekEndStr,
//       search: searchKeyValue?.trim() || undefined,
//     };
//     const res = await attendanceService.getUserAttendance(params);
//     if (!res?.success) return [];
//     return res.attendance || [];
//   }, [searchKeyValue, weekEndStr, weekStartStr]);

//   const {
//     data: cachedAttendance,
//     loading: attendanceLoading,
//     refreshing: attendanceRefreshing,
//     refetch: refetchAttendance,
//   } = useSmartFetch({
//     pageKey: `user-attendance:${weekStartStr}:${weekEndStr}:${searchKeyValue}`,
//     fetcher: fetchAttendance,
//     idKey: "date",
//     showBackgroundError: true,
//   });

//   useEffect(() => {
//     const normalizedAttendance = Array.isArray(cachedAttendance)
//       ? cachedAttendance
//       : [];
//     setAttendanceData(normalizedAttendance);
//     setTotalCount(normalizedAttendance.length);
//     const today = formatDate(new Date());
//     const todayRecord = normalizedAttendance.find((item) => item.date === today);
//     setTodayStatus(todayRecord || null);
//   }, [cachedAttendance]);

//   const updateActionState = useCallback((record) => {
//     if (!record) {
//       setActionState("checkin");
//       return;
//     }

//     // Trust isCheckedIn field (even if it's buggy)
//     if (record.isCheckedIn === true) {
//       // has checked in → check if checked out
//       if (record.checkOut && record.checkOut !== "00:00:00") {
//         setActionState("checkin"); // already checked out → allow new check-in
//       } else {
//         setActionState("checkout");
//       }
//     } else {
//       setActionState("checkin");
//     }
//   }, []);

//   useEffect(() => {
//     updateActionState(todayStatus);
//   }, [todayStatus, updateActionState]);

//   // Live timer: base = backend totalHours + local elapsed seconds
//   useEffect(() => {
//     if (actionState !== "checkout" || !todayStatus?.checkIn) {
//       setElapsedTime("00:00:00");
//       return;
//     }

//     const baseSeconds = timeToSeconds(todayStatus.totalHours);
//     const startMs = Date.now();

//     const updateTimer = () => {
//       const elapsedMs = Date.now() - startMs;
//       const elapsedSec = Math.floor(elapsedMs / 1000);
//       setElapsedTime(secondsToTime(baseSeconds + elapsedSec));
//     };

//     updateTimer(); // run immediately
//     const interval = setInterval(updateTimer, 1000);
//     return () => clearInterval(interval);
//   }, [actionState, todayStatus]);

//   const finalizeSuccessfulCheckOut = async () => {
//     setActionState("checkin");
//     setElapsedTime("00:00:00");

//     setTodayStatus((prev) => ({
//       ...prev,
//       checkOut: new Date().toTimeString().slice(0, 8),
//     }));

//     await refetchAttendance();
//   };

//   const handleViewDetails = async (date) => {
//     setDetailsLoading(true);
//     setDetailsOpen(true);
//     try {
//       const res = await attendanceService.getAttendanceDetailsByDate(date);
//       if (res?.success) {
//         setSelectedDateDetails(res.data);
//       } else {
//         setSelectedDateDetails(null);
//       }
//     } catch (err) {
//       toastAPI.error(err.response.data.message);
//       setSelectedDateDetails(null);
//     } finally {
//       setDetailsLoading(false);
//     }
//   };

//   const openMap = (lat, lng) => {
//     if (!lat || !lng) return;
//     const url = `https://www.google.com/maps?q=${lat},${lng}`;
//     window.open(url, "_blank");
//   };

//   const columns = [
//     {
//       id: "date",
//       label: "Date",
//       minWidth: 140,
//       renderCell: (row) => {
//         const todayFormatted = formatDateReadable(new Date());
//         const rowFormatted = formatDateReadable(row.date);

//         return rowFormatted === todayFormatted ? "Today" : rowFormatted;
//       },
//     },
//     {
//       id: "status",
//       label: "Status",
//       minWidth: 140,
//       renderCell: (row) => {
//         const key = isFutureAttendanceDate(row.date)
//           ? "upcoming"
//           : row.status?.toLowerCase() || "";
//         const config = statusColors[key] || {
//           bg: "var(--color-text-tertiary)",
//           color: "var(--color-surface)",
//           label: row.status || "Unknown",
//         };
//         return (
//           <Chip
//             label={config.label}
//             size="small"
//             sx={{ bgcolor: config.bg, color: config.color, fontWeight: 500 }}
//           />
//         );
//       },
//     },
//     {
//       id: "checkIn",
//       label: "Check-in",
//       minWidth: 120,
//       render: (row) => row.checkIn || "00:00:00",
//     },
//     {
//       id: "checkOut",
//       label: "Check-out",
//       minWidth: 140,
//       renderCell: (row) =>
//         row.checkOut && row.checkOut !== "00:00:00" ? row.checkOut : "00:00:00",
//     },
//     {
//       id: "late",
//       label: "Late",
//       minWidth: 140,
//       renderCell: (row) =>
//         row.late && row.late !== "00:00:00" ? row.late : "00:00:00",
//     },
//     {
//       id: "totalHours",
//       label: "Total Hours",
//       minWidth: 130,
//       render: (row) => row.totalHours || "00:00:00",
//     },
//     {
//       id: "details",
//       label: "Details",
//       minWidth: 100,
//       align: "center",
//       renderCell: (row) => {
//         const isFuture = isFutureAttendanceDate(row.date);
//         // const disabled = row.status === "absent" || isFuture;
//         const status = row.status?.toLowerCase().trim();

//         const disabled =
//           isFuture ||
//           status === "absent" ||
//           status === "weekend" ||
//           status === "holiday";
//         return (
//           <Button
//             size="small"
//             variant="contained"
//             disabled={disabled}
//             onClick={() => {
//               if (disabled) return;
//               handleViewDetails(row.date);
//             }}
//             sx={{
//               textTransform: "none",
//               fontSize: "13px",
//               backgroundColor: disabled ? "#bcbcbc" : "var(--color-cyan-500-alt2)",
//               cursor: disabled ? "not-allowed" : "pointer",
//               opacity: disabled ? 0.7 : 1,
//               "&.Mui-disabled": {
//                 backgroundColor: "#bcbcbc",
//                 color: "var(--color-surface)",
//               },
//             }}
//           >
//             View
//           </Button>
//         );
//       },
//     },
//   ];

//   const goToPrevWeek = () => {
//     const newStart = new Date(currentWeekStart);
//     newStart.setDate(newStart.getDate() - 7);
//     setCurrentWeekStart(newStart);
//   };

//   const goToNextWeek = () => {
//     const newStart = new Date(currentWeekStart);
//     newStart.setDate(newStart.getDate() + 7);
//     setCurrentWeekStart(newStart);
//   };

//   const hasCheckedInToday = todayStatus?.isCheckedIn === true;

//   const startCamera = useCallback(async () => {
//     setCameraError("");
//     if (!navigator.mediaDevices?.getUserMedia) {
//       setCameraError("Camera is not supported in this browser.");
//       return;
//     }

//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: "user" },
//         audio: false,
//       });
//       captureStreamRef.current = stream;
//       if (captureVideoRef.current) {
//         captureVideoRef.current.srcObject = stream;
//       }
//     } catch {
//       setCameraError("Unable to access camera. Please allow camera access.");
//     }
//   }, []);

//   const stopCamera = useCallback(() => {
//     if (captureStreamRef.current) {
//       captureStreamRef.current.getTracks().forEach((track) => track.stop());
//       captureStreamRef.current = null;
//     }
//     if (captureVideoRef.current) {
//       captureVideoRef.current.srcObject = null;
//     }
//   }, []);

//   useEffect(() => {
//     if (!cameraOpen) {
//       stopCamera();
//       return;
//     }
//     startCamera();
//     return () => stopCamera();
//   }, [cameraOpen, startCamera, stopCamera]);

//   const dataUrlToFile = (dataUrl, filename) => {
//     const [header, base64] = dataUrl.split(",");
//     const mimeMatch = header.match(/:(.*?);/);
//     const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
//     const binary = atob(base64);
//     const bytes = new Uint8Array(binary.length);
//     for (let i = 0; i < binary.length; i += 1) {
//       bytes[i] = binary.charCodeAt(i);
//     }
//     return new File([bytes], filename, { type: mimeType });
//   };

//   const handleOpenCamera = (nextAction = "checkin") => {
//     setCameraError("");
//     setCapturedImageUrl("");
//     setCapturedFile(null);
//     setVerificationResult("idle");
//     setFaceAction(nextAction);
//     setCameraOpen(true);
//   };

//   const handleCapture = async () => {
//     const video = captureVideoRef.current;
//     const canvas = captureCanvasRef.current;
//     if (!video || !canvas) return;
//     if (video.readyState < 2) {
//       toastAPI.error("Camera is still loading. Please try again.");
//       return;
//     }

//     const dataUrl = captureMirroredDataUrl(video, canvas, "image/jpeg", 0.9);
//     if (!dataUrl) {
//       toastAPI.error("Failed to capture image. Please try again.");
//       return;
//     }
//     const file = dataUrlToFile(
//       dataUrl,
//       `${faceAction}-${Date.now()}.jpg`,
//     );

//     // Directly submit check-in/check-out after capture
//     setSavingCheckIn(true);
//     try {
//       const isCheckIn = faceAction !== "checkout";
//       const locationResult = await getLocation();
//       let base64Image = await fileToBase64Raw(file);

//       if (!base64Image) {
//         base64Image = await fileToBase64Raw(file);
//       }

//       if (!base64Image) {
//         toastAPI.error("Image conversion failed. Please retake.");
//         return;
//       }

//       const payload = {
//         latitude: Number(locationResult.latitude),
//         longitude: Number(locationResult.longitude),
//         locationStatus: locationResult.locationStatus || "success",
//         locationError: locationResult.locationError || "",
//         image: base64Image,
//       };

//       const res = isCheckIn
//         ? await attendanceService.userCheckInWithImage(payload)
//         : await attendanceService.userCheckOutWithImage(payload);

//       if (res?.success) {
//         setCameraOpen(false);
//         if (isCheckIn) {
//           await finalizeSuccessfulCheckIn();
//         } else {
//           await finalizeSuccessfulCheckOut();
//         }
//       }
//     } catch (err) {
//       toastAPI.error(
//         err?.response?.data?.message || "Something went wrong!",
//       );
//     } finally {
//       setSavingCheckIn(false);
//     }
//   };

//   const finalizeSuccessfulCheckIn = async () => {
//     const now = new Date();
//     const timeStr = now.toTimeString().slice(0, 8);

//     setActionState("checkout");
//     setElapsedTime("00:00:00");
//     setTodayStatus((prev) => ({
//       ...prev,
//       date: formatDate(now),
//       checkIn: timeStr,
//       checkOut: "00:00:00",
//       totalHours: "00:00:00",
//       status: "present",
//     }));

//     await refetchAttendance();
//   };

//   const safeAttendanceData = Array.isArray(attendanceData)
//     ? attendanceData
//     : [];

//   const todayStatusKey = todayStatus?.status?.toLowerCase().trim();

//   const isNonWorkingDay =
//     todayStatusKey === "weekend" ||
//     todayStatusKey === "holiday";

//   return (
//     <Box>
//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           mb: 3,
//         }}
//       >
//         <Box>
//           {/* <GlobalBreadcrumb /> */}
//           <Typography variant="h6" fontWeight={600}>
//             My Attendance Details
//           </Typography>
//         </Box>

//         {!isMobile && (
//           <Stack direction="row" spacing={2}>
//             <PrimaryButton
//               startIcon={<AccessTimeIcon />}
//               onClick={() => handleOpenCamera("checkin")}
//               // disabled={locLoading || todayStatus?.isCheckedIn === true}
//               disabled={
//                 locLoading ||
//                 todayStatus?.isCheckedIn === true ||
//                 isNonWorkingDay
//               }
//             >
//               Check-In
//             </PrimaryButton>

//             <PrimaryButton
//               color="error"
//               startIcon={<AccessTimeIcon />}
//               onClick={() => handleOpenCamera("checkout")}
//               disabled={locLoading || todayStatus?.isCheckedIn !== true}
//               sx={{ minWidth: 160 }}
//             >
//               Check-Out {elapsedTime !== "00:00:00" ? `• ${elapsedTime}` : ""}
//             </PrimaryButton>
//           </Stack>
//         )}

//         {isMobile && (
//           <IconButton onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
//             <MenuIcon />
//           </IconButton>
//         )}
//       </Box>

//       {isMobile && mobileMenuOpen && (
//         <Box sx={{ mb: 2 }}>
//           <PrimaryButton
//             fullWidth
//             startIcon={<AccessTimeIcon />}
//             onClick={() => handleOpenCamera("checkin")}
//             disabled={locLoading || hasCheckedInToday}
//           >
//             Check-In
//           </PrimaryButton>

//           <PrimaryButton
//             fullWidth
//             color="error"
//             startIcon={<AccessTimeIcon />}
//             onClick={() => handleOpenCamera("checkout")}
//             disabled={locLoading || !hasCheckedInToday}
//             sx={{ mt: 1 }}
//           >
//             Check-Out {elapsedTime !== "00:00:00" ? `• ${elapsedTime}` : ""}
//           </PrimaryButton>
//         </Box>
//       )}

//       <Box
//         sx={{
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           gap: 2,
//           mb: 3,
//           flexWrap: "wrap",
//         }}
//       >
//         <IconButton onClick={goToPrevWeek} color="primary" size="small">
//           <ChevronLeftIcon />
//         </IconButton>
//         <Typography variant="subtitle1" fontWeight={600}>
//           {weekStartStr} → {weekEndStr}
//         </Typography>
//         {attendanceRefreshing && (
//           <Typography variant="caption" color="text.secondary">
//             Refreshing...
//           </Typography>
//         )}
//         <IconButton onClick={goToNextWeek} color="primary" size="small">
//           <ChevronRightIcon />
//         </IconButton>
//       </Box>

//       {attendanceLoading && safeAttendanceData.length === 0 ? (
//         <TableShimmer rows={6} columns={6} />
//       ) : safeAttendanceData.length === 0 && !searchKeyValue?.trim() ? (
//         <Box
//           sx={{
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//             justifyContent: "center",
//             minHeight: "400px",
//             gap: 3,
//             py: 8,
//             textAlign: "center",
//           }}
//         >
//           <img
//             src="/assets/images/NoData.svg"
//             alt="No attendance marked for today"
//             style={{ maxWidth: "320px", height: "auto" }}
//           />
//           <Typography variant="h6" color="text.primary" fontWeight={600}>
//             No attendance marked for today
//           </Typography>
//           <Typography variant="body2" color="text.secondary">
//             Attendance will appear once marked.
//           </Typography>
//         </Box>
//       ) : (
//         <GlobalTable
//           columns={columns}
//           data={safeAttendanceData}
//           getRowSx={(row, rowIndex = 0) => {
//             const isToday = row?.date === todayKey;
//             if (!isToday) return null;
//             const baseBg =
//               rowIndex % 2 === 0
//                 ? "var(--color-surface)"
//                 : "var(--color-surface-subtle)";
//             return {
//               backgroundColor: baseBg,
//               boxShadow: "0 0 0 1px var(--color-indigo-100-alt6) inset",
//               animation: "todayBlink 2.6s ease-in-out infinite",
//               "@keyframes todayBlink": {
//                 "0%": {
//                   backgroundColor: baseBg,
//                   boxShadow:
//                     "0 0 0 1px var(--color-indigo-100-alt6) inset, 0 0 0 0 rgba(99,102,241,0)",
//                 },
//                 "22%": {
//                   backgroundColor: "var(--color-indigo-50-alt6)",
//                   boxShadow:
//                     "0 0 0 1px var(--color-indigo-200-alt6) inset, 0 0 18px 2px rgba(99,102,241,0.22)",
//                 },
//                 "60%": {
//                   backgroundColor: baseBg,
//                   boxShadow:
//                     "0 0 0 1px var(--color-indigo-100-alt6) inset, 0 0 0 0 rgba(99,102,241,0)",
//                 },
//                 "100%": {
//                   backgroundColor: baseBg,
//                   boxShadow:
//                     "0 0 0 1px var(--color-indigo-100-alt6) inset, 0 0 0 0 rgba(99,102,241,0)",
//                 },
//               },
//               "&:hover": {
//                 backgroundColor: baseBg,
//                 animation: "todayBlink 0.6s ease-in-out infinite",
//               },
//             };
//           }}
//           pagination
//           totalCount={totalCount}
//           page={page}
//           rowsPerPage={rowsPerPage}
//           onPageChange={setPage}
//           onRowsPerPageChange={setRowsPerPage}
//           onSearch={(value) => {
//             setSearchKeyValue(value);
//             setPage(0);
//           }}
//           searchValue={searchKeyValue}
//           searchDebounceMs={700}
//           showSearch={false}
//         />
//       )}

//       <Dialog
//         open={detailsOpen}
//         onClose={() => setDetailsOpen(false)}
//         maxWidth="lg"
//         fullWidth
//         sx={{
//           "& .MuiDialog-paper": {
//             borderRadius: 2,
//             boxShadow: "0 8px 32px var(--color-black-alpha-15)",
//           },
//         }}
//       >
//         <DialogTitle sx={{ borderBottom: "1px solid var(--color-surface-soft)" }}>
//           <Stack
//             direction="row"
//             justifyContent="space-between"
//             alignItems="center"
//           >
//             <Box display="flex" alignItems="center" py={1.5}>
//               <Typography variant="h6" fontWeight={600}>
//                 {selectedDateDetails?.date
//                   ? formatDateDMY(selectedDateDetails.date)
//                   : "Attendance Details"}
//               </Typography>
//               <Typography variant="body1" color="text.secondary" mx={2}>
//                 ⚪️
//               </Typography>
//               <Typography variant="body1" color="text.secondary">
//                 General [{selectedDateDetails?.companyWorkingHours.startTime} - {selectedDateDetails?.companyWorkingHours.endTime}]
//               </Typography>
//             </Box>
//             <IconBtn onClick={() => setDetailsOpen(false)}>❌</IconBtn>
//           </Stack>
//         </DialogTitle>

//         <DialogContent sx={{ p: 3, mt: 3, position: "relative" }}>
//           {detailsLoading ? (
//             <Box textAlign="center" py={6}>
//               <Typography>Loading attendance timeline...</Typography>
//             </Box>
//           ) : selectedDateDetails?.sessions?.length > 0 ? (
//             <Stack spacing={4}>
//               {selectedDateDetails.sessions.map((session, index) => {
//                 const checkInTime =
//                   session.checkIn && session.checkIn !== "00:00:00"
//                     ? session.checkIn
//                     : null;
//                 const checkOutTime =
//                   session.checkOut && session.checkOut !== "00:00:00"
//                     ? session.checkOut
//                     : null;

//                 return (
//                   <React.Fragment key={index}>
//                     <Grid
//                       container
//                       display="flex"
//                       alignItems="flex-start"
//                       justifyContent="space-evenly"
//                       gap={2}
//                       sx={{ flexDirection: { xs: "column", sm: "row" } }}
//                     >
//                       {checkInTime && (
//                         <Grid size={{ xs: 2, md: 3 }}>
//                           <Stack
//                             direction="row"
//                             spacing={2}
//                             alignItems="flex-start"
//                           >
//                             <Box sx={{ color: "var(--color-blue-200)", fontSize: 15, pt: 1 }}>
//                               <AccountCircleIcon fontSize="small" />
//                             </Box>
//                             <Box flex={1}>
//                               <Stack
//                                 direction="row"
//                                 justifyContent="space-between"
//                                 alignItems="center"
//                               >
//                                 <Typography
//                                   variant="subtitle1"
//                                   fontWeight={600}
//                                   color="var(--color-black)"
//                                 >
//                                   {checkInTime}
//                                 </Typography>
//                                 <Box
//                                   sx={{ color: "var(--color-neutral-300-alt3)", fontSize: 15, pt: 1 }}
//                                 >
//                                   <LaptopMacIcon fontSize="small" />
//                                 </Box>
//                               </Stack>
//                               <Typography
//                                 variant="body2"
//                                 color="text.secondary"
//                                 mt={0.5}
//                               >
//                                 <span style={{ color: "var(--color-green-500-alt4)" }}>📍</span>{" "}
//                                 <>
//                                   {session.checkInLocation || "N/A"}

//                                   {session.checkInLatitude && session.checkInLongitude && (
//                                     <Typography
//                                       variant="caption"
//                                       sx={{
//                                         color: "primary.main",
//                                         cursor: "pointer",
//                                         display: "block",
//                                         mt: 0.5,
//                                         textDecoration: "underline",
//                                       }}
//                                       onClick={() =>
//                                         openMap(session.checkInLatitude, session.checkInLongitude)
//                                       }
//                                     >
//                                       View Location
//                                     </Typography>
//                                   )}
//                                 </>
//                               </Typography>
//                             </Box>
//                           </Stack>
//                         </Grid>
//                       )}

//                       {/* Dashed line with animation when check-in done but check-out pending */}
//                       {checkInTime && (
//                         <Grid
//                           size={{ xs: 3, md: 5 }}
//                           sx={{
//                             alignSelf: "center",
//                             flexGrow: 4,
//                             height: 10,
//                             my: 2,
//                             // Base style
//                             borderTop: "2px dashed var(--color-green-200)", // var(--color-green-700) shade for in-progress
//                             ...(checkInTime &&
//                               !checkOutTime && {
//                               // Animation only jab check-in hai aur check-out nahi
//                               backgroundImage:
//                                 "linear-gradient(to right, var(--color-green-200) 50%, transparent 50%)",
//                               backgroundSize: "20px 2px", // dashed pattern size
//                               backgroundRepeat: "repeat-x",
//                               animation: `${flowingDash} 1.5s linear infinite`,
//                               borderTop: "none", // border hata ke background se dashed banaya
//                             }),
//                             ...(checkInTime &&
//                               checkOutTime && {
//                               // Completed session → solid ya normal var(--color-green-700) dashed
//                               borderTop: "3px solid var(--color-green-200)",
//                             }),
//                             ...(!checkInTime && {
//                               // No check-in yet → var(--color-neutral-400-alt2)
//                               borderTop: "2px dashed var(--color-surface-soft)",
//                             }),
//                           }}
//                         />
//                       )}

//                       {checkOutTime ? (
//                         <Grid size={{ xs: 2, md: 3 }}>
//                           <Stack
//                             direction="row"
//                             spacing={2}
//                             alignItems="flex-start"
//                           >
//                             <Box sx={{ color: "var(--color-blue-200)", fontSize: 15, pt: 1 }}>
//                               <AccountCircleIcon fontSize="small" />
//                             </Box>
//                             <Box flex={1}>
//                               <Stack
//                                 direction="row"
//                                 justifyContent="space-between"
//                                 alignItems="center"
//                               >
//                                 <Typography
//                                   variant="subtitle1"
//                                   fontWeight={600}
//                                   color="var(--color-black)"
//                                 >
//                                   {checkOutTime}
//                                 </Typography>
//                                 <Box
//                                   sx={{ color: "var(--color-neutral-300-alt3)", fontSize: 15, pt: 1 }}
//                                 >
//                                   <LaptopMacIcon fontSize="small" />
//                                 </Box>
//                               </Stack>
//                               <Typography
//                                 variant="body2"
//                                 color="text.secondary"
//                                 mt={0.5}
//                               >
//                                 <span style={{ color: "var(--color-green-500-alt4)" }}>📍</span>{" "}
//                                 <>
//                                   {session.checkOutLocation || "N/A"}

//                                   {session.checkOutLatitude && session.checkOutLongitude && (
//                                     <Typography
//                                       variant="caption"
//                                       sx={{
//                                         color: "primary.main",
//                                         cursor: "pointer",
//                                         display: "block",
//                                         mt: 0.5,
//                                         textDecoration: "underline",
//                                       }}
//                                       onClick={() =>
//                                         openMap(session.checkOutLatitude, session.checkOutLongitude)
//                                       }
//                                     >
//                                       View Location
//                                     </Typography>
//                                   )}
//                                 </>
//                               </Typography>
//                             </Box>
//                           </Stack>
//                         </Grid>
//                       ) : checkInTime ? (
//                         <Grid
//                           size={{ xs: 2, md: 3 }}
//                           display="flex"
//                           alignItems="center"
//                           py={2}
//                         >
//                           <Typography variant="body2" color="var(--color-red-500-alt3)">
//                             (Not Checked Out Yet)
//                           </Typography>
//                         </Grid>
//                       ) : null}
//                     </Grid>

//                     {checkInTime && checkOutTime && (
//                       <Box
//                         sx={{
//                           borderTop: "1px dotted var(--color-neutral-300)",
//                           my: 2,
//                           display: { xs: "block", sm: "none" },
//                         }}
//                       />
//                     )}
//                   </React.Fragment>
//                 );
//               })}
//             </Stack>
//           ) : (
//             <Box textAlign="center" py={6}>
//               <Typography color="text.secondary">
//                 No attendance records for this date.
//               </Typography>
//             </Box>
//           )}
//         </DialogContent>

//         <Box
//           sx={{
//             bgcolor: "var(--color-blue-50-alt7)",
//             borderTop: "1px solid var(--color-blue-50)",
//             p: 2,
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//             flexWrap: "wrap",
//             gap: 2,
//           }}
//         >
//           <Stack direction="row" spacing={4} alignItems="center">
//             <Box>
//               <Typography variant="caption" color="text.secondary">
//                 First Check-In
//               </Typography>
//               <Typography variant="subtitle1" fontWeight={600}>
//                 {selectedDateDetails?.firstCheckIn || "--:--"}
//               </Typography>
//             </Box>
//             <Box>
//               <Typography variant="caption" color="text.secondary">
//                 Last Check-Out
//               </Typography>
//               <Typography variant="subtitle1" fontWeight={600}>
//                 {selectedDateDetails?.lastCheckOut || "--:--"}
//               </Typography>
//             </Box>
//           </Stack>
//           <Stack direction="row" spacing={4} alignItems="center">
//             <Box>
//               <Typography variant="caption" color="text.secondary">
//                 Total Hours
//               </Typography>
//               <Typography
//                 variant="subtitle1"
//                 fontWeight={600}
//                 color="success.main"
//               >
//                 {selectedDateDetails?.workHours || "00:00:00"}
//               </Typography>
//             </Box>
//           </Stack>
//         </Box>
//       </Dialog>

//       {/* Camera Capture Dialog */}
//       <Dialog
//         open={cameraOpen}
//         onClose={() => {
//           if (savingCheckIn) return;
//           setCameraOpen(false);
//         }}
//         maxWidth="sm"
//         fullWidth
//         sx={{
//           "& .MuiDialog-paper": {
//             borderRadius: 2,
//             boxShadow: "0 8px 32px var(--color-black-alpha-15)",
//           },
//         }}
//       >
//         <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//           <Typography variant="h6" fontWeight={600}>
//             Capture Image
//           </Typography>
//           <IconButton onClick={() => setCameraOpen(false)} disabled={savingCheckIn}>
//             <CloseIcon />
//           </IconButton>
//         </DialogTitle>
//         <DialogContent sx={{ pt: 2 }}>
//           {cameraError ? (
//             <Box
//               sx={{
//                 border: "1px dashed var(--color-red-200)",
//                 borderRadius: 2,
//                 p: 3,
//                 textAlign: "center",
//                 color: "var(--color-red-600-alt3)",
//                 backgroundColor: "var(--color-red-50-alt6)",
//               }}
//             >
//               <Typography fontWeight={600}>Camera Unavailable</Typography>
//               <Typography variant="body2" sx={{ mt: 1 }}>
//                 {cameraError}
//               </Typography>
//             </Box>
//           ) : (
//             <Box
//               sx={{
//                 position: "relative",
//                 width: "100%",
//                 borderRadius: 2,
//                 overflow: "hidden",
//                 border: "1px solid var(--color-blue-alpha-75)",
//                 backgroundColor: "var(--color-neutral-50-alt5)",
//               }}
//             >
//               <video
//                 ref={captureVideoRef}
//                 autoPlay
//                 playsInline
//                 muted
//                 style={{
//                   width: "100%",
//                   height: "auto",
//                   display: "block",
//                   transform: "scaleX(-1)",
//                 }}
//               />
//               <canvas ref={captureCanvasRef} style={{ display: "none" }} />
//             </Box>
//           )}
//         </DialogContent>
//         <DialogActions sx={{ px: 3, pb: 3 }}>
//           <Button
//             variant="outlined"
//             onClick={() => setCameraOpen(false)}
//             disabled={savingCheckIn}
//             sx={{ textTransform: "none" }}
//           >
//             Cancel
//           </Button>
//           <Button
//             variant="contained"
//             startIcon={savingCheckIn ? <CircularProgress size={18} color="inherit" /> : <PhotoCameraIcon />}
//             onClick={handleCapture}
//             disabled={!!cameraError || savingCheckIn}
//             sx={{ textTransform: "none" }}
//           >
//             {savingCheckIn ? "Verifying..." : "Capture"}
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Face Match Dialog */}
//       <Dialog
//         open={verifyOpen}
//         onClose={() => {
//           if (savingCheckIn) return;
//           setVerifyOpen(false);
//         }}
//         maxWidth="md"
//         fullWidth
//         sx={{
//           "& .MuiDialog-paper": {
//             borderRadius: 2,
//             boxShadow: "0 8px 32px var(--color-black-alpha-15)",
//           },
//         }}
//       >
//         <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//           <Typography variant="h6" fontWeight={600}>
//             Face Verification • {faceAction === "checkout" ? "Check-Out" : "Check-In"}
//           </Typography>
//           <IconButton onClick={() => setVerifyOpen(false)} disabled={savingCheckIn}>
//             <CloseIcon />
//           </IconButton>
//         </DialogTitle>
//         <DialogContent sx={{ pt: 2 }}>
//           <Grid container spacing={3} alignItems="center">
//             <Grid size={{ xs: 12, md: 5 }}>
//               <Box
//                 sx={{
//                   borderRadius: 2,
//                   border: "1px solid var(--color-blue-alpha-75)",
//                   backgroundColor: "var(--color-surface)",
//                   p: 2,
//                   textAlign: "center",
//                 }}
//               >
//                 <Typography variant="subtitle2" color="text.secondary" mb={1}>
//                   Profile Image
//                 </Typography>
//                 <Box
//                   component="img"
//                   src={profile?.image || "/assets/images/dummy-user.png"}
//                   alt="Profile"
//                   sx={{
//                     width: "100%",
//                     maxHeight: 240,
//                     objectFit: "cover",
//                     borderRadius: 2,
//                   }}
//                 />
//               </Box>
//             </Grid>
//             <Grid size={{ xs: 12, md: 2 }}>
//               <Box sx={{ textAlign: "center" }}>
//                 {verificationResult === "success" && (
//                   <CheckCircleIcon sx={{ fontSize: 44, color: "var(--color-green-600)" }} />
//                 )}
//                 {verificationResult === "error" && (
//                   <CancelIcon sx={{ fontSize: 44, color: "var(--color-red-600)" }} />
//                 )}
//                 {verificationResult === "idle" && (
//                   <Typography variant="body2" color="text.secondary">
//                     Awaiting
//                   </Typography>
//                 )}
//               </Box>
//             </Grid>
//             <Grid size={{ xs: 12, md: 5 }}>
//               <Box
//                 sx={{
//                   borderRadius: 2,
//                   border: "1px solid var(--color-blue-alpha-75)",
//                   backgroundColor: "var(--color-surface)",
//                   p: 2,
//                   textAlign: "center",
//                 }}
//               >
//                 <Typography variant="subtitle2" color="text.secondary" mb={1}>
//                   Captured Image
//                 </Typography>
//                 {capturedImageUrl ? (
//                   <Box
//                     component="img"
//                     src={capturedImageUrl}
//                     alt="Captured"
//                     sx={{
//                       width: "100%",
//                       maxHeight: 240,
//                       objectFit: "cover",
//                       borderRadius: 2,
//                     }}
//                   />
//                 ) : (
//                   <Box
//                     sx={{
//                       height: 200,
//                       display: "flex",
//                       alignItems: "center",
//                       justifyContent: "center",
//                       color: "var(--color-text-tertiary)",
//                     }}
//                   >
//                     No image captured
//                   </Box>
//                 )}
//               </Box>
//             </Grid>
//           </Grid>
//         </DialogContent>
//         <DialogActions sx={{ px: 3, pb: 3 }}>
//           <Button
//             variant="outlined"
//             startIcon={<PhotoCameraIcon />}
//             onClick={() => {
//               if (savingCheckIn) return;
//               setVerifyOpen(false);
//               handleOpenCamera(faceAction);
//             }}
//             disabled={savingCheckIn}
//             sx={{ textTransform: "none" }}
//           >
//             Camera
//           </Button>
//           <Button
//             variant="contained"
//             onClick={async () => {
//               if (!capturedFile) {
//                 toastAPI.error("Please capture an image first.");
//                 return;
//               }
//               setSavingCheckIn(true);
//               setVerificationResult("idle");
//               try {
//                 const isCheckIn = faceAction !== "checkout";
//                 const locationResult = await getLocation();
//                 let base64Image = await fileToBase64Raw(capturedFile);

//                 if (!base64Image) {
//                   base64Image = await fileToBase64Raw(capturedFile);
//                 }

//                 if (!base64Image) {
//                   toastAPI.error("Image conversion failed. Please retake.");
//                   setVerificationResult("error");
//                   return;
//                 }

//                 const payload = {
//                   latitude: Number(locationResult.latitude),
//                   longitude: Number(locationResult.longitude),
//                   locationStatus: locationResult.locationStatus || "success",
//                   locationError: locationResult.locationError || "",
//                   image: base64Image,
//                 };

//                 // Mandatory debug logs
//                 // console.log("LAT:", payload.latitude);
//                 // console.log("LONG:", payload.longitude);
//                 // console.log("IMG LENGTH:", payload.image.length);

//                 const res = isCheckIn
//                   ? await attendanceService.userCheckInWithImage(payload)
//                   : await attendanceService.userCheckOutWithImage(payload);
//                 if (res?.success) {
//                   setVerificationResult("success");
//                   setTimeout(async () => {
//                     setVerifyOpen(false);
//                     if (isCheckIn) {
//                       await finalizeSuccessfulCheckIn();
//                     } else {
//                       await finalizeSuccessfulCheckOut();
//                     }
//                     setCapturedImageUrl("");
//                     setCapturedFile(null);
//                     setVerificationResult("idle");
//                   }, 400);
//                 } else {
//                   setVerificationResult("error");
//                 }
//               } catch (err) {
//                 setVerificationResult("error");
//                 toastAPI.error(err.response.data.message);
//               } finally {
//                 setSavingCheckIn(false);
//               }
//             }}
//             disabled={savingCheckIn}
//             sx={{ textTransform: "none", minWidth: 140 }}
//           >
//             {savingCheckIn ? (
//               <Stack direction="row" spacing={1} alignItems="center">
//                 <ShimmerBlock width={50} height={12} radius={6} />
//                 <span>Saving</span>
//               </Stack>
//             ) : (
//               "Save"
//             )}
//           </Button>
//         </DialogActions>
//       </Dialog>
//     </Box>
//   );
// }



// src/pages/attendance/MyAttendance.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { Box, IconButton, Stack, Typography, useMediaQuery, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, CircularProgress } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import MenuIcon from "@mui/icons-material/Menu";
import dayjs from "dayjs";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import attendanceService from "../../api/services/attendance.service";
import useGeolocation from "../../hooks/useGeolocation";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LaptopMacIcon from "@mui/icons-material/LaptopMac";
import { IconBtn } from "../../components/ui/base/CustomButton";
import { keyframes } from '@mui/system';
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import CloseIcon from "@mui/icons-material/Close";
import { useProfile } from "../../context/useProfile";
import useSmartFetch from "../../hooks/useSmartFetch";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
import { captureMirroredDataUrl, fileToBase64Raw } from "../../utils/imageUtils";
import { formatLocalISODate } from "../../utils/localDate";

const flowingDash = keyframes`
  0% {
    background-position: 0 0;
  },
  100% {
    background-position: 30px 0;
  }
`;

// const statusColors = {
//   present: { bg: "var(--color-indigo-400-alt3)", color: "var(--color-surface)", label: "Present" },
//   absent: { bg: "var(--color-red-300)", color: "var(--color-surface)", label: "Absent" },
//   halfday: { bg: "var(--color-warning)", color: "var(--color-surface)", label: "Half Day" },
//   weekend: { bg: "var(--color-amber-400-alt3)", color: "var(--color-surface)", label: "Weekend" },
//   upcoming: { bg: "#bcbcbc", color: "var(--color-surface)", label: "Upcoming" },
// };


const statusColors = {
  present: { bg: "var(--color-indigo-400-alt3)", color: "var(--color-surface)", label: "Present" },
  absent: { bg: "var(--color-red-300)", color: "var(--color-surface)", label: "Absent" },
  halfday: { bg: "var(--color-warning)", color: "var(--color-surface)", label: "Half Day" },
  weekend: { bg: "var(--color-amber-400-alt3)", color: "var(--color-surface)", label: "Weekend" },

  // ✅ ADD THIS
  leave: {
    bg: "var(--color-teal-500)",
    color: "var(--color-surface)",
    label: "Leave",
  },
  // ✅ ADD THIS
  "yet to check-in": {
    bg: "var(--color-orange-400)",
    color: "var(--color-surface)",
    label: "Yet to Check-in",
  },

  upcoming: { bg: "#bcbcbc", color: "var(--color-surface)", label: "Upcoming" },
};

export default function MyAttendance() {
  const { profile } = useProfile();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [attendanceData, setAttendanceData] = useState([]);
  const [todayStatus, setTodayStatus] = useState(null);
  const [elapsedTime, setElapsedTime] = useState("00:00:00");
  const [actionState, setActionState] = useState("checkin");

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedDateDetails, setSelectedDateDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const { getLocation, loading: locLoading } = useGeolocation();
  const isMobile = useMediaQuery("(max-width:800px)");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [capturedImageUrl, setCapturedImageUrl] = useState("");
  const [capturedFile, setCapturedFile] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [savingCheckIn, setSavingCheckIn] = useState(false);
  const [verificationResult, setVerificationResult] = useState("idle");
  const [faceAction, setFaceAction] = useState("checkin");
  const captureVideoRef = useRef(null);
  const captureCanvasRef = useRef(null);
  const captureStreamRef = useRef(null);

  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayOfWeek = today.getDay();
    const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(today);
    monday.setDate(today.getDate() - daysToSubtract);
    return monday;
  });

  const formatDate = (date) => formatLocalISODate(date);
  const todayKey = formatDate(new Date());
  const isFutureAttendanceDate = useCallback(
    (date) => dayjs(date).isAfter(dayjs(), "day"),
    [],
  );

  const weekStartStr = formatDate(currentWeekStart);
  const weekEndDate = new Date(currentWeekStart);
  weekEndDate.setDate(currentWeekStart.getDate() + 6);
  const weekEndStr = formatDate(weekEndDate);

  // ─── Time helpers ────────────────────────────────────────────────────────
  const timeToSeconds = (timeStr = "00:00:00") => {
    if (!timeStr || timeStr === "00:00:00") return 0;
    const [h = 0, m = 0, s = 0] = timeStr.split(":").map(Number);
    return h * 3600 + m * 60 + s;
  };

  const secondsToTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };
  // ────────────────────────────────────────────────────────────────────────

  const fetchAttendance = useCallback(async () => {
    const params = {
      fromDate: weekStartStr,
      toDate: weekEndStr,
      search: searchKeyValue?.trim() || undefined,
    };
    const res = await attendanceService.getUserAttendance(params);
    if (!res?.success) return [];
    return res.attendance || [];
  }, [searchKeyValue, weekEndStr, weekStartStr]);

  const {
    data: cachedAttendance,
    loading: attendanceLoading,
    refreshing: attendanceRefreshing,
    refetch: refetchAttendance,
  } = useSmartFetch({
    pageKey: `user-attendance:${weekStartStr}:${weekEndStr}:${searchKeyValue}`,
    fetcher: fetchAttendance,
    idKey: "date",
    showBackgroundError: true,
  });

  useEffect(() => {
    const normalizedAttendance = Array.isArray(cachedAttendance)
      ? cachedAttendance
      : [];
    setAttendanceData(normalizedAttendance);
    setTotalCount(normalizedAttendance.length);
    const today = formatDate(new Date());
    const todayRecord = normalizedAttendance.find((item) => item.date === today);
    // Only update todayStatus if current week includes today, otherwise preserve it
    if (todayRecord) {
      setTodayStatus(todayRecord);
    } else if (today >= weekStartStr && today <= weekEndStr) {
      // Today is in range but no record found — reset
      setTodayStatus(null);
    }
    // If today is outside the viewed week range, don't touch todayStatus
  }, [cachedAttendance, weekStartStr, weekEndStr]);

  const updateActionState = useCallback((record) => {
    if (!record) {
      setActionState("checkin");
      return;
    }

    // Trust isCheckedIn field (even if it's buggy)
    if (record.isCheckedIn === true) {
      // has checked in → check if checked out
      if (record.checkOut && record.checkOut !== "00:00:00") {
        setActionState("checkin"); // already checked out → allow new check-in
      } else {
        setActionState("checkout");
      }
    } else {
      setActionState("checkin");
    }
  }, []);

  useEffect(() => {
    updateActionState(todayStatus);
  }, [todayStatus, updateActionState]);

  // Live timer: base = backend totalHours + local elapsed seconds
  useEffect(() => {
    if (actionState !== "checkout" || !todayStatus?.checkIn) {
      setElapsedTime("00:00:00");
      return;
    }

    const baseSeconds = timeToSeconds(todayStatus.totalHours);
    const startMs = Date.now();

    const updateTimer = () => {
      const elapsedMs = Date.now() - startMs;
      const elapsedSec = Math.floor(elapsedMs / 1000);
      setElapsedTime(secondsToTime(baseSeconds + elapsedSec));
    };

    updateTimer(); // run immediately
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [actionState, todayStatus]);

  const finalizeSuccessfulCheckOut = async () => {
    setActionState("checkin");
    setElapsedTime("00:00:00");

    setTodayStatus((prev) => ({
      ...prev,
      checkOut: new Date().toTimeString().slice(0, 8),
    }));

    await refetchAttendance();
  };

  const handleViewDetails = async (date) => {
    setDetailsLoading(true);
    setDetailsOpen(true);
    try {
      const res = await attendanceService.getAttendanceDetailsByDate(date);
      if (res?.success) {
        setSelectedDateDetails(res.data);
      } else {
        setSelectedDateDetails(null);
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
      setSelectedDateDetails(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  const openMap = (lat, lng) => {
    if (!lat || !lng) return;
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, "_blank");
  };

  const columns = [
    {
      id: "date",
      label: "Date",
      minWidth: 140,
      renderCell: (row) => {
        const todayFormatted = formatDateReadable(new Date());
        const rowFormatted = formatDateReadable(row.date);

        return rowFormatted === todayFormatted ? "Today" : rowFormatted;
      },
    },
    {
      id: "status",
      label: "Status",
      minWidth: 140,
      renderCell: (row) => {
        const key = isFutureAttendanceDate(row.date)
          ? "upcoming"
          : row.status?.toLowerCase() || "";
        const config = statusColors[key] || {
          bg: "var(--color-text-tertiary)",
          color: "var(--color-surface)",
          label: row.status || "Unknown",
        };
        return (
          <Chip
            label={config.label}
            size="small"
            sx={{ bgcolor: config.bg, color: config.color, fontWeight: 500 }}
          />
        );
      },
    },
    {
      id: "checkIn",
      label: "Check-in",
      minWidth: 120,
      render: (row) => row.checkIn || "00:00:00",
    },
    {
      id: "checkOut",
      label: "Check-out",
      minWidth: 140,
      renderCell: (row) =>
        row.checkOut && row.checkOut !== "00:00:00" ? row.checkOut : "00:00:00",
    },
    {
      id: "late",
      label: "Late",
      minWidth: 140,
      renderCell: (row) =>
        row.late && row.late !== "00:00:00" ? row.late : "00:00:00",
    },
    {
      id: "totalHours",
      label: "Total Hours",
      minWidth: 130,
      render: (row) => row.totalHours || "00:00:00",
    },
    {
      id: "details",
      label: "Details",
      minWidth: 100,
      align: "center",
      renderCell: (row) => {
        const isFuture = isFutureAttendanceDate(row.date);
        // const disabled = row.status === "absent" || isFuture;
        const status = row.status?.toLowerCase().trim();

        const disabled =
          isFuture ||
          status === "absent" ||
          status === "weekend" ||
          status === "holiday";
        return (
          <Button
            size="small"
            variant="contained"
            disabled={disabled}
            onClick={() => {
              if (disabled) return;
              handleViewDetails(row.date);
            }}
            sx={{
              textTransform: "none",
              fontSize: "13px",
              backgroundColor: disabled ? "#bcbcbc" : "var(--color-cyan-500-alt2)",
              cursor: disabled ? "not-allowed" : "pointer",
              opacity: disabled ? 0.7 : 1,
              "&.Mui-disabled": {
                backgroundColor: "#bcbcbc",
                color: "var(--color-surface)",
              },
            }}
          >
            View
          </Button>
        );
      },
    },
  ];

  const goToPrevWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() - 7);
    setCurrentWeekStart(newStart);
  };

  const goToNextWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + 7);
    setCurrentWeekStart(newStart);
  };

  const hasCheckedInToday = todayStatus?.isCheckedIn === true;

  const startCamera = useCallback(async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      captureStreamRef.current = stream;
      if (captureVideoRef.current) {
        captureVideoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError("Unable to access camera. Please allow camera access.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (captureStreamRef.current) {
      captureStreamRef.current.getTracks().forEach((track) => track.stop());
      captureStreamRef.current = null;
    }
    if (captureVideoRef.current) {
      captureVideoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (!cameraOpen) {
      stopCamera();
      return;
    }
    startCamera();
    return () => stopCamera();
  }, [cameraOpen, startCamera, stopCamera]);

  const dataUrlToFile = (dataUrl, filename) => {
    const [header, base64] = dataUrl.split(",");
    const mimeMatch = header.match(/:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], filename, { type: mimeType });
  };

  const handleOpenCamera = (nextAction = "checkin") => {
    setCameraError("");
    setCapturedImageUrl("");
    setCapturedFile(null);
    setVerificationResult("idle");
    setFaceAction(nextAction);
    setCameraOpen(true);
  };

  const handleCapture = async () => {
    const video = captureVideoRef.current;
    const canvas = captureCanvasRef.current;
    if (!video || !canvas) return;
    if (video.readyState < 2) {
      toastAPI.error("Camera is still loading. Please try again.");
      return;
    }

    const dataUrl = captureMirroredDataUrl(video, canvas, "image/jpeg", 0.9);
    if (!dataUrl) {
      toastAPI.error("Failed to capture image. Please try again.");
      return;
    }
    const file = dataUrlToFile(
      dataUrl,
      `${faceAction}-${Date.now()}.jpg`,
    );

    // Directly submit check-in/check-out after capture
    setSavingCheckIn(true);
    try {
      const isCheckIn = faceAction !== "checkout";
      const locationResult = await getLocation();
      let base64Image = await fileToBase64Raw(file);

      if (!base64Image) {
        base64Image = await fileToBase64Raw(file);
      }

      if (!base64Image) {
        toastAPI.error("Image conversion failed. Please retake.");
        return;
      }

      const payload = {
        latitude: Number(locationResult.latitude),
        longitude: Number(locationResult.longitude),
        locationStatus: locationResult.locationStatus || "success",
        locationError: locationResult.locationError || "",
        image: base64Image,
      };

      const res = isCheckIn
        ? await attendanceService.userCheckInWithImage(payload)
        : await attendanceService.userCheckOutWithImage(payload);

      if (res?.success) {
        setCameraOpen(false);
        if (isCheckIn) {
          await finalizeSuccessfulCheckIn();
        } else {
          await finalizeSuccessfulCheckOut();
        }
      }
    } catch (err) {
      toastAPI.error(
        err?.response?.data?.message || "Something went wrong!",
      );
    } finally {
      setSavingCheckIn(false);
    }
  };

  const finalizeSuccessfulCheckIn = async () => {
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 8);

    setActionState("checkout");
    setElapsedTime("00:00:00");
    setTodayStatus((prev) => ({
      ...prev,
      date: formatDate(now),
      checkIn: timeStr,
      checkOut: "00:00:00",
      totalHours: "00:00:00",
      status: "present",
    }));

    await refetchAttendance();
  };

  const safeAttendanceData = Array.isArray(attendanceData)
    ? attendanceData
    : [];

  const todayStatusKey = todayStatus?.status?.toLowerCase().trim();

  const isNonWorkingDay =
    todayStatusKey === "weekend" ||
    todayStatusKey === "holiday";

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600}>
            My Attendance Details
          </Typography>
        </Box>

        {!isMobile && (
          <Stack direction="row" spacing={2}>
            <PrimaryButton
              startIcon={<AccessTimeIcon />}
              onClick={() => handleOpenCamera("checkin")}
              // disabled={locLoading || todayStatus?.isCheckedIn === true}
              disabled={
                locLoading ||
                todayStatus?.isCheckedIn === true ||
                isNonWorkingDay
              }
            >
              Check-In
            </PrimaryButton>

            <PrimaryButton
              color="error"
              startIcon={<AccessTimeIcon />}
              onClick={() => handleOpenCamera("checkout")}
              disabled={locLoading || todayStatus?.isCheckedIn !== true}
              sx={{ minWidth: 160 }}
            >
              Check-Out {elapsedTime !== "00:00:00" ? `• ${elapsedTime}` : ""}
            </PrimaryButton>
          </Stack>
        )}

        {isMobile && (
          <IconButton onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {isMobile && mobileMenuOpen && (
        <Box sx={{ mb: 2 }}>
          <PrimaryButton
            fullWidth
            startIcon={<AccessTimeIcon />}
            onClick={() => handleOpenCamera("checkin")}
            disabled={locLoading || hasCheckedInToday}
          >
            Check-In
          </PrimaryButton>

          <PrimaryButton
            fullWidth
            color="error"
            startIcon={<AccessTimeIcon />}
            onClick={() => handleOpenCamera("checkout")}
            disabled={locLoading || !hasCheckedInToday}
            sx={{ mt: 1 }}
          >
            Check-Out {elapsedTime !== "00:00:00" ? `• ${elapsedTime}` : ""}
          </PrimaryButton>
        </Box>
      )}

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        <IconButton onClick={goToPrevWeek} color="primary" size="small">
          <ChevronLeftIcon />
        </IconButton>
        <Typography variant="subtitle1" fontWeight={600}>
          {weekStartStr} → {weekEndStr}
        </Typography>
        {attendanceRefreshing && (
          <Typography variant="caption" color="text.secondary">
            Refreshing...
          </Typography>
        )}
        <IconButton onClick={goToNextWeek} color="primary" size="small">
          <ChevronRightIcon />
        </IconButton>
      </Box>

      {attendanceLoading && safeAttendanceData.length === 0 ? (
        <TableShimmer rows={6} columns={6} />
      ) : safeAttendanceData.length === 0 && !searchKeyValue?.trim() ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            gap: 3,
            py: 8,
            textAlign: "center",
          }}
        >
          <img
            src="/assets/images/NoData.svg"
            alt="No attendance marked for today"
            style={{ maxWidth: "320px", height: "auto" }}
          />
          <Typography variant="h6" color="text.primary" fontWeight={600}>
            No attendance marked for today
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Attendance will appear once marked.
          </Typography>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={safeAttendanceData}
          getRowSx={(row, rowIndex = 0) => {
            const isToday = row?.date === todayKey;
            if (!isToday) return null;
            const baseBg =
              rowIndex % 2 === 0
                ? "var(--color-surface)"
                : "var(--color-surface-subtle)";
            return {
              backgroundColor: baseBg,
              boxShadow: "0 0 0 1px var(--color-indigo-100-alt6) inset",
              animation: "todayBlink 2.6s ease-in-out infinite",
              "@keyframes todayBlink": {
                "0%": {
                  backgroundColor: baseBg,
                  boxShadow:
                    "0 0 0 1px var(--color-indigo-100-alt6) inset, 0 0 0 0 rgba(99,102,241,0)",
                },
                "22%": {
                  backgroundColor: "var(--color-indigo-50-alt6)",
                  boxShadow:
                    "0 0 0 1px var(--color-indigo-200-alt6) inset, 0 0 18px 2px rgba(99,102,241,0.22)",
                },
                "60%": {
                  backgroundColor: baseBg,
                  boxShadow:
                    "0 0 0 1px var(--color-indigo-100-alt6) inset, 0 0 0 0 rgba(99,102,241,0)",
                },
                "100%": {
                  backgroundColor: baseBg,
                  boxShadow:
                    "0 0 0 1px var(--color-indigo-100-alt6) inset, 0 0 0 0 rgba(99,102,241,0)",
                },
              },
              "&:hover": {
                backgroundColor: baseBg,
                animation: "todayBlink 0.6s ease-in-out infinite",
              },
            };
          }}
          pagination
          totalCount={totalCount}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={setPage}
          onRowsPerPageChange={setRowsPerPage}
          onSearch={(value) => {
            setSearchKeyValue(value);
            setPage(0);
          }}
          searchValue={searchKeyValue}
          searchDebounceMs={700}
          showSearch={false}
        />
      )}

      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="lg"
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: 2,
            boxShadow: "0 8px 32px var(--color-black-alpha-15)",
          },
        }}
      >
        <DialogTitle sx={{ borderBottom: "1px solid var(--color-surface-soft)" }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Box display="flex" alignItems="center" py={1.5}>
              <Typography variant="h6" fontWeight={600}>
                {selectedDateDetails?.date
                  ? formatDateDMY(selectedDateDetails.date)
                  : "Attendance Details"}
              </Typography>
              <Typography variant="body1" color="text.secondary" mx={2}>
                ⚪️
              </Typography>
              <Typography variant="body1" color="text.secondary">
                General [{selectedDateDetails?.companyWorkingHours.startTime} - {selectedDateDetails?.companyWorkingHours.endTime}]
              </Typography>
            </Box>
            <IconBtn onClick={() => setDetailsOpen(false)}>❌</IconBtn>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: 3, mt: 3, position: "relative" }}>
          {detailsLoading ? (
            <Box textAlign="center" py={6}>
              <Typography>Loading attendance timeline...</Typography>
            </Box>
          ) : selectedDateDetails?.sessions?.length > 0 ? (
            <Stack spacing={4}>
              {selectedDateDetails.sessions.map((session, index) => {
                const checkInTime =
                  session.checkIn && session.checkIn !== "00:00:00"
                    ? session.checkIn
                    : null;
                const checkOutTime =
                  session.checkOut && session.checkOut !== "00:00:00"
                    ? session.checkOut
                    : null;

                return (
                  <React.Fragment key={index}>
                    <Grid
                      container
                      display="flex"
                      alignItems="flex-start"
                      justifyContent="space-evenly"
                      gap={2}
                      sx={{ flexDirection: { xs: "column", sm: "row" } }}
                    >
                      {checkInTime && (
                        <Grid size={{ xs: 2, md: 3 }}>
                          <Stack
                            direction="row"
                            spacing={2}
                            alignItems="flex-start"
                          >
                            <Box sx={{ color: "var(--color-blue-200)", fontSize: 15, pt: 1 }}>
                              <AccountCircleIcon fontSize="small" />
                            </Box>
                            <Box flex={1}>
                              <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                              >
                                <Typography
                                  variant="subtitle1"
                                  fontWeight={600}
                                  color="var(--color-black)"
                                >
                                  {checkInTime}
                                </Typography>
                                <Box
                                  sx={{ color: "var(--color-neutral-300-alt3)", fontSize: 15, pt: 1 }}
                                >
                                  <LaptopMacIcon fontSize="small" />
                                </Box>
                              </Stack>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={0.5}
                              >
                                <span style={{ color: "var(--color-green-500-alt4)" }}>📍</span>{" "}
                                <>
                                  {session.checkInLocation || "N/A"}

                                  {session.checkInLatitude && session.checkInLongitude && (
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        color: "primary.main",
                                        cursor: "pointer",
                                        display: "block",
                                        mt: 0.5,
                                        textDecoration: "underline",
                                      }}
                                      onClick={() =>
                                        openMap(session.checkInLatitude, session.checkInLongitude)
                                      }
                                    >
                                      View Location
                                    </Typography>
                                  )}
                                </>
                              </Typography>
                            </Box>
                          </Stack>
                        </Grid>
                      )}

                      {/* Dashed line with animation when check-in done but check-out pending */}
                      {checkInTime && (
                        <Grid
                          size={{ xs: 3, md: 5 }}
                          sx={{
                            alignSelf: "center",
                            flexGrow: 4,
                            height: 10,
                            my: 2,
                            // Base style
                            borderTop: "2px dashed var(--color-green-200)", // var(--color-green-700) shade for in-progress
                            ...(checkInTime &&
                              !checkOutTime && {
                              // Animation only jab check-in hai aur check-out nahi
                              backgroundImage:
                                "linear-gradient(to right, var(--color-green-200) 50%, transparent 50%)",
                              backgroundSize: "20px 2px", // dashed pattern size
                              backgroundRepeat: "repeat-x",
                              animation: `${flowingDash} 1.5s linear infinite`,
                              borderTop: "none", // border hata ke background se dashed banaya
                            }),
                            ...(checkInTime &&
                              checkOutTime && {
                              // Completed session → solid ya normal var(--color-green-700) dashed
                              borderTop: "3px solid var(--color-green-200)",
                            }),
                            ...(!checkInTime && {
                              // No check-in yet → var(--color-neutral-400-alt2)
                              borderTop: "2px dashed var(--color-surface-soft)",
                            }),
                          }}
                        />
                      )}

                      {checkOutTime ? (
                        <Grid size={{ xs: 2, md: 3 }}>
                          <Stack
                            direction="row"
                            spacing={2}
                            alignItems="flex-start"
                          >
                            <Box sx={{ color: "var(--color-blue-200)", fontSize: 15, pt: 1 }}>
                              <AccountCircleIcon fontSize="small" />
                            </Box>
                            <Box flex={1}>
                              <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                              >
                                <Typography
                                  variant="subtitle1"
                                  fontWeight={600}
                                  color="var(--color-black)"
                                >
                                  {checkOutTime}
                                </Typography>
                                <Box
                                  sx={{ color: "var(--color-neutral-300-alt3)", fontSize: 15, pt: 1 }}
                                >
                                  <LaptopMacIcon fontSize="small" />
                                </Box>
                              </Stack>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={0.5}
                              >
                                <span style={{ color: "var(--color-green-500-alt4)" }}>📍</span>{" "}
                                <>
                                  {session.checkOutLocation || "N/A"}

                                  {session.checkOutLatitude && session.checkOutLongitude && (
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        color: "primary.main",
                                        cursor: "pointer",
                                        display: "block",
                                        mt: 0.5,
                                        textDecoration: "underline",
                                      }}
                                      onClick={() =>
                                        openMap(session.checkOutLatitude, session.checkOutLongitude)
                                      }
                                    >
                                      View Location
                                    </Typography>
                                  )}
                                </>
                              </Typography>
                            </Box>
                          </Stack>
                        </Grid>
                      ) : checkInTime ? (
                        <Grid
                          size={{ xs: 2, md: 3 }}
                          display="flex"
                          alignItems="center"
                          py={2}
                        >
                          <Typography variant="body2" color="var(--color-red-500-alt3)">
                            (Not Checked Out Yet)
                          </Typography>
                        </Grid>
                      ) : null}
                    </Grid>

                    {checkInTime && checkOutTime && (
                      <Box
                        sx={{
                          borderTop: "1px dotted var(--color-neutral-300)",
                          my: 2,
                          display: { xs: "block", sm: "none" },
                        }}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </Stack>
          ) : (
            <Box textAlign="center" py={6}>
              <Typography color="text.secondary">
                No attendance records for this date.
              </Typography>
            </Box>
          )}
        </DialogContent>

        <Box
          sx={{
            bgcolor: "var(--color-blue-50-alt7)",
            borderTop: "1px solid var(--color-blue-50)",
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={4} alignItems="center">
            <Box>
              <Typography variant="caption" color="text.secondary">
                First Check-In
              </Typography>
              <Typography variant="subtitle1" fontWeight={600}>
                {selectedDateDetails?.firstCheckIn || "--:--"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Last Check-Out
              </Typography>
              <Typography variant="subtitle1" fontWeight={600}>
                {selectedDateDetails?.lastCheckOut || "--:--"}
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={4} alignItems="center">
            <Box>
              <Typography variant="caption" color="text.secondary">
                Total Hours
              </Typography>
              <Typography
                variant="subtitle1"
                fontWeight={600}
                color="success.main"
              >
                {selectedDateDetails?.workHours || "00:00:00"}
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Dialog>

      {/* Camera Capture Dialog */}
      <Dialog
        open={cameraOpen}
        onClose={() => {
          if (savingCheckIn) return;
          setCameraOpen(false);
        }}
        maxWidth="sm"
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: 2,
            boxShadow: "0 8px 32px var(--color-black-alpha-15)",
          },
        }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="h6" fontWeight={600}>
            Capture Image
          </Typography>
          <IconButton onClick={() => setCameraOpen(false)} disabled={savingCheckIn}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {cameraError ? (
            <Box
              sx={{
                border: "1px dashed var(--color-red-200)",
                borderRadius: 2,
                p: 3,
                textAlign: "center",
                color: "var(--color-red-600-alt3)",
                backgroundColor: "var(--color-red-50-alt6)",
              }}
            >
              <Typography fontWeight={600}>Camera Unavailable</Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                {cameraError}
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                position: "relative",
                width: "100%",
                borderRadius: 2,
                overflow: "hidden",
                border: "1px solid var(--color-blue-alpha-75)",
                backgroundColor: "var(--color-neutral-50-alt5)",
              }}
            >
              <video
                ref={captureVideoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  transform: "scaleX(-1)",
                }}
              />
              <canvas ref={captureCanvasRef} style={{ display: "none" }} />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            variant="outlined"
            onClick={() => setCameraOpen(false)}
            disabled={savingCheckIn}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={savingCheckIn ? <CircularProgress size={18} color="inherit" /> : <PhotoCameraIcon />}
            onClick={handleCapture}
            disabled={!!cameraError || savingCheckIn}
            sx={{ textTransform: "none" }}
          >
            {savingCheckIn ? "Verifying..." : "Capture"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Face Match Dialog */}
      <Dialog
        open={verifyOpen}
        onClose={() => {
          if (savingCheckIn) return;
          setVerifyOpen(false);
        }}
        maxWidth="md"
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: 2,
            boxShadow: "0 8px 32px var(--color-black-alpha-15)",
          },
        }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="h6" fontWeight={600}>
            Face Verification • {faceAction === "checkout" ? "Check-Out" : "Check-In"}
          </Typography>
          <IconButton onClick={() => setVerifyOpen(false)} disabled={savingCheckIn}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, md: 5 }}>
              <Box
                sx={{
                  borderRadius: 2,
                  border: "1px solid var(--color-blue-alpha-75)",
                  backgroundColor: "var(--color-surface)",
                  p: 2,
                  textAlign: "center",
                }}
              >
                <Typography variant="subtitle2" color="text.secondary" mb={1}>
                  Profile Image
                </Typography>
                <Box
                  component="img"
                  src={profile?.image || "/assets/images/dummy-user.png"}
                  alt="Profile"
                  sx={{
                    width: "100%",
                    maxHeight: 240,
                    objectFit: "cover",
                    borderRadius: 2,
                  }}
                />
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <Box sx={{ textAlign: "center" }}>
                {verificationResult === "success" && (
                  <CheckCircleIcon sx={{ fontSize: 44, color: "var(--color-green-600)" }} />
                )}
                {verificationResult === "error" && (
                  <CancelIcon sx={{ fontSize: 44, color: "var(--color-red-600)" }} />
                )}
                {verificationResult === "idle" && (
                  <Typography variant="body2" color="text.secondary">
                    Awaiting
                  </Typography>
                )}
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box
                sx={{
                  borderRadius: 2,
                  border: "1px solid var(--color-blue-alpha-75)",
                  backgroundColor: "var(--color-surface)",
                  p: 2,
                  textAlign: "center",
                }}
              >
                <Typography variant="subtitle2" color="text.secondary" mb={1}>
                  Captured Image
                </Typography>
                {capturedImageUrl ? (
                  <Box
                    component="img"
                    src={capturedImageUrl}
                    alt="Captured"
                    sx={{
                      width: "100%",
                      maxHeight: 240,
                      objectFit: "cover",
                      borderRadius: 2,
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      height: 200,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--color-text-tertiary)",
                    }}
                  >
                    No image captured
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            variant="outlined"
            startIcon={<PhotoCameraIcon />}
            onClick={() => {
              if (savingCheckIn) return;
              setVerifyOpen(false);
              handleOpenCamera(faceAction);
            }}
            disabled={savingCheckIn}
            sx={{ textTransform: "none" }}
          >
            Camera
          </Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (!capturedFile) {
                toastAPI.error("Please capture an image first.");
                return;
              }
              setSavingCheckIn(true);
              setVerificationResult("idle");
              try {
                const isCheckIn = faceAction !== "checkout";
                const locationResult = await getLocation();
                let base64Image = await fileToBase64Raw(capturedFile);

                if (!base64Image) {
                  base64Image = await fileToBase64Raw(capturedFile);
                }

                if (!base64Image) {
                  toastAPI.error("Image conversion failed. Please retake.");
                  setVerificationResult("error");
                  return;
                }

                const payload = {
                  latitude: Number(locationResult.latitude),
                  longitude: Number(locationResult.longitude),
                  locationStatus: locationResult.locationStatus || "success",
                  locationError: locationResult.locationError || "",
                  image: base64Image,
                };

                // Mandatory debug logs
                // console.log("LAT:", payload.latitude);
                // console.log("LONG:", payload.longitude);
                // console.log("IMG LENGTH:", payload.image.length);

                const res = isCheckIn
                  ? await attendanceService.userCheckInWithImage(payload)
                  : await attendanceService.userCheckOutWithImage(payload);
                if (res?.success) {
                  setVerificationResult("success");
                  setTimeout(async () => {
                    setVerifyOpen(false);
                    if (isCheckIn) {
                      await finalizeSuccessfulCheckIn();
                    } else {
                      await finalizeSuccessfulCheckOut();
                    }
                    setCapturedImageUrl("");
                    setCapturedFile(null);
                    setVerificationResult("idle");
                  }, 400);
                } else {
                  setVerificationResult("error");
                }
              } catch (err) {
                setVerificationResult("error");
                toastAPI.error(err.response.data.message);
              } finally {
                setSavingCheckIn(false);
              }
            }}
            disabled={savingCheckIn}
            sx={{ textTransform: "none", minWidth: 140 }}
          >
            {savingCheckIn ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <ShimmerBlock width={50} height={12} radius={6} />
                <span>Saving</span>
              </Stack>
            ) : (
              "Save"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// import { useState, useEffect, useRef, useCallback } from "react";
// import {
//     Button,
//     CircularProgress,
//     styled,
//     Box,
//     Dialog,
//     DialogTitle,
//     DialogContent,
//     DialogActions,
//     Typography,
//     IconButton,
// } from "@mui/material";
// import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
// import LogoutIcon from "@mui/icons-material/Logout";
// import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
// import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
// import CloseIcon from "@mui/icons-material/Close";
// import attendanceService from "../../api/services/attendance.service";
// import { toastAPI } from "../../services/toastBridge";
// import dayjs from "dayjs";

// const formatDate = (date) => dayjs(date).format("YYYY-MM-DD");

// function secondsToTime(totalSec) {
//     const h = Math.floor(totalSec / 3600);
//     const m = Math.floor((totalSec % 3600) / 60);
//     const s = totalSec % 60;
//     return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
// }

// function timeToSeconds(timeStr) {
//     if (!timeStr || timeStr === "00:00:00") return 0;
//     const parts = timeStr.split(":").map(Number);
//     return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
// }

// function fileToBase64Raw(file) {
//     return new Promise((resolve) => {
//         const reader = new FileReader();
//         reader.onloadend = () => {
//             const result = reader.result;
//             // Strip data:image/...;base64, prefix if present
//             const base64 = result?.includes(",") ? result.split(",")[1] : result;
//             resolve(base64 || null);
//         };
//         reader.onerror = () => resolve(null);
//         reader.readAsDataURL(file);
//     });
// }

// function captureMirroredDataUrl(video, canvas, mimeType = "image/jpeg", quality = 0.9) {
//     canvas.width = video.videoWidth;
//     canvas.height = video.videoHeight;
//     const ctx = canvas.getContext("2d");
//     ctx.translate(canvas.width, 0);
//     ctx.scale(-1, 1);
//     ctx.drawImage(video, 0, 0);
//     return canvas.toDataURL(mimeType, quality);
// }

// function dataUrlToFile(dataUrl, filename) {
//     const [header, base64] = dataUrl.split(",");
//     const mimeMatch = header.match(/:(.*?);/);
//     const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
//     const binary = atob(base64);
//     const bytes = new Uint8Array(binary.length);
//     for (let i = 0; i < binary.length; i++) {
//         bytes[i] = binary.charCodeAt(i);
//     }
//     return new File([bytes], filename, { type: mimeType });
// }

// function getLocation() {
//     return new Promise((resolve) => {
//         if (!navigator.geolocation) {
//             resolve({ latitude: 0, longitude: 0 });
//             return;
//         }
//         navigator.geolocation.getCurrentPosition(
//             (pos) =>
//                 resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
//             () => resolve({ latitude: 0, longitude: 0 }),
//             { timeout: 10000, enableHighAccuracy: true }
//         );
//     });
// }

// // Styled buttons
// const CheckInBtn = styled(Button)({
//     backgroundColor: "rgba(16, 185, 129, 0.2)",
//     color: "#fff",
//     border: "1px solid rgba(16, 185, 129, 0.4)",
//     borderRadius: "30px",
//     padding: "6px 20px",
//     fontWeight: 600,
//     textTransform: "none",
//     fontSize: "0.85rem",
//     "&:hover": { backgroundColor: "rgba(16, 185, 129, 0.35)" },
//     "&.Mui-disabled": {
//         color: "rgba(255,255,255,0.5)",
//         backgroundColor: "rgba(255,255,255,0.08)",
//         border: "1px solid rgba(255,255,255,0.1)",
//     },
// });

// const CheckOutBtn = styled(Button)({
//     backgroundColor: "rgba(249, 115, 22, 0.2)",
//     color: "#fff",
//     border: "1px solid rgba(249, 115, 22, 0.4)",
//     borderRadius: "30px",
//     padding: "6px 20px",
//     fontWeight: 600,
//     textTransform: "none",
//     fontSize: "0.85rem",
//     "&:hover": { backgroundColor: "rgba(249, 115, 22, 0.35)" },
// });

// const DoneBtn = styled(Button)({
//     backgroundColor: "rgba(255,255,255,0.1)",
//     color: "rgba(255,255,255,0.6)",
//     border: "1px solid rgba(255,255,255,0.15)",
//     borderRadius: "30px",
//     padding: "6px 20px",
//     fontWeight: 500,
//     textTransform: "none",
//     fontSize: "0.85rem",
//     cursor: "default",
//     "&:hover": { backgroundColor: "rgba(255,255,255,0.1)" },
// });

// export default function AttendanceButton() {
//     const [actionState, setActionState] = useState("loading");
//     const [todayStatus, setTodayStatus] = useState(null);
//     const [elapsedTime, setElapsedTime] = useState("00:00:00");
//     const timerRef = useRef(null);

//     // Camera state
//     const [cameraOpen, setCameraOpen] = useState(false);
//     const [cameraError, setCameraError] = useState("");
//     const [cameraAction, setCameraAction] = useState("checkin"); // checkin | checkout
//     const [isCapturing, setIsCapturing] = useState(false);
//     const videoRef = useRef(null);
//     const canvasRef = useRef(null);
//     const streamRef = useRef(null);

//     // ── Fetch today's status ──
//     const fetchTodayStatus = useCallback(async () => {
//         try {
//             const today = formatDate(new Date());
//             const res = await attendanceService.getUserAttendance({
//                 fromDate: today,
//                 toDate: today,
//             });

//             const records = res?.data || res?.attendance || [];
//             const todayRecord = Array.isArray(records)
//                 ? records.find((r) => r.date === today || formatDate(r.date) === today)
//                 : null;

//             setTodayStatus(todayRecord || null);

//             if (!todayRecord || !todayRecord.isCheckedIn) {
//                 setActionState("checkin");
//             } else if (todayRecord.checkOut && todayRecord.checkOut !== "00:00:00") {
//                 setActionState("done");
//                 setElapsedTime(todayRecord.totalHours || "00:00:00");
//             } else {
//                 setActionState("checkout");
//             }
//         } catch {
//             setActionState("checkin");
//         }
//     }, []);

//     useEffect(() => {
//         fetchTodayStatus();
//     }, [fetchTodayStatus]);

//     // ── Live timer ──
//     useEffect(() => {
//         if (actionState !== "checkout" || !todayStatus) {
//             if (timerRef.current) clearInterval(timerRef.current);
//             return;
//         }

//         const baseSec = timeToSeconds(todayStatus.totalHours || "00:00:00");
//         const checkInTime = todayStatus.checkIn;

//         const calcElapsed = () => {
//             if (checkInTime && checkInTime !== "00:00:00") {
//                 const now = dayjs();
//                 const todayDate = formatDate(new Date());
//                 const checkInDayjs = dayjs(`${todayDate} ${checkInTime}`, "YYYY-MM-DD HH:mm:ss");
//                 if (checkInDayjs.isValid()) {
//                     const diffSec = now.diff(checkInDayjs, "second");
//                     return Math.max(diffSec, baseSec);
//                 }
//             }
//             return baseSec;
//         };

//         setElapsedTime(secondsToTime(calcElapsed()));
//         timerRef.current = setInterval(() => {
//             setElapsedTime(secondsToTime(calcElapsed()));
//         }, 1000);

//         return () => {
//             if (timerRef.current) clearInterval(timerRef.current);
//         };
//     }, [actionState, todayStatus]);

//     // ── Camera start/stop ──
//     const startCamera = useCallback(async () => {
//         setCameraError("");
//         if (!navigator.mediaDevices?.getUserMedia) {
//             setCameraError("Camera is not supported in this browser.");
//             return;
//         }
//         try {
//             const stream = await navigator.mediaDevices.getUserMedia({
//                 video: { facingMode: "user" },
//                 audio: false,
//             });
//             streamRef.current = stream;
//             if (videoRef.current) {
//                 videoRef.current.srcObject = stream;
//             }
//         } catch {
//             setCameraError("Unable to access camera. Please allow camera access.");
//         }
//     }, []);

//     const stopCamera = useCallback(() => {
//         if (streamRef.current) {
//             streamRef.current.getTracks().forEach((t) => t.stop());
//             streamRef.current = null;
//         }
//         if (videoRef.current) {
//             videoRef.current.srcObject = null;
//         }
//     }, []);

//     useEffect(() => {
//         if (!cameraOpen) {
//             stopCamera();
//             return;
//         }
//         startCamera();
//         return () => stopCamera();
//     }, [cameraOpen, startCamera, stopCamera]);

//     // ── Open camera ──
//     const handleOpenCamera = (action) => {
//         setCameraError("");
//         setCameraAction(action);
//         setCameraOpen(true);
//     };

//     const handleCloseCamera = () => {
//         if (isCapturing) return;
//         setCameraOpen(false);
//     };

//     // ── Capture & submit ──
//     const handleCapture = async () => {
//         const video = videoRef.current;
//         const canvas = canvasRef.current;
//         if (!video || !canvas) return;

//         if (video.readyState < 2) {
//             toastAPI.error("Camera is still loading. Please try again.");
//             return;
//         }

//         const dataUrl = captureMirroredDataUrl(video, canvas, "image/jpeg", 0.9);
//         if (!dataUrl) {
//             toastAPI.error("Failed to capture image. Please try again.");
//             return;
//         }

//         const file = dataUrlToFile(dataUrl, `${cameraAction}-${Date.now()}.jpg`);

//         setIsCapturing(true);
//         try {
//             const isCheckIn = cameraAction === "checkin";
//             const { latitude, longitude } = await getLocation();
//             const base64Image = await fileToBase64Raw(file);

//             if (!base64Image) {
//                 toastAPI.error("Image conversion failed. Please retake.");
//                 return;
//             }

//             const payload = {
//                 latitude: Number(latitude),
//                 longitude: Number(longitude),
//                 image: base64Image,
//             };

//             const res = isCheckIn
//                 ? await attendanceService.userCheckInWithImage(payload)
//                 : await attendanceService.userCheckOutWithImage(payload);

//             if (res?.success) {
//                 setCameraOpen(false);
//                 toastAPI.success(isCheckIn ? "Checked in successfully!" : "Checked out successfully!");
//                 await fetchTodayStatus();
//             }
//         } catch (err) {
//             toastAPI.error(err?.response?.data?.message || "Something went wrong!");
//         } finally {
//             setIsCapturing(false);
//         }
//     };

//     // ── Render ──
//     if (actionState === "loading") {
//         return (
//             <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1, mt: 0.5 }}>
//                 <CircularProgress size={18} sx={{ color: "rgba(255,255,255,0.5)" }} />
//             </Box>
//         );
//     }

//     return (
//         <>
//             {/* Action Button */}
//             {actionState === "checkin" && (
//                 <CheckInBtn
//                     onClick={() => handleOpenCamera("checkin")}
//                     startIcon={
//                         <FiberManualRecordIcon
//                             sx={{
//                                 fontSize: 10,
//                                 animation: "pulse 1.5s ease-in-out infinite",
//                                 "@keyframes pulse": {
//                                     "0%, 100%": { opacity: 1, transform: "scale(1)" },
//                                     "50%": { opacity: 0.5, transform: "scale(1.3)" },
//                                 },
//                             }}
//                         />
//                     }
//                 >
//                     Check In
//                 </CheckInBtn>
//             )}

//             {actionState === "checkout" && (
//                 <CheckOutBtn
//                     onClick={() => handleOpenCamera("checkout")}
//                     startIcon={<LogoutIcon sx={{ fontSize: 18 }} />}
//                 >
//                     Check Out • {elapsedTime}
//                 </CheckOutBtn>
//             )}

//             {actionState === "done" && (() => {
//                 const totalHours = todayStatus?.totalHours || elapsedTime;
//                 const parts = totalHours.split(":").map(Number);
//                 const friendlyTime = `${parts[0] || 0}h ${parts[1] || 0}m`;
//                 return (
//                     <DoneBtn
//                         disableRipple
//                         startIcon={<CheckCircleOutlineIcon sx={{ fontSize: 18 }} />}
//                     >
//                         Checked Out ({friendlyTime})
//                     </DoneBtn>
//                 );
//             })()}

//             {/* Camera Dialog */}
//             <Dialog
//                 open={cameraOpen}
//                 onClose={handleCloseCamera}
//                 maxWidth="sm"
//                 fullWidth
//                 sx={{
//                     "& .MuiDialog-paper": {
//                         borderRadius: 2,
//                         boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
//                     },
//                 }}
//             >
//                 <DialogTitle
//                     sx={{
//                         display: "flex",
//                         alignItems: "center",
//                         justifyContent: "space-between",
//                     }}
//                 >
//                     <Typography variant="h6" fontWeight={600}>
//                         {cameraAction === "checkin" ? "Check In" : "Check Out"} — Capture Image
//                     </Typography>
//                     <IconButton onClick={handleCloseCamera} disabled={isCapturing}>
//                         <CloseIcon />
//                     </IconButton>
//                 </DialogTitle>
//                 <DialogContent sx={{ pt: 2 }}>
//                     {cameraError ? (
//                         <Box
//                             sx={{
//                                 border: "1px dashed",
//                                 borderColor: "error.light",
//                                 borderRadius: 2,
//                                 p: 3,
//                                 textAlign: "center",
//                                 color: "error.main",
//                                 backgroundColor: "error.lighter",
//                             }}
//                         >
//                             <Typography fontWeight={600}>Camera Unavailable</Typography>
//                             <Typography variant="body2" sx={{ mt: 1 }}>
//                                 {cameraError}
//                             </Typography>
//                         </Box>
//                     ) : (
//                         <Box
//                             sx={{
//                                 position: "relative",
//                                 width: "100%",
//                                 borderRadius: 2,
//                                 overflow: "hidden",
//                                 border: "1px solid",
//                                 borderColor: "divider",
//                                 backgroundColor: "#f5f5f5",
//                             }}
//                         >
//                             <video
//                                 ref={videoRef}
//                                 autoPlay
//                                 playsInline
//                                 muted
//                                 style={{
//                                     width: "100%",
//                                     height: "auto",
//                                     display: "block",
//                                     transform: "scaleX(-1)",
//                                 }}
//                             />
//                             <canvas ref={canvasRef} style={{ display: "none" }} />
//                         </Box>
//                     )}
//                 </DialogContent>
//                 <DialogActions sx={{ px: 3, pb: 3 }}>
//                     <Button
//                         variant="outlined"
//                         onClick={handleCloseCamera}
//                         disabled={isCapturing}
//                         sx={{ textTransform: "none" }}
//                     >
//                         Cancel
//                     </Button>
//                     <Button
//                         variant="contained"
//                         startIcon={
//                             isCapturing ? (
//                                 <CircularProgress size={18} color="inherit" />
//                             ) : (
//                                 <PhotoCameraIcon />
//                             )
//                         }
//                         onClick={handleCapture}
//                         disabled={!!cameraError || isCapturing}
//                         sx={{ textTransform: "none" }}
//                     >
//                         {isCapturing ? "Verifying..." : "Capture"}
//                     </Button>
//                 </DialogActions>
//             </Dialog>
//         </>
//     );
// }


import { useState, useEffect, useRef, useCallback } from "react";
import {
    Button,
    CircularProgress,
    styled,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    IconButton,
} from "@mui/material";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import LogoutIcon from "@mui/icons-material/Logout";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CloseIcon from "@mui/icons-material/Close";
import attendanceService from "../../api/services/attendance.service";
import { toastAPI } from "../../services/toastBridge";
import dayjs from "dayjs";

const formatDate = (date) => dayjs(date).format("YYYY-MM-DD");

function secondsToTime(totalSec) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function timeToSeconds(timeStr) {
    if (!timeStr || timeStr === "00:00:00") return 0;
    const parts = timeStr.split(":").map(Number);
    return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
}

function fileToBase64Raw(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result;
            // Strip data:image/...;base64, prefix if present
            const base64 = result?.includes(",") ? result.split(",")[1] : result;
            resolve(base64 || null);
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
    });
}

function captureMirroredDataUrl(video, canvas, mimeType = "image/jpeg", quality = 0.9) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL(mimeType, quality);
}

function dataUrlToFile(dataUrl, filename) {
    const [header, base64] = dataUrl.split(",");
    const mimeMatch = header.match(/:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], filename, { type: mimeType });
}

function getLocationOnce(timeoutMs = 10000) {
    return new Promise((resolve) => {
        if (!navigator.geolocation) {
            resolve({ latitude: 0, longitude: 0, locationStatus: "failed", locationError: "Geolocation not supported" });
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, locationStatus: "success", locationError: "" }),
            (err) => resolve({ latitude: 0, longitude: 0, locationStatus: "failed", locationError: err.message || "Permission denied" }),
            { timeout: timeoutMs, enableHighAccuracy: true }
        );
    });
}

async function getLocation() {
    // First attempt — 10s timeout
    const first = await getLocationOnce(10000);
    if (first.locationStatus === "success") return first;

    // Retry once — 5s timeout
    const retry = await getLocationOnce(5000);
    return retry;
}

// Styled buttons
const CheckInBtn = styled(Button)({
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    color: "#fff",
    border: "1px solid rgba(16, 185, 129, 0.4)",
    borderRadius: "30px",
    padding: "6px 20px",
    fontWeight: 600,
    textTransform: "none",
    fontSize: "0.85rem",
    "&:hover": { backgroundColor: "rgba(16, 185, 129, 0.35)" },
    "&.Mui-disabled": {
        color: "rgba(255,255,255,0.5)",
        backgroundColor: "rgba(255,255,255,0.08)",
        border: "1px solid rgba(255,255,255,0.1)",
    },
});

const CheckOutBtn = styled(Button)({
    backgroundColor: "rgba(249, 115, 22, 0.2)",
    color: "#fff",
    border: "1px solid rgba(249, 115, 22, 0.4)",
    borderRadius: "30px",
    padding: "6px 20px",
    fontWeight: 600,
    textTransform: "none",
    fontSize: "0.85rem",
    "&:hover": { backgroundColor: "rgba(249, 115, 22, 0.35)" },
});

const DoneBtn = styled(Button)({
    backgroundColor: "rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.6)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "30px",
    padding: "6px 20px",
    fontWeight: 500,
    textTransform: "none",
    fontSize: "0.85rem",
    cursor: "default",
    "&:hover": { backgroundColor: "rgba(255,255,255,0.1)" },
});

export default function AttendanceButton() {
    const [actionState, setActionState] = useState("loading");
    const [todayStatus, setTodayStatus] = useState(null);
    const [elapsedTime, setElapsedTime] = useState("00:00:00");
    const timerRef = useRef(null);

    // Camera state
    const [cameraOpen, setCameraOpen] = useState(false);
    const [cameraError, setCameraError] = useState("");
    const [cameraAction, setCameraAction] = useState("checkin"); // checkin | checkout
    const [isCapturing, setIsCapturing] = useState(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);

    // ── Fetch today's status ──
    const fetchTodayStatus = useCallback(async () => {
        try {
            const today = formatDate(new Date());
            const res = await attendanceService.getUserAttendance({
                fromDate: today,
                toDate: today,
            });

            const records = res?.data || res?.attendance || [];
            const todayRecord = Array.isArray(records)
                ? records.find((r) => r.date === today || formatDate(r.date) === today)
                : null;

            setTodayStatus(todayRecord || null);

            if (!todayRecord || !todayRecord.isCheckedIn) {
                setActionState("checkin");
            } else if (todayRecord.checkOut && todayRecord.checkOut !== "00:00:00") {
                setActionState("done");
                setElapsedTime(todayRecord.totalHours || "00:00:00");
            } else {
                setActionState("checkout");
            }
        } catch {
            setActionState("checkin");
        }
    }, []);

    useEffect(() => {
        fetchTodayStatus();
    }, [fetchTodayStatus]);

    // ── Live timer ──
    useEffect(() => {
        if (actionState !== "checkout" || !todayStatus) {
            if (timerRef.current) clearInterval(timerRef.current);
            return;
        }

        const baseSec = timeToSeconds(todayStatus.totalHours || "00:00:00");
        const checkInTime = todayStatus.checkIn;

        const calcElapsed = () => {
            if (checkInTime && checkInTime !== "00:00:00") {
                const now = dayjs();
                const todayDate = formatDate(new Date());
                const checkInDayjs = dayjs(`${todayDate} ${checkInTime}`, "YYYY-MM-DD HH:mm:ss");
                if (checkInDayjs.isValid()) {
                    const diffSec = now.diff(checkInDayjs, "second");
                    return Math.max(diffSec, baseSec);
                }
            }
            return baseSec;
        };

        setElapsedTime(secondsToTime(calcElapsed()));
        timerRef.current = setInterval(() => {
            setElapsedTime(secondsToTime(calcElapsed()));
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [actionState, todayStatus]);

    // ── Camera start/stop ──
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
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch {
            setCameraError("Unable to access camera. Please allow camera access.");
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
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

    // ── Open camera ──
    const handleOpenCamera = (action) => {
        setCameraError("");
        setCameraAction(action);
        setCameraOpen(true);
    };

    const handleCloseCamera = () => {
        if (isCapturing) return;
        setCameraOpen(false);
    };

    // ── Capture & submit ──
    const handleCapture = async () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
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

        const file = dataUrlToFile(dataUrl, `${cameraAction}-${Date.now()}.jpg`);

        setIsCapturing(true);
        try {
            const isCheckIn = cameraAction === "checkin";
            const locationResult = await getLocation();
            const base64Image = await fileToBase64Raw(file);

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

            // Always call API — never block check-in because of location
            const res = isCheckIn
                ? await attendanceService.userCheckInWithImage(payload)
                : await attendanceService.userCheckOutWithImage(payload);

            if (res?.success) {
                setCameraOpen(false);
                if (locationResult.locationStatus !== "success") {
                    toastAPI.info(isCheckIn ? "Checked in — location not captured" : "Checked out — location not captured");
                } else {
                    toastAPI.success(isCheckIn ? "Checked in successfully!" : "Checked out successfully!");
                }
                await fetchTodayStatus();
            }
        } catch (err) {
            toastAPI.error(err?.response?.data?.message || "Something went wrong!");
        } finally {
            setIsCapturing(false);
        }
    };

    // ── Render ──
    if (actionState === "loading") {
        return (
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                <CircularProgress size={18} sx={{ color: "rgba(255,255,255,0.5)" }} />
            </Box>
        );
    }

    return (
        <>
            {/* Action Button */}
            {actionState === "checkin" && (
                <CheckInBtn
                    onClick={() => handleOpenCamera("checkin")}
                    startIcon={
                        <FiberManualRecordIcon
                            sx={{
                                fontSize: 10,
                                animation: "pulse 1.5s ease-in-out infinite",
                                "@keyframes pulse": {
                                    "0%, 100%": { opacity: 1, transform: "scale(1)" },
                                    "50%": { opacity: 0.5, transform: "scale(1.3)" },
                                },
                            }}
                        />
                    }
                >
                    Check In
                </CheckInBtn>
            )}

            {actionState === "checkout" && (
                <CheckOutBtn
                    onClick={() => handleOpenCamera("checkout")}
                    startIcon={<LogoutIcon sx={{ fontSize: 18 }} />}
                >
                    Check Out • {elapsedTime}
                </CheckOutBtn>
            )}

            {actionState === "done" && (() => {
                const totalHours = todayStatus?.totalHours || elapsedTime;
                const parts = totalHours.split(":").map(Number);
                const friendlyTime = `${parts[0] || 0}h ${parts[1] || 0}m`;
                return (
                    <DoneBtn
                        disableRipple
                        startIcon={<CheckCircleOutlineIcon sx={{ fontSize: 18 }} />}
                    >
                        Checked Out ({friendlyTime})
                    </DoneBtn>
                );
            })()}

            {/* Camera Dialog */}
            <Dialog
                open={cameraOpen}
                onClose={handleCloseCamera}
                maxWidth="sm"
                fullWidth
                sx={{
                    "& .MuiDialog-paper": {
                        borderRadius: 2,
                        boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    <Typography variant="h6" fontWeight={600}>
                        {cameraAction === "checkin" ? "Check In" : "Check Out"} — Capture Image
                    </Typography>
                    <IconButton onClick={handleCloseCamera} disabled={isCapturing}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    {cameraError ? (
                        <Box
                            sx={{
                                border: "1px dashed",
                                borderColor: "error.light",
                                borderRadius: 2,
                                p: 3,
                                textAlign: "center",
                                color: "error.main",
                                backgroundColor: "error.lighter",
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
                                border: "1px solid",
                                borderColor: "divider",
                                backgroundColor: "#f5f5f5",
                            }}
                        >
                            <video
                                ref={videoRef}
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
                            <canvas ref={canvasRef} style={{ display: "none" }} />
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3 }}>
                    <Button
                        variant="outlined"
                        onClick={handleCloseCamera}
                        disabled={isCapturing}
                        sx={{ textTransform: "none" }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={
                            isCapturing ? (
                                <CircularProgress size={18} color="inherit" />
                            ) : (
                                <PhotoCameraIcon />
                            )
                        }
                        onClick={handleCapture}
                        disabled={!!cameraError || isCapturing}
                        sx={{ textTransform: "none" }}
                    >
                        {isCapturing ? "Verifying..." : "Capture"}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}

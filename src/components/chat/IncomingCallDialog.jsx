// // import { Avatar, Box, IconButton, Typography } from "@mui/material";
// // import CallIcon from "@mui/icons-material/Call";
// // import CallEndIcon from "@mui/icons-material/CallEnd";
// // import VideocamIcon from "@mui/icons-material/Videocam";

// // export default function IncomingCallDialog({
// //     open,
// //     callerName,
// //     callerPhoto,
// //     callType,
// //     isGroup,
// //     onAccept,
// //     onReject,
// // }) {
// //     if (!open) return null;

// //     return (
// //         <Box
// //             sx={{
// //                 position: "fixed",
// //                 top: 0,
// //                 left: 0,
// //                 right: 0,
// //                 bottom: 0,
// //                 zIndex: 9999,
// //                 display: "flex",
// //                 alignItems: "center",
// //                 justifyContent: "center",
// //                 backgroundColor: "rgba(0,0,0,0.7)",
// //                 backdropFilter: "blur(8px)",
// //             }}
// //         >
// //             <Box
// //                 sx={{
// //                     width: 340,
// //                     borderRadius: 4,
// //                     background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
// //                     p: 4,
// //                     display: "flex",
// //                     flexDirection: "column",
// //                     alignItems: "center",
// //                     gap: 2.5,
// //                     boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
// //                 }}
// //             >
// //                 {/* Pulsing avatar */}
// //                 <Box
// //                     sx={{
// //                         position: "relative",
// //                         "&::before": {
// //                             content: '""',
// //                             position: "absolute",
// //                             inset: -8,
// //                             borderRadius: "50%",
// //                             border: "2px solid rgba(99,102,241,0.4)",
// //                             animation: "callPulse 1.5s ease-in-out infinite",
// //                         },
// //                         "&::after": {
// //                             content: '""',
// //                             position: "absolute",
// //                             inset: -16,
// //                             borderRadius: "50%",
// //                             border: "2px solid rgba(99,102,241,0.2)",
// //                             animation: "callPulse 1.5s ease-in-out infinite 0.3s",
// //                         },
// //                         "@keyframes callPulse": {
// //                             "0%": { transform: "scale(1)", opacity: 1 },
// //                             "100%": { transform: "scale(1.3)", opacity: 0 },
// //                         },
// //                     }}
// //                 >
// //                     <Avatar
// //                         src={callerPhoto || undefined}
// //                         sx={{
// //                             width: 80,
// //                             height: 80,
// //                             fontSize: 32,
// //                             fontWeight: 700,
// //                             bgcolor: "#6366f1",
// //                             color: "#fff",
// //                         }}
// //                     >
// //                         {(callerName || "U")[0]?.toUpperCase()}
// //                     </Avatar>
// //                 </Box>

// //                 <Box sx={{ textAlign: "center" }}>
// //                     <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem" }}>
// //                         {callerName || "Unknown"}
// //                     </Typography>
// //                     <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.85rem", mt: 0.5 }}>
// //                         {isGroup ? "Group" : "Incoming"} {callType === "video" ? "Video" : "Audio"} Call...
// //                     </Typography>
// //                 </Box>

// //                 <Box sx={{ display: "flex", gap: 4, mt: 1 }}>
// //                     {/* Reject */}
// //                     <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
// //                         <IconButton
// //                             onClick={onReject}
// //                             sx={{
// //                                 width: 56,
// //                                 height: 56,
// //                                 backgroundColor: "#ef4444",
// //                                 color: "#fff",
// //                                 "&:hover": { backgroundColor: "#dc2626" },
// //                             }}
// //                         >
// //                             <CallEndIcon />
// //                         </IconButton>
// //                         <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>
// //                             Decline
// //                         </Typography>
// //                     </Box>

// //                     {/* Accept */}
// //                     <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
// //                         <IconButton
// //                             onClick={onAccept}
// //                             sx={{
// //                                 width: 56,
// //                                 height: 56,
// //                                 backgroundColor: "#22c55e",
// //                                 color: "#fff",
// //                                 "&:hover": { backgroundColor: "#16a34a" },
// //                             }}
// //                         >
// //                             {callType === "video" ? <VideocamIcon /> : <CallIcon />}
// //                         </IconButton>
// //                         <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>
// //                             Accept
// //                         </Typography>
// //                     </Box>
// //                 </Box>
// //             </Box>
// //         </Box>
// //     );
// // }


// import { Avatar, Box, IconButton, Typography } from "@mui/material";
// import CallIcon from "@mui/icons-material/Call";
// import CallEndIcon from "@mui/icons-material/CallEnd";
// import VideocamIcon from "@mui/icons-material/Videocam";
// import { useEffect, useRef } from "react";

// const RINGTONE_SRC = "/Sound1.wav";

// export default function IncomingCallDialog({
//     open,
//     callerName,
//     callerPhoto,
//     callType,
//     isGroup,
//     onAccept,
//     onReject,
// }) {
//     const audioRef = useRef(null);

//     // Play ringtone when dialog opens, stop when closed
//     useEffect(() => {
//         if (!open) {
//             if (audioRef.current) {
//                 audioRef.current.pause();
//                 audioRef.current.currentTime = 0;
//             }
//             return;
//         }

//         try {
//             if (!audioRef.current) {
//                 audioRef.current = new Audio(RINGTONE_SRC);
//                 audioRef.current.loop = true;
//                 audioRef.current.volume = 0.8;
//             }
//             audioRef.current.currentTime = 0;
//             audioRef.current.play().catch(() => {
//                 // Browser may block autoplay — user gesture will unmute
//             });
//         } catch {
//             // Ignore audio errors
//         }

//         return () => {
//             if (audioRef.current) {
//                 audioRef.current.pause();
//                 audioRef.current.currentTime = 0;
//             }
//         };
//     }, [open]);

//     // Stop ringtone on accept/reject
//     const handleAccept = () => {
//         if (audioRef.current) {
//             audioRef.current.pause();
//             audioRef.current.currentTime = 0;
//         }
//         onAccept?.();
//     };

//     const handleReject = () => {
//         if (audioRef.current) {
//             audioRef.current.pause();
//             audioRef.current.currentTime = 0;
//         }
//         onReject?.();
//     };

//     if (!open) return null;

//     return (
//         <Box
//             sx={{
//                 position: "fixed",
//                 top: 0,
//                 left: 0,
//                 right: 0,
//                 bottom: 0,
//                 zIndex: 10000,
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor: "rgba(0,0,0,0.7)",
//                 backdropFilter: "blur(8px)",
//             }}
//         >
//             <Box
//                 sx={{
//                     width: 340,
//                     borderRadius: 4,
//                     background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
//                     p: 4,
//                     display: "flex",
//                     flexDirection: "column",
//                     alignItems: "center",
//                     gap: 2.5,
//                     boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
//                 }}
//             >
//                 {/* Pulsing avatar */}
//                 <Box
//                     sx={{
//                         position: "relative",
//                         "&::before": {
//                             content: '""',
//                             position: "absolute",
//                             inset: -8,
//                             borderRadius: "50%",
//                             border: "2px solid rgba(99,102,241,0.4)",
//                             animation: "callPulse 1.5s ease-in-out infinite",
//                         },
//                         "&::after": {
//                             content: '""',
//                             position: "absolute",
//                             inset: -16,
//                             borderRadius: "50%",
//                             border: "2px solid rgba(99,102,241,0.2)",
//                             animation: "callPulse 1.5s ease-in-out infinite 0.3s",
//                         },
//                         "@keyframes callPulse": {
//                             "0%": { transform: "scale(1)", opacity: 1 },
//                             "100%": { transform: "scale(1.3)", opacity: 0 },
//                         },
//                     }}
//                 >
//                     <Avatar
//                         src={callerPhoto || undefined}
//                         sx={{
//                             width: 80,
//                             height: 80,
//                             fontSize: 32,
//                             fontWeight: 700,
//                             bgcolor: "#6366f1",
//                             color: "#fff",
//                         }}
//                     >
//                         {(callerName || "U")[0]?.toUpperCase()}
//                     </Avatar>
//                 </Box>

//                 <Box sx={{ textAlign: "center" }}>
//                     <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem" }}>
//                         {callerName || "Unknown"}
//                     </Typography>
//                     <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.85rem", mt: 0.5 }}>
//                         {isGroup ? "Group" : "Incoming"} {callType === "video" ? "Video" : "Audio"} Call...
//                     </Typography>
//                 </Box>

//                 <Box sx={{ display: "flex", gap: 4, mt: 1 }}>
//                     {/* Reject */}
//                     <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
//                         <IconButton
//                             onClick={handleReject}
//                             sx={{
//                                 width: 56,
//                                 height: 56,
//                                 backgroundColor: "#ef4444",
//                                 color: "#fff",
//                                 "&:hover": { backgroundColor: "#dc2626" },
//                             }}
//                         >
//                             <CallEndIcon />
//                         </IconButton>
//                         <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>
//                             Decline
//                         </Typography>
//                     </Box>

//                     {/* Accept */}
//                     <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
//                         <IconButton
//                             onClick={handleAccept}
//                             sx={{
//                                 width: 56,
//                                 height: 56,
//                                 backgroundColor: "#22c55e",
//                                 color: "#fff",
//                                 "&:hover": { backgroundColor: "#16a34a" },
//                             }}
//                         >
//                             {callType === "video" ? <VideocamIcon /> : <CallIcon />}
//                         </IconButton>
//                         <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>
//                             Accept
//                         </Typography>
//                     </Box>
//                 </Box>
//             </Box>
//         </Box>
//     );
// }






import { Avatar, Box, IconButton, Typography } from "@mui/material";
import CallIcon from "@mui/icons-material/Call";
import CallEndIcon from "@mui/icons-material/CallEnd";
import VideocamIcon from "@mui/icons-material/Videocam";
import { useEffect, useRef } from "react";

const RINGTONE_SRC = import.meta.env.VITE_RINGTONE_SRC || "/Sound1.wav";

export default function IncomingCallDialog({
    open,
    callerName,
    callerPhoto,
    callType,
    isGroup,
    onAccept,
    onReject,
}) {
    const audioRef = useRef(null);

    // Play ringtone when dialog opens, stop when closed
    useEffect(() => {
        if (!open) {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }
            return;
        }

        try {
            if (!audioRef.current) {
                audioRef.current = new Audio(RINGTONE_SRC);
                audioRef.current.loop = true;
                audioRef.current.volume = 0.8;
            }
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {
                // Browser may block autoplay — user gesture will unmute
            });
        } catch {
            // Ignore audio errors
        }

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }
        };
    }, [open]);

    // Stop ringtone on accept/reject
    const handleAccept = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
        onAccept?.();
    };

    const handleReject = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
        onReject?.();
    };

    if (!open) return null;

    return (
        <Box
            sx={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 10000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(0,0,0,0.7)",
                backdropFilter: "blur(8px)",
            }}
        >
            <Box
                sx={{
                    width: 340,
                    borderRadius: 4,
                    background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
                    p: 4,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2.5,
                    boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
                }}
            >
                {/* Pulsing avatar */}
                <Box
                    sx={{
                        position: "relative",
                        "&::before": {
                            content: '""',
                            position: "absolute",
                            inset: -8,
                            borderRadius: "50%",
                            border: "2px solid rgba(99,102,241,0.4)",
                            animation: "callPulse 1.5s ease-in-out infinite",
                        },
                        "&::after": {
                            content: '""',
                            position: "absolute",
                            inset: -16,
                            borderRadius: "50%",
                            border: "2px solid rgba(99,102,241,0.2)",
                            animation: "callPulse 1.5s ease-in-out infinite 0.3s",
                        },
                        "@keyframes callPulse": {
                            "0%": { transform: "scale(1)", opacity: 1 },
                            "100%": { transform: "scale(1.3)", opacity: 0 },
                        },
                    }}
                >
                    <Avatar
                        src={callerPhoto || undefined}
                        sx={{
                            width: 80,
                            height: 80,
                            fontSize: 32,
                            fontWeight: 700,
                            bgcolor: "#6366f1",
                            color: "#fff",
                        }}
                    >
                        {(callerName || "U")[0]?.toUpperCase()}
                    </Avatar>
                </Box>

                <Box sx={{ textAlign: "center" }}>
                    <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem" }}>
                        {callerName || "Unknown"}
                    </Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.85rem", mt: 0.5 }}>
                        {isGroup ? "Group" : "Incoming"} {callType === "video" ? "Video" : "Audio"} Call...
                    </Typography>
                </Box>

                <Box sx={{ display: "flex", gap: 4, mt: 1 }}>
                    {/* Reject */}
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
                        <IconButton
                            onClick={handleReject}
                            sx={{
                                width: 56,
                                height: 56,
                                backgroundColor: "#ef4444",
                                color: "#fff",
                                "&:hover": { backgroundColor: "#dc2626" },
                            }}
                        >
                            <CallEndIcon />
                        </IconButton>
                        <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>
                            Decline
                        </Typography>
                    </Box>

                    {/* Accept */}
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
                        <IconButton
                            onClick={handleAccept}
                            sx={{
                                width: 56,
                                height: 56,
                                backgroundColor: "#22c55e",
                                color: "#fff",
                                "&:hover": { backgroundColor: "#16a34a" },
                            }}
                        >
                            {callType === "video" ? <VideocamIcon /> : <CallIcon />}
                        </IconButton>
                        <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem" }}>
                            Accept
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

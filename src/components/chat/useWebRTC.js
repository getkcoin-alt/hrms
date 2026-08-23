


// import { useCallback, useEffect, useRef, useState } from "react";
// import socket from "../../socket";

// // ICE server config — reads TURN credentials from env if available,
// // falls back to STUN-only (works for most direct connections).
// // To enable TURN relay, set VITE_TURN_URL, VITE_TURN_USERNAME, VITE_TURN_CREDENTIAL in .env
// const ICE_SERVERS = {
//     iceServers: [
//         { urls: "stun:stun.l.google.com:19302" },
//         { urls: "stun:stun1.l.google.com:19302" },
//         // TURN relay — required for users behind strict NATs/firewalls
//         ...(import.meta.env.VITE_TURN_URL
//             ? [{
//                 urls: import.meta.env.VITE_TURN_URL,
//                 username: import.meta.env.VITE_TURN_USERNAME || "",
//                 credential: import.meta.env.VITE_TURN_CREDENTIAL || "",
//             }]
//             : []),
//     ],
//     iceCandidatePoolSize: 10,
// };

// /**
//  * useWebRTC — manages WebRTC peer connections for 1-on-1 and group calls.
//  *
//  * Returns:
//  *  localStream, remoteStreams, callState,
//  *  startCall, acceptCall, rejectCall, endCall,
//  *  toggleMute, toggleCamera,
//  *  joinGroupCall, leaveGroupCall
//  */
// export default function useWebRTC(loggedInUserId) {
//     const [callState, setCallState] = useState("idle");
//     // idle | calling | incoming | connected | ended
//     const [callType, setCallType] = useState(null); // "audio" | "video"
//     const [callPartner, setCallPartner] = useState(null); // { userId, userName }
//     const [callConversationId, setCallConversationId] = useState(null);
//     const [isGroupCall, setIsGroupCall] = useState(false);
//     const [localStream, setLocalStream] = useState(null);
//     const [remoteStreams, setRemoteStreams] = useState({}); // { peerId: MediaStream }
//     const [isMuted, setIsMuted] = useState(false);
//     const [isCameraOff, setIsCameraOff] = useState(false);
//     const [groupParticipants, setGroupParticipants] = useState([]);
//     const [isScreenSharing, setIsScreenSharing] = useState(false);
//     const [isRecording, setIsRecording] = useState(false);
//     const [screenShareUser, setScreenShareUser] = useState(null);
//     const [pendingMeetingCode, setPendingMeetingCode] = useState(null);
//     const [connectionStatus, setConnectionStatus] = useState("stable"); // "stable" | "reconnecting" | "failed"
//     const [remoteMediaStates, setRemoteMediaStates] = useState({}); // { peerId: { isMuted, isCameraOff } }
//     const [isHandRaised, setIsHandRaised] = useState(false);
//     const [raisedHands, setRaisedHands] = useState({}); // { peerId: userName }
//     const [connectionQuality, setConnectionQuality] = useState("good"); // "good" | "fair" | "poor"
//     const [mediaError, setMediaError] = useState(null); // null or error message string

//     const peerConnectionsRef = useRef({}); // { peerId: RTCPeerConnection }
//     const localStreamRef = useRef(null);
//     const callStateRef = useRef("idle");
//     const callConversationIdRef = useRef(null);
//     const remoteStreamsRef = useRef({});
//     const screenStreamRef = useRef(null);
//     const mediaRecorderRef = useRef(null);
//     const recordedChunksRef = useRef([]);
//     const audioContextRef = useRef(null);
//     const originalVideoTrackRef = useRef(null);

//     // Keep refs in sync
//     useEffect(() => { callStateRef.current = callState; }, [callState]);
//     useEffect(() => { callConversationIdRef.current = callConversationId; }, [callConversationId]);
//     useEffect(() => { remoteStreamsRef.current = remoteStreams; }, [remoteStreams]);

//     // Cleanup streams
//     const stopLocalStream = useCallback(() => {
//         if (localStreamRef.current) {
//             localStreamRef.current.getTracks().forEach((t) => t.stop());
//             localStreamRef.current = null;
//             setLocalStream(null);
//         }
//     }, []);

//     const closePeerConnection = useCallback((peerId) => {
//         const pc = peerConnectionsRef.current[peerId];
//         if (pc) {
//             pc.close();
//             delete peerConnectionsRef.current[peerId];
//         }
//         // Stop remote stream tracks to free resources
//         const stream = remoteStreamsRef.current[peerId];
//         if (stream) {
//             stream.getTracks().forEach((t) => t.stop());
//         }
//         setRemoteStreams((prev) => {
//             const next = { ...prev };
//             delete next[peerId];
//             return next;
//         });
//     }, []);

//     const closeAllPeerConnections = useCallback(() => {
//         Object.keys(peerConnectionsRef.current).forEach((peerId) => {
//             peerConnectionsRef.current[peerId]?.close();
//         });
//         peerConnectionsRef.current = {};
//         // Stop all remote stream tracks to free resources
//         Object.values(remoteStreamsRef.current || {}).forEach((stream) => {
//             if (stream) stream.getTracks().forEach((t) => t.stop());
//         });
//         setRemoteStreams({});
//     }, []);

//     const resetCallState = useCallback(() => {
//         closeAllPeerConnections();
//         stopLocalStream();
//         setCallState("idle");
//         setCallType(null);
//         setCallPartner(null);
//         setCallConversationId(null);
//         setIsGroupCall(false);
//         setIsMuted(false);
//         setIsCameraOff(false);
//         setGroupParticipants([]);
//         setRemoteMediaStates({});
//         setIsHandRaised(false);
//         setRaisedHands({});
//         setConnectionQuality("good");
//         setMediaError(null);
//     }, [closeAllPeerConnections, stopLocalStream]);

//     // Get user media
//     const getMedia = useCallback(async (type) => {
//         setMediaError(null);
//         const constraints = {
//             audio: true,
//             video: type === "video" ? { width: 640, height: 480 } : false,
//         };
//         try {
//             const stream = await navigator.mediaDevices.getUserMedia(constraints);
//             localStreamRef.current = stream;
//             setLocalStream(stream);
//             return stream;
//         } catch (err) {
//             let message = "Could not access microphone or camera.";
//             if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
//                 message = "Camera/microphone permission denied. Please allow access in your browser settings.";
//             } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
//                 message = "No camera or microphone found on this device.";
//             } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
//                 message = "Camera or microphone is already in use by another application.";
//             } else if (err.name === "OverconstrainedError") {
//                 message = "Camera does not meet the required constraints.";
//             }
//             setMediaError(message);
//             throw err; // Re-throw so callers still catch and resetCallState
//         }
//     }, []);

//     // Create a peer connection to a specific peer
//     const createPeerConnection = useCallback((peerId, stream, isGroup = false) => {
//         const pc = new RTCPeerConnection(ICE_SERVERS);
//         peerConnectionsRef.current[peerId] = pc;

//         // Add local tracks
//         if (stream) {
//             stream.getTracks().forEach((track) => pc.addTrack(track, stream));
//         }

//         // Handle remote tracks
//         pc.ontrack = (event) => {
//             const remoteStream = event.streams[0];
//             if (remoteStream) {
//                 setRemoteStreams((prev) => ({ ...prev, [peerId]: remoteStream }));
//             }
//         };

//         // ICE candidates - use ref to avoid stale closure
//         pc.onicecandidate = (event) => {
//             if (event.candidate) {
//                 const eventName = isGroup ? "group-ice-candidate" : "ice-candidate";
//                 socket.emit(eventName, {
//                     to: peerId,
//                     candidate: event.candidate,
//                     conversationId: callConversationIdRef.current,
//                 });
//             }
//         };

//         pc.onconnectionstatechange = () => {
//             const state = pc.connectionState;
//             if (state === "connected") {
//                 setConnectionStatus("stable");
//             } else if (state === "disconnected") {
//                 // Peer temporarily lost — show reconnecting, wait before giving up
//                 setConnectionStatus("reconnecting");
//                 setTimeout(() => {
//                     // If still disconnected after 10s, treat as failed
//                     if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
//                         setConnectionStatus("failed");
//                         closePeerConnection(peerId);
//                         if (!isGroup && callStateRef.current === "connected") {
//                             resetCallState();
//                         }
//                     }
//                 }, 10000);
//             } else if (state === "failed") {
//                 setConnectionStatus("failed");
//                 closePeerConnection(peerId);
//                 if (!isGroup && callStateRef.current === "connected") {
//                     resetCallState();
//                 }
//             }
//         };

//         return pc;
//     }, [closePeerConnection, resetCallState]);

//     /* ======================== 1-ON-1 CALLS ======================== */

//     const startCall = useCallback(async (partnerId, partnerName, type, conversationId) => {
//         try {
//             setCallState("calling");
//             setCallType(type);
//             setCallPartner({ userId: partnerId, userName: partnerName });
//             setCallConversationId(conversationId);
//             setIsGroupCall(false);

//             const stream = await getMedia(type);

//             socket.emit("call-user", { to: partnerId, type, conversationId });

//             // Create peer connection — offer will be sent when call is accepted
//             createPeerConnection(partnerId, stream, false);
//         } catch (err) {
//             console.error("Failed to start call:", err);
//             resetCallState();
//         }
//     }, [createPeerConnection, getMedia, resetCallState]);

//     const acceptCall = useCallback(async () => {
//         if (!callPartner?.userId) return;
//         try {
//             const stream = await getMedia(callType);
//             createPeerConnection(callPartner.userId, stream, false);

//             setCallState("connected");

//             socket.emit("accept-call", { to: callPartner.userId });
//         } catch (err) {
//             console.error("Failed to accept call:", err);
//             resetCallState();
//         }
//     }, [callPartner?.userId, callType, createPeerConnection, getMedia, resetCallState]);

//     const rejectCall = useCallback(() => {
//         if (callPartner?.userId) {
//             socket.emit("reject-call", { to: callPartner.userId });
//         }
//         resetCallState();
//     }, [callPartner?.userId, resetCallState]);

//     const endCall = useCallback(() => {
//         if (isGroupCall && callConversationId) {
//             socket.emit("group-call-leave", { conversationId: callConversationId });
//             socket.emit("group-call-end", { conversationId: callConversationId });
//         } else if (callPartner?.userId) {
//             socket.emit("end-call", { to: callPartner.userId });
//         }
//         resetCallState();
//     }, [callConversationId, callPartner?.userId, isGroupCall, resetCallState]);

//     /* ======================== GROUP CALLS ======================== */

//     const startGroupCall = useCallback(async (conversationId, type) => {
//         try {
//             setCallState("connected");
//             setCallType(type);
//             setCallConversationId(conversationId);
//             setIsGroupCall(true);
//             setCallPartner(null);

//             await getMedia(type);

//             socket.emit("group-call-start", { conversationId, type });
//             socket.emit("group-call-join", { conversationId });
//         } catch (err) {
//             console.error("Failed to start group call:", err);
//             resetCallState();
//         }
//     }, [getMedia, resetCallState]);

//     const joinGroupCall = useCallback(async (conversationId, type) => {
//         try {
//             setCallState("connected");
//             setCallType(type);
//             setCallConversationId(conversationId);
//             setIsGroupCall(true);
//             setCallPartner(null);

//             await getMedia(type);

//             socket.emit("group-call-join", { conversationId });
//         } catch (err) {
//             console.error("Failed to join group call:", err);
//             resetCallState();
//         }
//     }, [getMedia, resetCallState]);

//     /* ======================== MEDIA CONTROLS ======================== */

//     const toggleMute = useCallback(() => {
//         if (!localStreamRef.current) return;
//         localStreamRef.current.getAudioTracks().forEach((track) => {
//             track.enabled = !track.enabled;
//         });
//         setIsMuted((prev) => {
//             const nextMuted = !prev;
//             if (socket.connected) {
//                 socket.emit("media-state-change", {
//                     conversationId: callConversationIdRef.current,
//                     isMuted: nextMuted,
//                     isCameraOff: isCameraOff,
//                 });
//             }
//             return nextMuted;
//         });
//     }, [isCameraOff]);

//     const toggleCamera = useCallback(() => {
//         if (!localStreamRef.current) return;
//         localStreamRef.current.getVideoTracks().forEach((track) => {
//             track.enabled = !track.enabled;
//         });
//         setIsCameraOff((prev) => {
//             const nextCamOff = !prev;
//             if (socket.connected) {
//                 socket.emit("media-state-change", {
//                     conversationId: callConversationIdRef.current,
//                     isMuted: isMuted,
//                     isCameraOff: nextCamOff,
//                 });
//             }
//             return nextCamOff;
//         });
//     }, [isMuted]);

//     /* ======================== SCREEN SHARING ======================== */

//     const startScreenShare = useCallback(async () => {
//         setMediaError(null);
//         try {
//             let screenStream;
//             try {
//                 // Try with system audio first
//                 screenStream = await navigator.mediaDevices.getDisplayMedia({
//                     video: true,
//                     audio: true,
//                 });
//             } catch (innerErr) {
//                 // If user canceled, don't retry — propagate the error
//                 if (innerErr.name === "NotAllowedError" || innerErr.name === "AbortError") {
//                     throw innerErr;
//                 }
//                 // Fallback without audio (some browsers don't support audio capture)
//                 screenStream = await navigator.mediaDevices.getDisplayMedia({
//                     video: true,
//                     audio: false,
//                 });
//             }
//             screenStreamRef.current = screenStream;
//             const screenTrack = screenStream.getVideoTracks()[0];

//             // Save original camera track to restore later
//             const localStream = localStreamRef.current;
//             if (localStream) {
//                 const originalTrack = localStream.getVideoTracks()[0];
//                 originalVideoTrackRef.current = originalTrack || null;
//             }

//             // Replace video track on all peer connections
//             Object.values(peerConnectionsRef.current).forEach((pc) => {
//                 const sender = pc.getSenders().find((s) => s.track?.kind === "video");
//                 if (sender) {
//                     sender.replaceTrack(screenTrack);
//                 }
//             });

//             setIsScreenSharing(true);

//             // Notify others
//             const convId = callConversationIdRef.current;
//             if (socket.connected && convId) {
//                 socket.emit("screen-share-start", { conversationId: convId });
//             }

//             // Auto-stop when user clicks browser's "Stop sharing"
//             screenTrack.onended = () => {
//                 stopScreenShare();
//             };
//         } catch (err) {
//             if (err.name === "NotAllowedError" || err.name === "AbortError") {
//                 // User canceled — not an error, just do nothing
//                 return;
//             }
//             setMediaError("Failed to share screen. Please try again.");
//             console.error("Failed to start screen share:", err);
//         }
//     }, []);

//     const stopScreenShare = useCallback(() => {
//         // Stop screen stream tracks
//         if (screenStreamRef.current) {
//             screenStreamRef.current.getTracks().forEach((t) => t.stop());
//             screenStreamRef.current = null;
//         }

//         // Restore original camera track on all peer connections
//         const originalTrack = originalVideoTrackRef.current;
//         if (originalTrack) {
//             Object.values(peerConnectionsRef.current).forEach((pc) => {
//                 const sender = pc.getSenders().find((s) => s.track?.kind === "video");
//                 if (sender) {
//                     sender.replaceTrack(originalTrack);
//                 }
//             });
//             originalVideoTrackRef.current = null;
//         }

//         setIsScreenSharing(false);

//         const convId = callConversationIdRef.current;
//         if (socket.connected && convId) {
//             socket.emit("screen-share-stop", { conversationId: convId });
//         }
//     }, []);

//     const toggleScreenShare = useCallback(() => {
//         if (isScreenSharing) {
//             stopScreenShare();
//         } else {
//             startScreenShare();
//         }
//     }, [isScreenSharing, startScreenShare, stopScreenShare]);

//     /* ======================== HAND RAISE ======================== */

//     const toggleHandRaise = useCallback(() => {
//         setIsHandRaised((prev) => {
//             const next = !prev;
//             if (socket.connected) {
//                 socket.emit("hand-raise", {
//                     conversationId: callConversationIdRef.current,
//                     raised: next,
//                 });
//             }
//             return next;
//         });
//     }, []);

//     /* ======================== RECORDING ======================== */

//     const startRecording = useCallback(() => {
//         try {
//             // Close any lingering AudioContext from a previous recording
//             if (audioContextRef.current) {
//                 audioContextRef.current.close().catch(() => { });
//                 audioContextRef.current = null;
//             }

//             // Combine all streams (local + remotes) into one for recording
//             const audioCtx = new AudioContext();
//             audioContextRef.current = audioCtx;
//             const destination = audioCtx.createMediaStreamDestination();

//             // Add local audio
//             const localStream = localStreamRef.current;
//             if (localStream) {
//                 localStream.getAudioTracks().forEach((track) => {
//                     if (track.enabled) {
//                         const source = audioCtx.createMediaStreamSource(new MediaStream([track]));
//                         source.connect(destination);
//                     }
//                 });
//             }

//             // Add remote audio (use ref for current streams)
//             Object.values(remoteStreamsRef.current || {}).forEach((stream) => {
//                 if (stream) {
//                     stream.getAudioTracks().forEach((track) => {
//                         const source = audioCtx.createMediaStreamSource(new MediaStream([track]));
//                         source.connect(destination);
//                     });
//                 }
//             });

//             // Combine video (local or screen) + mixed audio
//             const videoTrack = screenStreamRef.current?.getVideoTracks()[0]
//                 || localStreamRef.current?.getVideoTracks()[0];

//             const tracks = [...destination.stream.getAudioTracks()];
//             if (videoTrack) tracks.push(videoTrack);

//             const combinedStream = new MediaStream(tracks);

//             const mimeType = tracks.some((t) => t.kind === "video")
//                 ? (MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm")
//                 : (MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm");

//             const recorder = new MediaRecorder(combinedStream, { mimeType });

//             recordedChunksRef.current = [];

//             recorder.ondataavailable = (e) => {
//                 if (e.data.size > 0) {
//                     recordedChunksRef.current.push(e.data);
//                 }
//             };

//             const recordingStartTime = Date.now();
//             recorder.onstop = () => {
//                 const isVideo = mimeType.startsWith("video/");
//                 const ext = "webm";
//                 const blob = new Blob(recordedChunksRef.current, { type: mimeType });
//                 const url = URL.createObjectURL(blob);
//                 const a = document.createElement("a");
//                 a.href = url;
//                 const dateStr = new Date().toISOString().slice(0, 16).replace("T", "_").replace(/:/g, "-");
//                 const filename = `recording-${dateStr}.${ext}`;
//                 a.download = filename;
//                 a.click();
//                 URL.revokeObjectURL(url);
//                 recordedChunksRef.current = [];

//                 // Save recording metadata to localStorage
//                 try {
//                     const durationSec = Math.round((Date.now() - recordingStartTime) / 1000);
//                     const entry = {
//                         filename,
//                         date: new Date().toISOString(),
//                         duration: durationSec,
//                         type: isVideo ? "video" : "audio",
//                         sizeMB: (blob.size / (1024 * 1024)).toFixed(2),
//                     };
//                     const history = JSON.parse(localStorage.getItem("hrvico_recordings") || "[]");
//                     history.unshift(entry);
//                     localStorage.setItem("hrvico_recordings", JSON.stringify(history.slice(0, 50)));
//                 } catch { /* ignore storage errors */ }
//             };

//             recorder.start(1000); // collect data every second
//             mediaRecorderRef.current = recorder;
//             setIsRecording(true);
//         } catch (err) {
//             console.error("Failed to start recording:", err);
//         }
//     }, []);

//     const stopRecording = useCallback(() => {
//         if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
//             mediaRecorderRef.current.stop();
//             mediaRecorderRef.current = null;
//         }
//         // Close AudioContext to free resources
//         if (audioContextRef.current) {
//             audioContextRef.current.close().catch(() => { });
//             audioContextRef.current = null;
//         }
//         setIsRecording(false);
//     }, []);

//     const toggleRecording = useCallback(() => {
//         if (isRecording) {
//             stopRecording();
//         } else {
//             startRecording();
//         }
//     }, [isRecording, startRecording, stopRecording]);

//     /* ======================== SOCKET LISTENERS ======================== */

//     useEffect(() => {
//         if (!loggedInUserId) return;

//         // --- 1-on-1 call events ---

//         const onIncomingCall = ({ from, fromName, type, conversationId }) => {
//             if (callStateRef.current !== "idle") return; // busy
//             setCallState("incoming");
//             setCallType(type);
//             setCallPartner({ userId: from, userName: fromName });
//             setCallConversationId(conversationId);
//             setIsGroupCall(false);
//         };

//         const onCallAccepted = async ({ from }) => {
//             setCallState("connected");
//             // Now create and send offer
//             const pc = peerConnectionsRef.current[from];
//             if (!pc) return;
//             try {
//                 const offer = await pc.createOffer();
//                 await pc.setLocalDescription(offer);
//                 socket.emit("offer", { to: from, offer });
//             } catch (err) {
//                 console.error("Failed to create offer:", err);
//             }
//         };

//         const onCallRejected = () => {
//             resetCallState();
//         };

//         const onCallEnded = () => {
//             resetCallState();
//         };

//         const onOffer = async ({ offer, from }) => {
//             let pc = peerConnectionsRef.current[from];
//             if (!pc) {
//                 pc = createPeerConnection(from, localStreamRef.current, false);
//             }
//             try {
//                 await pc.setRemoteDescription(offer);
//                 const answer = await pc.createAnswer();
//                 await pc.setLocalDescription(answer);
//                 socket.emit("answer", { to: from, answer });
//             } catch (err) {
//                 console.error("Failed to handle offer:", err);
//             }
//         };

//         const onAnswer = async ({ answer, from }) => {
//             const pc = peerConnectionsRef.current[from];
//             if (!pc) return;
//             try {
//                 await pc.setRemoteDescription(answer);
//             } catch (err) {
//                 console.error("Failed to handle answer:", err);
//             }
//         };

//         const onIceCandidate = async ({ candidate, from }) => {
//             const pc = peerConnectionsRef.current[from];
//             if (!pc) return;
//             try {
//                 await pc.addIceCandidate(candidate);
//             } catch (err) {
//                 console.error("Failed to add ICE candidate:", err);
//             }
//         };

//         // --- Group call events ---

//         const onGroupCallIncoming = ({ from, fromName, conversationId, type }) => {
//             if (callStateRef.current !== "idle") return;
//             setCallState("incoming");
//             setCallType(type);
//             setCallPartner({ userId: from, userName: fromName });
//             setCallConversationId(conversationId);
//             setIsGroupCall(true);
//         };

//         const onGroupUserJoined = async ({ userId, userName }) => {
//             if (callStateRef.current !== "connected") return;
//             setGroupParticipants((prev) =>
//                 prev.some((p) => p.userId === userId) ? prev : [...prev, { userId, userName }],
//             );

//             // Create peer connection and send offer to the new participant
//             const stream = localStreamRef.current;
//             const pc = createPeerConnection(userId, stream, true);
//             try {
//                 const offer = await pc.createOffer();
//                 await pc.setLocalDescription(offer);
//                 socket.emit("group-offer", {
//                     to: userId,
//                     offer,
//                     conversationId: callConversationId,
//                 });
//             } catch (err) {
//                 console.error("Failed to send group offer:", err);
//             }
//         };

//         const onGroupUserLeft = ({ userId }) => {
//             closePeerConnection(userId);
//             setGroupParticipants((prev) => prev.filter((p) => p.userId !== userId));
//         };

//         const onGroupOffer = async ({ offer, from }) => {
//             const stream = localStreamRef.current;
//             const pc = createPeerConnection(from, stream, true);
//             try {
//                 await pc.setRemoteDescription(offer);
//                 const answer = await pc.createAnswer();
//                 await pc.setLocalDescription(answer);
//                 socket.emit("group-answer", { to: from, answer });
//             } catch (err) {
//                 console.error("Failed to handle group offer:", err);
//             }
//         };

//         const onGroupAnswer = async ({ answer, from }) => {
//             const pc = peerConnectionsRef.current[from];
//             if (!pc) return;
//             try {
//                 await pc.setRemoteDescription(answer);
//             } catch (err) {
//                 console.error("Failed to handle group answer:", err);
//             }
//         };

//         const onGroupIceCandidate = async ({ candidate, from }) => {
//             const pc = peerConnectionsRef.current[from];
//             if (!pc) return;
//             try {
//                 await pc.addIceCandidate(candidate);
//             } catch (err) {
//                 console.error("Failed to add group ICE candidate:", err);
//             }
//         };

//         const onGroupCallEnded = () => {
//             resetCallState();
//         };

//         const onScreenShareStarted = ({ userId, userName }) => {
//             setScreenShareUser({ userId, userName });
//         };

//         const onScreenShareStopped = () => {
//             setScreenShareUser(null);
//         };

//         // Meeting invite (from "Add Participant" → "Invite" button)
//         const onMeetingInvite = ({ meetingId, meetingCode, title, callType: mCallType, hostId, invitedBy }) => {
//             if (callStateRef.current !== "idle") return; // already in a call
//             setCallState("incoming");
//             setCallType(mCallType || "video");
//             setCallPartner({ userId: hostId || invitedBy, userName: title || "Meeting Invite" });
//             setCallConversationId(meetingId || null);
//             setIsGroupCall(true);
//             setPendingMeetingCode(meetingCode || null);
//         };

//         // Remote user media state change (mute/camera)
//         const onRemoteMediaState = ({ userId, isMuted: rMuted, isCameraOff: rCamOff }) => {
//             if (!userId) return;
//             setRemoteMediaStates((prev) => ({
//                 ...prev,
//                 [userId]: { isMuted: !!rMuted, isCameraOff: !!rCamOff },
//             }));
//         };

//         // Remote hand raise
//         const onRemoteHandRaise = ({ userId, userName, raised }) => {
//             if (!userId) return;
//             setRaisedHands((prev) => {
//                 const next = { ...prev };
//                 if (raised) {
//                     next[userId] = userName || "User";
//                 } else {
//                     delete next[userId];
//                 }
//                 return next;
//             });
//         };

//         // Register listeners
//         socket.on("hand-raise", onRemoteHandRaise);
//         socket.on("media-state-change", onRemoteMediaState);
//         socket.on("incoming-call", onIncomingCall);
//         socket.on("call-accepted", onCallAccepted);
//         socket.on("call-rejected", onCallRejected);
//         socket.on("call-ended", onCallEnded);
//         socket.on("offer", onOffer);
//         socket.on("answer", onAnswer);
//         socket.on("ice-candidate", onIceCandidate);
//         socket.on("group-call-incoming", onGroupCallIncoming);
//         socket.on("group-call-user-joined", onGroupUserJoined);
//         socket.on("group-call-user-left", onGroupUserLeft);
//         socket.on("group-offer", onGroupOffer);
//         socket.on("group-answer", onGroupAnswer);
//         socket.on("group-ice-candidate", onGroupIceCandidate);
//         socket.on("group-call-ended", onGroupCallEnded);
//         socket.on("screen-share-started", onScreenShareStarted);
//         socket.on("screen-share-stopped", onScreenShareStopped);
//         socket.on("meeting-invite", onMeetingInvite);

//         return () => {
//             socket.off("hand-raise", onRemoteHandRaise);
//             socket.off("media-state-change", onRemoteMediaState);
//             socket.off("incoming-call", onIncomingCall);
//             socket.off("call-accepted", onCallAccepted);
//             socket.off("call-rejected", onCallRejected);
//             socket.off("call-ended", onCallEnded);
//             socket.off("offer", onOffer);
//             socket.off("answer", onAnswer);
//             socket.off("ice-candidate", onIceCandidate);
//             socket.off("group-call-incoming", onGroupCallIncoming);
//             socket.off("group-call-user-joined", onGroupUserJoined);
//             socket.off("group-call-user-left", onGroupUserLeft);
//             socket.off("group-offer", onGroupOffer);
//             socket.off("group-answer", onGroupAnswer);
//             socket.off("group-ice-candidate", onGroupIceCandidate);
//             socket.off("group-call-ended", onGroupCallEnded);
//             socket.off("screen-share-started", onScreenShareStarted);
//             socket.off("screen-share-stopped", onScreenShareStopped);
//             socket.off("meeting-invite", onMeetingInvite);
//         };
//     }, [loggedInUserId, closePeerConnection, createPeerConnection, resetCallState]);

//     // Connection quality polling via RTCPeerConnection.getStats()
//     useEffect(() => {
//         if (callState !== "connected") {
//             setConnectionQuality("good");
//             return;
//         }
//         const interval = setInterval(async () => {
//             const pcs = Object.values(peerConnectionsRef.current);
//             if (pcs.length === 0) return;
//             try {
//                 const stats = await pcs[0].getStats();
//                 let rtt = null;
//                 let packetsLost = 0;
//                 let packetsReceived = 0;
//                 stats.forEach((report) => {
//                     if (report.type === "candidate-pair" && report.state === "succeeded") {
//                         rtt = report.currentRoundTripTime;
//                     }
//                     if (report.type === "inbound-rtp" && report.kind === "audio") {
//                         packetsLost = report.packetsLost || 0;
//                         packetsReceived = report.packetsReceived || 1;
//                     }
//                 });
//                 const lossRate = packetsReceived > 0 ? packetsLost / (packetsLost + packetsReceived) : 0;
//                 if ((rtt != null && rtt > 0.4) || lossRate > 0.1) {
//                     setConnectionQuality("poor");
//                 } else if ((rtt != null && rtt > 0.15) || lossRate > 0.03) {
//                     setConnectionQuality("fair");
//                 } else {
//                     setConnectionQuality("good");
//                 }
//             } catch {
//                 // Stats not available
//             }
//         }, 5000);
//         return () => clearInterval(interval);
//     }, [callState]);

//     // Cleanup on unmount
//     useEffect(() => {
//         return () => {
//             closeAllPeerConnections();
//             stopLocalStream();
//         };
//     }, [closeAllPeerConnections, stopLocalStream]);

//     return {
//         callState,
//         callType,
//         callPartner,
//         callConversationId,
//         isGroupCall,
//         localStream,
//         remoteStreams,
//         isMuted,
//         isCameraOff,
//         groupParticipants,
//         startCall,
//         acceptCall,
//         rejectCall,
//         endCall,
//         startGroupCall,
//         joinGroupCall,
//         toggleMute,
//         toggleCamera,
//         isScreenSharing,
//         screenShareUser,
//         toggleScreenShare,
//         isRecording,
//         toggleRecording,
//         pendingMeetingCode,
//         setPendingMeetingCode,
//         connectionStatus,
//         remoteMediaStates,
//         mediaError,
//         isHandRaised,
//         raisedHands,
//         toggleHandRaise,
//         connectionQuality,
//     };
// }




import { useCallback, useEffect, useRef, useState } from "react";
import socket from "../../socket";

// ICE server config — reads TURN credentials from env if available,
// falls back to STUN-only (works for most direct connections).
// To enable TURN relay, set VITE_TURN_URL, VITE_TURN_USERNAME, VITE_TURN_CREDENTIAL in .env
const ICE_SERVERS = {
    iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        // TURN relay — required for users behind strict NATs/firewalls
        ...(import.meta.env.VITE_TURN_URL
            ? [{
                urls: import.meta.env.VITE_TURN_URL,
                username: import.meta.env.VITE_TURN_USERNAME || "",
                credential: import.meta.env.VITE_TURN_CREDENTIAL || "",
            }]
            : []),
    ],
    iceCandidatePoolSize: 10,
};

/**
 * useWebRTC — manages WebRTC peer connections for 1-on-1 and group calls.
 *
 * Returns:
 *  localStream, remoteStreams, callState,
 *  startCall, acceptCall, rejectCall, endCall,
 *  toggleMute, toggleCamera,
 *  joinGroupCall, leaveGroupCall
 */
export default function useWebRTC(loggedInUserId) {
    const [callState, setCallState] = useState("idle");
    // idle | calling | incoming | connected | ended
    const [callType, setCallType] = useState(null); // "audio" | "video"
    const [callPartner, setCallPartner] = useState(null); // { userId, userName }
    const [callConversationId, setCallConversationId] = useState(null);
    const [isGroupCall, setIsGroupCall] = useState(false);
    const [localStream, setLocalStream] = useState(null);
    const [remoteStreams, setRemoteStreams] = useState({}); // { peerId: MediaStream }
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [groupParticipants, setGroupParticipants] = useState([]);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [screenShareUser, setScreenShareUser] = useState(null);
    const [pendingMeetingCode, setPendingMeetingCode] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState("stable"); // "stable" | "reconnecting" | "failed"
    const [remoteMediaStates, setRemoteMediaStates] = useState({}); // { peerId: { isMuted, isCameraOff } }
    const [isHandRaised, setIsHandRaised] = useState(false);
    const [raisedHands, setRaisedHands] = useState({}); // { peerId: userName }
    const [connectionQuality, setConnectionQuality] = useState("good"); // "good" | "fair" | "poor"
    const [mediaError, setMediaError] = useState(null); // null or error message string

    const peerConnectionsRef = useRef({}); // { peerId: RTCPeerConnection }
    const localStreamRef = useRef(null);
    const callStateRef = useRef("idle");
    const callConversationIdRef = useRef(null);
    const remoteStreamsRef = useRef({});
    const screenStreamRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const recordedChunksRef = useRef([]);
    const audioContextRef = useRef(null);
    const originalVideoTrackRef = useRef(null);

    // Keep refs in sync
    useEffect(() => { callStateRef.current = callState; }, [callState]);
    useEffect(() => { callConversationIdRef.current = callConversationId; }, [callConversationId]);
    useEffect(() => { remoteStreamsRef.current = remoteStreams; }, [remoteStreams]);

    // Cleanup streams
    const stopLocalStream = useCallback(() => {
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach((t) => t.stop());
            localStreamRef.current = null;
            setLocalStream(null);
        }
    }, []);

    const closePeerConnection = useCallback((peerId) => {
        const pc = peerConnectionsRef.current[peerId];
        if (pc) {
            pc.close();
            delete peerConnectionsRef.current[peerId];
        }
        // Stop remote stream tracks to free resources
        const stream = remoteStreamsRef.current[peerId];
        if (stream) {
            stream.getTracks().forEach((t) => t.stop());
        }
        setRemoteStreams((prev) => {
            const next = { ...prev };
            delete next[peerId];
            return next;
        });
    }, []);

    const closeAllPeerConnections = useCallback(() => {
        Object.keys(peerConnectionsRef.current).forEach((peerId) => {
            peerConnectionsRef.current[peerId]?.close();
        });
        peerConnectionsRef.current = {};
        // Stop all remote stream tracks to free resources
        Object.values(remoteStreamsRef.current || {}).forEach((stream) => {
            if (stream) stream.getTracks().forEach((t) => t.stop());
        });
        setRemoteStreams({});
    }, []);

    const resetCallState = useCallback(() => {
        closeAllPeerConnections();
        stopLocalStream();
        setCallState("idle");
        setCallType(null);
        setCallPartner(null);
        setCallConversationId(null);
        setIsGroupCall(false);
        setIsMuted(false);
        setIsCameraOff(false);
        setGroupParticipants([]);
        setRemoteMediaStates({});
        setIsHandRaised(false);
        setRaisedHands({});
        setConnectionQuality("good");
        setMediaError(null);
    }, [closeAllPeerConnections, stopLocalStream]);

    // Get user media
    const getMedia = useCallback(async (type) => {
        setMediaError(null);
        const constraints = {
            audio: true,
            video: type === "video" ? { width: 640, height: 480 } : false,
        };
        try {
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            localStreamRef.current = stream;
            setLocalStream(stream);
            return stream;
        } catch (err) {
            let message = "Could not access microphone or camera.";
            if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
                message = "Camera/microphone permission denied. Please allow access in your browser settings.";
            } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
                message = "No camera or microphone found on this device.";
            } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
                message = "Camera or microphone is already in use by another application.";
            } else if (err.name === "OverconstrainedError") {
                message = "Camera does not meet the required constraints.";
            }
            setMediaError(message);
            throw err; // Re-throw so callers still catch and resetCallState
        }
    }, []);

    // Create a peer connection to a specific peer
    const createPeerConnection = useCallback((peerId, stream, isGroup = false) => {
        const pc = new RTCPeerConnection(ICE_SERVERS);
        peerConnectionsRef.current[peerId] = pc;

        // Add local tracks
        if (stream) {
            stream.getTracks().forEach((track) => pc.addTrack(track, stream));
        }

        // Handle remote tracks
        pc.ontrack = (event) => {
            const remoteStream = event.streams[0];
            if (remoteStream) {
                setRemoteStreams((prev) => ({ ...prev, [peerId]: remoteStream }));
            }
        };

        // ICE candidates - use ref to avoid stale closure
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                const eventName = isGroup ? "group-ice-candidate" : "ice-candidate";
                socket.emit(eventName, {
                    to: peerId,
                    candidate: event.candidate,
                    conversationId: callConversationIdRef.current,
                });
            }
        };

        pc.onconnectionstatechange = () => {
            const state = pc.connectionState;
            if (state === "connected") {
                setConnectionStatus("stable");
            } else if (state === "disconnected") {
                // Peer temporarily lost — show reconnecting, wait before giving up
                setConnectionStatus("reconnecting");
                setTimeout(() => {
                    // If still disconnected after 10s, treat as failed
                    if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
                        setConnectionStatus("failed");
                        closePeerConnection(peerId);
                        if (!isGroup && callStateRef.current === "connected") {
                            resetCallState();
                        }
                    }
                }, 10000);
            } else if (state === "failed") {
                setConnectionStatus("failed");
                closePeerConnection(peerId);
                if (!isGroup && callStateRef.current === "connected") {
                    resetCallState();
                }
            }
        };

        return pc;
    }, [closePeerConnection, resetCallState]);

    /* ======================== 1-ON-1 CALLS ======================== */

    const startCall = useCallback(async (partnerId, partnerName, type, conversationId) => {
        try {
            setCallState("calling");
            setCallType(type);
            setCallPartner({ userId: partnerId, userName: partnerName });
            setCallConversationId(conversationId);
            setIsGroupCall(false);

            const stream = await getMedia(type);

            socket.emit("call-user", { to: partnerId, type, conversationId });

            // Create peer connection — offer will be sent when call is accepted
            createPeerConnection(partnerId, stream, false);
        } catch (err) {
            console.error("Failed to start call:", err);
            resetCallState();
        }
    }, [createPeerConnection, getMedia, resetCallState]);

    const acceptCall = useCallback(async () => {
        if (!callPartner?.userId) return;
        try {
            const stream = await getMedia(callType);
            createPeerConnection(callPartner.userId, stream, false);

            setCallState("connected");

            socket.emit("accept-call", { to: callPartner.userId });
        } catch (err) {
            console.error("Failed to accept call:", err);
            resetCallState();
        }
    }, [callPartner?.userId, callType, createPeerConnection, getMedia, resetCallState]);

    const rejectCall = useCallback(() => {
        if (callPartner?.userId) {
            socket.emit("reject-call", { to: callPartner.userId });
        }
        resetCallState();
    }, [callPartner?.userId, resetCallState]);

    const endCall = useCallback(() => {
        if (isGroupCall && callConversationId) {
            socket.emit("group-call-leave", { conversationId: callConversationId });
            socket.emit("group-call-end", { conversationId: callConversationId });
        } else if (callPartner?.userId) {
            socket.emit("end-call", { to: callPartner.userId, conversationId: callConversationId, callType: callType });
        }
        resetCallState();
    }, [callConversationId, callPartner?.userId, callType, isGroupCall, resetCallState]);

    /* ======================== GROUP CALLS ======================== */

    const startGroupCall = useCallback(async (conversationId, type) => {
        try {
            setCallState("connected");
            setCallType(type);
            setCallConversationId(conversationId);
            setIsGroupCall(true);
            setCallPartner(null);

            await getMedia(type);

            socket.emit("group-call-start", { conversationId, type });
            socket.emit("group-call-join", { conversationId });
        } catch (err) {
            console.error("Failed to start group call:", err);
            resetCallState();
        }
    }, [getMedia, resetCallState]);

    const joinGroupCall = useCallback(async (conversationId, type) => {
        try {
            setCallState("connected");
            setCallType(type);
            setCallConversationId(conversationId);
            setIsGroupCall(true);
            setCallPartner(null);

            await getMedia(type);

            socket.emit("group-call-join", { conversationId });
        } catch (err) {
            console.error("Failed to join group call:", err);
            resetCallState();
        }
    }, [getMedia, resetCallState]);

    /* ======================== MEDIA CONTROLS ======================== */

    const toggleMute = useCallback(() => {
        if (!localStreamRef.current) return;
        localStreamRef.current.getAudioTracks().forEach((track) => {
            track.enabled = !track.enabled;
        });
        setIsMuted((prev) => {
            const nextMuted = !prev;
            if (socket.connected) {
                socket.emit("media-state-change", {
                    conversationId: callConversationIdRef.current,
                    isMuted: nextMuted,
                    isCameraOff: isCameraOff,
                });
            }
            return nextMuted;
        });
    }, [isCameraOff]);

    const toggleCamera = useCallback(() => {
        if (!localStreamRef.current) return;
        localStreamRef.current.getVideoTracks().forEach((track) => {
            track.enabled = !track.enabled;
        });
        setIsCameraOff((prev) => {
            const nextCamOff = !prev;
            if (socket.connected) {
                socket.emit("media-state-change", {
                    conversationId: callConversationIdRef.current,
                    isMuted: isMuted,
                    isCameraOff: nextCamOff,
                });
            }
            return nextCamOff;
        });
    }, [isMuted]);

    /* ======================== SCREEN SHARING ======================== */

    const startScreenShare = useCallback(async () => {
        setMediaError(null);
        try {
            let screenStream;
            try {
                // Try with system audio first
                screenStream = await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                    audio: true,
                });
            } catch (innerErr) {
                // If user canceled, don't retry — propagate the error
                if (innerErr.name === "NotAllowedError" || innerErr.name === "AbortError") {
                    throw innerErr;
                }
                // Fallback without audio (some browsers don't support audio capture)
                screenStream = await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                    audio: false,
                });
            }
            screenStreamRef.current = screenStream;
            const screenTrack = screenStream.getVideoTracks()[0];

            // Save original camera track to restore later
            const localStream = localStreamRef.current;
            if (localStream) {
                const originalTrack = localStream.getVideoTracks()[0];
                originalVideoTrackRef.current = originalTrack || null;
            }

            // Replace video track on all peer connections
            Object.values(peerConnectionsRef.current).forEach((pc) => {
                const sender = pc.getSenders().find((s) => s.track?.kind === "video");
                if (sender) {
                    sender.replaceTrack(screenTrack);
                }
            });

            setIsScreenSharing(true);

            // Notify others
            const convId = callConversationIdRef.current;
            if (socket.connected && convId) {
                socket.emit("screen-share-start", { conversationId: convId });
            }

            // Auto-stop when user clicks browser's "Stop sharing"
            screenTrack.onended = () => {
                stopScreenShare();
            };
        } catch (err) {
            if (err.name === "NotAllowedError" || err.name === "AbortError") {
                // User canceled — not an error, just do nothing
                return;
            }
            setMediaError("Failed to share screen. Please try again.");
            console.error("Failed to start screen share:", err);
        }
    }, []);

    const stopScreenShare = useCallback(() => {
        // Stop screen stream tracks
        if (screenStreamRef.current) {
            screenStreamRef.current.getTracks().forEach((t) => t.stop());
            screenStreamRef.current = null;
        }

        // Restore original camera track on all peer connections
        const originalTrack = originalVideoTrackRef.current;
        if (originalTrack) {
            Object.values(peerConnectionsRef.current).forEach((pc) => {
                const sender = pc.getSenders().find((s) => s.track?.kind === "video");
                if (sender) {
                    sender.replaceTrack(originalTrack);
                }
            });
            originalVideoTrackRef.current = null;
        }

        setIsScreenSharing(false);

        const convId = callConversationIdRef.current;
        if (socket.connected && convId) {
            socket.emit("screen-share-stop", { conversationId: convId });
        }
    }, []);

    const toggleScreenShare = useCallback(() => {
        if (isScreenSharing) {
            stopScreenShare();
        } else {
            startScreenShare();
        }
    }, [isScreenSharing, startScreenShare, stopScreenShare]);

    /* ======================== HAND RAISE ======================== */

    const toggleHandRaise = useCallback(() => {
        setIsHandRaised((prev) => {
            const next = !prev;
            if (socket.connected) {
                socket.emit("hand-raise", {
                    conversationId: callConversationIdRef.current,
                    raised: next,
                });
            }
            return next;
        });
    }, []);

    /* ======================== RECORDING ======================== */

    const startRecording = useCallback(() => {
        try {
            // Close any lingering AudioContext from a previous recording
            if (audioContextRef.current) {
                audioContextRef.current.close().catch(() => { });
                audioContextRef.current = null;
            }

            // Combine all streams (local + remotes) into one for recording
            const audioCtx = new AudioContext();
            audioContextRef.current = audioCtx;
            const destination = audioCtx.createMediaStreamDestination();

            // Add local audio
            const localStream = localStreamRef.current;
            if (localStream) {
                localStream.getAudioTracks().forEach((track) => {
                    if (track.enabled) {
                        const source = audioCtx.createMediaStreamSource(new MediaStream([track]));
                        source.connect(destination);
                    }
                });
            }

            // Add remote audio (use ref for current streams)
            Object.values(remoteStreamsRef.current || {}).forEach((stream) => {
                if (stream) {
                    stream.getAudioTracks().forEach((track) => {
                        const source = audioCtx.createMediaStreamSource(new MediaStream([track]));
                        source.connect(destination);
                    });
                }
            });

            // Combine video (local or screen) + mixed audio
            const videoTrack = screenStreamRef.current?.getVideoTracks()[0]
                || localStreamRef.current?.getVideoTracks()[0];

            const tracks = [...destination.stream.getAudioTracks()];
            if (videoTrack) tracks.push(videoTrack);

            const combinedStream = new MediaStream(tracks);

            const mimeType = tracks.some((t) => t.kind === "video")
                ? (MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm")
                : (MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm");

            const recorder = new MediaRecorder(combinedStream, { mimeType });

            recordedChunksRef.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    recordedChunksRef.current.push(e.data);
                }
            };

            const recordingStartTime = Date.now();
            recorder.onstop = () => {
                const isVideo = mimeType.startsWith("video/");
                const ext = "webm";
                const blob = new Blob(recordedChunksRef.current, { type: mimeType });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                const dateStr = new Date().toISOString().slice(0, 16).replace("T", "_").replace(/:/g, "-");
                const filename = `recording-${dateStr}.${ext}`;
                a.download = filename;
                a.click();
                URL.revokeObjectURL(url);
                recordedChunksRef.current = [];

                // Save recording metadata to localStorage
                try {
                    const durationSec = Math.round((Date.now() - recordingStartTime) / 1000);
                    const entry = {
                        filename,
                        date: new Date().toISOString(),
                        duration: durationSec,
                        type: isVideo ? "video" : "audio",
                        sizeMB: (blob.size / (1024 * 1024)).toFixed(2),
                    };
                    const history = JSON.parse(localStorage.getItem("hrvico_recordings") || "[]");
                    history.unshift(entry);
                    localStorage.setItem("hrvico_recordings", JSON.stringify(history.slice(0, 50)));
                } catch { /* ignore storage errors */ }
            };

            recorder.start(1000); // collect data every second
            mediaRecorderRef.current = recorder;
            setIsRecording(true);
        } catch (err) {
            console.error("Failed to start recording:", err);
        }
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current = null;
        }
        // Close AudioContext to free resources
        if (audioContextRef.current) {
            audioContextRef.current.close().catch(() => { });
            audioContextRef.current = null;
        }
        setIsRecording(false);
    }, []);

    const toggleRecording = useCallback(() => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    }, [isRecording, startRecording, stopRecording]);

    /* ======================== SOCKET LISTENERS ======================== */

    useEffect(() => {
        if (!loggedInUserId) return;

        // --- 1-on-1 call events ---

        const onIncomingCall = ({ from, fromName, type, conversationId }) => {
            if (callStateRef.current !== "idle") return; // busy
            setCallState("incoming");
            setCallType(type);
            setCallPartner({ userId: from, userName: fromName });
            setCallConversationId(conversationId);
            setIsGroupCall(false);
        };

        const onCallAccepted = async ({ from }) => {
            setCallState("connected");
            // Now create and send offer
            const pc = peerConnectionsRef.current[from];
            if (!pc) return;
            try {
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                socket.emit("offer", { to: from, offer });
            } catch (err) {
                console.error("Failed to create offer:", err);
            }
        };

        const onCallRejected = () => {
            resetCallState();
        };

        const onCallEnded = () => {
            resetCallState();
        };

        const onOffer = async ({ offer, from }) => {
            let pc = peerConnectionsRef.current[from];
            if (!pc) {
                pc = createPeerConnection(from, localStreamRef.current, false);
            }
            try {
                await pc.setRemoteDescription(offer);
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                socket.emit("answer", { to: from, answer });
            } catch (err) {
                console.error("Failed to handle offer:", err);
            }
        };

        const onAnswer = async ({ answer, from }) => {
            const pc = peerConnectionsRef.current[from];
            if (!pc) return;
            try {
                await pc.setRemoteDescription(answer);
            } catch (err) {
                console.error("Failed to handle answer:", err);
            }
        };

        const onIceCandidate = async ({ candidate, from }) => {
            const pc = peerConnectionsRef.current[from];
            if (!pc) return;
            try {
                await pc.addIceCandidate(candidate);
            } catch (err) {
                console.error("Failed to add ICE candidate:", err);
            }
        };

        // --- Group call events ---

        const onGroupCallIncoming = ({ from, fromName, conversationId, type }) => {
            if (callStateRef.current !== "idle") return;
            setCallState("incoming");
            setCallType(type);
            setCallPartner({ userId: from, userName: fromName });
            setCallConversationId(conversationId);
            setIsGroupCall(true);
        };

        const onGroupUserJoined = async ({ userId, userName }) => {
            if (callStateRef.current !== "connected") return;
            setGroupParticipants((prev) =>
                prev.some((p) => p.userId === userId) ? prev : [...prev, { userId, userName }],
            );

            // Create peer connection and send offer to the new participant
            const stream = localStreamRef.current;
            const pc = createPeerConnection(userId, stream, true);
            try {
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                socket.emit("group-offer", {
                    to: userId,
                    offer,
                    conversationId: callConversationId,
                });
            } catch (err) {
                console.error("Failed to send group offer:", err);
            }
        };

        const onGroupUserLeft = ({ userId }) => {
            closePeerConnection(userId);
            setGroupParticipants((prev) => prev.filter((p) => p.userId !== userId));
        };

        const onGroupOffer = async ({ offer, from }) => {
            const stream = localStreamRef.current;
            const pc = createPeerConnection(from, stream, true);
            try {
                await pc.setRemoteDescription(offer);
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                socket.emit("group-answer", { to: from, answer });
            } catch (err) {
                console.error("Failed to handle group offer:", err);
            }
        };

        const onGroupAnswer = async ({ answer, from }) => {
            const pc = peerConnectionsRef.current[from];
            if (!pc) return;
            try {
                await pc.setRemoteDescription(answer);
            } catch (err) {
                console.error("Failed to handle group answer:", err);
            }
        };

        const onGroupIceCandidate = async ({ candidate, from }) => {
            const pc = peerConnectionsRef.current[from];
            if (!pc) return;
            try {
                await pc.addIceCandidate(candidate);
            } catch (err) {
                console.error("Failed to add group ICE candidate:", err);
            }
        };

        const onGroupCallEnded = () => {
            resetCallState();
        };

        const onScreenShareStarted = ({ userId, userName }) => {
            setScreenShareUser({ userId, userName });
        };

        const onScreenShareStopped = () => {
            setScreenShareUser(null);
        };

        // Meeting invite (from "Add Participant" → "Invite" button)
        const onMeetingInvite = ({ meetingId, meetingCode, title, callType: mCallType, hostId, invitedBy }) => {
            if (callStateRef.current !== "idle") return; // already in a call
            setCallState("incoming");
            setCallType(mCallType || "video");
            setCallPartner({ userId: hostId || invitedBy, userName: title || "Meeting Invite" });
            setCallConversationId(meetingId || null);
            setIsGroupCall(true);
            setPendingMeetingCode(meetingCode || null);
        };

        // Remote user media state change (mute/camera)
        const onRemoteMediaState = ({ userId, isMuted: rMuted, isCameraOff: rCamOff }) => {
            if (!userId) return;
            setRemoteMediaStates((prev) => ({
                ...prev,
                [userId]: { isMuted: !!rMuted, isCameraOff: !!rCamOff },
            }));
        };

        // Remote hand raise
        const onRemoteHandRaise = ({ userId, userName, raised }) => {
            if (!userId) return;
            setRaisedHands((prev) => {
                const next = { ...prev };
                if (raised) {
                    next[userId] = userName || "User";
                } else {
                    delete next[userId];
                }
                return next;
            });
        };

        // Register listeners
        socket.on("hand-raise", onRemoteHandRaise);
        socket.on("media-state-change", onRemoteMediaState);
        socket.on("incoming-call", onIncomingCall);
        socket.on("call-accepted", onCallAccepted);
        socket.on("call-rejected", onCallRejected);
        socket.on("call-ended", onCallEnded);
        socket.on("offer", onOffer);
        socket.on("answer", onAnswer);
        socket.on("ice-candidate", onIceCandidate);
        socket.on("group-call-incoming", onGroupCallIncoming);
        socket.on("group-call-user-joined", onGroupUserJoined);
        socket.on("group-call-user-left", onGroupUserLeft);
        socket.on("group-offer", onGroupOffer);
        socket.on("group-answer", onGroupAnswer);
        socket.on("group-ice-candidate", onGroupIceCandidate);
        socket.on("group-call-ended", onGroupCallEnded);
        socket.on("screen-share-started", onScreenShareStarted);
        socket.on("screen-share-stopped", onScreenShareStopped);
        socket.on("meeting-invite", onMeetingInvite);

        return () => {
            socket.off("hand-raise", onRemoteHandRaise);
            socket.off("media-state-change", onRemoteMediaState);
            socket.off("incoming-call", onIncomingCall);
            socket.off("call-accepted", onCallAccepted);
            socket.off("call-rejected", onCallRejected);
            socket.off("call-ended", onCallEnded);
            socket.off("offer", onOffer);
            socket.off("answer", onAnswer);
            socket.off("ice-candidate", onIceCandidate);
            socket.off("group-call-incoming", onGroupCallIncoming);
            socket.off("group-call-user-joined", onGroupUserJoined);
            socket.off("group-call-user-left", onGroupUserLeft);
            socket.off("group-offer", onGroupOffer);
            socket.off("group-answer", onGroupAnswer);
            socket.off("group-ice-candidate", onGroupIceCandidate);
            socket.off("group-call-ended", onGroupCallEnded);
            socket.off("screen-share-started", onScreenShareStarted);
            socket.off("screen-share-stopped", onScreenShareStopped);
            socket.off("meeting-invite", onMeetingInvite);
        };
    }, [loggedInUserId, closePeerConnection, createPeerConnection, resetCallState]);

    // Connection quality polling via RTCPeerConnection.getStats()
    useEffect(() => {
        if (callState !== "connected") {
            setConnectionQuality("good");
            return;
        }
        const interval = setInterval(async () => {
            const pcs = Object.values(peerConnectionsRef.current);
            if (pcs.length === 0) return;
            try {
                const stats = await pcs[0].getStats();
                let rtt = null;
                let packetsLost = 0;
                let packetsReceived = 0;
                stats.forEach((report) => {
                    if (report.type === "candidate-pair" && report.state === "succeeded") {
                        rtt = report.currentRoundTripTime;
                    }
                    if (report.type === "inbound-rtp" && report.kind === "audio") {
                        packetsLost = report.packetsLost || 0;
                        packetsReceived = report.packetsReceived || 1;
                    }
                });
                const lossRate = packetsReceived > 0 ? packetsLost / (packetsLost + packetsReceived) : 0;
                if ((rtt != null && rtt > 0.4) || lossRate > 0.1) {
                    setConnectionQuality("poor");
                } else if ((rtt != null && rtt > 0.15) || lossRate > 0.03) {
                    setConnectionQuality("fair");
                } else {
                    setConnectionQuality("good");
                }
            } catch {
                // Stats not available
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [callState]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            closeAllPeerConnections();
            stopLocalStream();
        };
    }, [closeAllPeerConnections, stopLocalStream]);

    return {
        callState,
        callType,
        callPartner,
        callConversationId,
        isGroupCall,
        localStream,
        remoteStreams,
        isMuted,
        isCameraOff,
        groupParticipants,
        startCall,
        acceptCall,
        rejectCall,
        endCall,
        startGroupCall,
        joinGroupCall,
        toggleMute,
        toggleCamera,
        isScreenSharing,
        screenShareUser,
        toggleScreenShare,
        isRecording,
        toggleRecording,
        pendingMeetingCode,
        setPendingMeetingCode,
        connectionStatus,
        remoteMediaStates,
        mediaError,
        isHandRaised,
        raisedHands,
        toggleHandRaise,
        connectionQuality,
    };
}

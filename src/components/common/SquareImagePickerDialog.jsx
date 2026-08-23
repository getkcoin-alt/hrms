




// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import Cropper from "react-easy-crop";
// import {
//   Slider,
//   Box,
//   Button,
//   Dialog,
//   DialogActions,
//   DialogContent,
//   DialogTitle,
//   Divider,
//   IconButton,
//   ToggleButton,
//   ToggleButtonGroup,
//   Typography,
// } from "@mui/material";
// import {
//   Add as AddIcon,
//   Close as CloseIcon,
//   Remove as RemoveIcon,
//   PhotoCamera as PhotoCameraIcon,
//   UploadFile as UploadFileIcon,
// } from "@mui/icons-material";
// import { toastAPI } from "../../services/toastBridge";
// import { CloudUploadIcon } from "lucide-react";

// const createImage = (url) =>
//   new Promise((resolve, reject) => {
//     const img = new Image();
//     img.addEventListener("load", () => resolve(img));
//     img.addEventListener("error", reject);
//     img.setAttribute("crossOrigin", "anonymous");
//     img.src = url;
//   });

// const getCroppedBlob = async (
//   imageSrc,
//   cropPixels,
//   mimeType = "image/png",
//   quality = 0.92,
// ) => {
//   const image = await createImage(imageSrc);
//   const canvas = document.createElement("canvas");
//   const ctx = canvas.getContext("2d");
//   if (!ctx) throw new Error("Canvas not supported");

//   canvas.width = cropPixels.width;
//   canvas.height = cropPixels.height;

//   ctx.drawImage(
//     image,
//     cropPixels.x,
//     cropPixels.y,
//     cropPixels.width,
//     cropPixels.height,
//     0,
//     0,
//     cropPixels.width,
//     cropPixels.height,
//   );

//   return new Promise((resolve) => {
//     canvas.toBlob((blob) => resolve(blob), mimeType, quality);
//   });
// };

// export default function SquareImagePickerDialog({
//   open,
//   title = "Select photo",
//   enableCamera = false,
//   aspect = 1,
//   aspectLabel,
//   cropShape = "rect",
//   noCrop = false,
//   onClose,
//   onPick,
// }) {
//   const fileInputRef = useRef(null);
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const streamRef = useRef(null);
//   const originalFileRef = useRef(null);

//   const [mode, setMode] = useState(enableCamera ? "device" : "device"); // "device" | "camera"
//   const [imageSrc, setImageSrc] = useState("");
//   const [crop, setCrop] = useState({ x: 0, y: 0 });
//   const [zoom, setZoom] = useState(1);
//   const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
//   const [saving, setSaving] = useState(false);
//   const [cameraError, setCameraError] = useState("");

//   const ZOOM_MIN = 1;
//   const ZOOM_MAX = 4;
//   const bumpZoom = (delta) => {
//     setZoom((z) => {
//       const next = Number(z) + delta;
//       return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number(next.toFixed(2))));
//     });
//   };

//   const aspectText = useMemo(() => {
//     if (aspectLabel) return aspectLabel;
//     if (!aspect || typeof aspect !== "number") return "1:1";
//     if (Math.abs(aspect - 2.5) < 0.001) return "5:2";
//     if (Math.abs(aspect - 1) < 0.001) return "1:1";
//     return `${aspect.toFixed(2)}:1`;
//   }, [aspect, aspectLabel]);

//   const canCamera =
//     enableCamera &&
//     typeof navigator !== "undefined" &&
//     !!navigator.mediaDevices?.getUserMedia;

//   const stopCamera = useCallback(() => {
//     if (streamRef.current) {
//       streamRef.current.getTracks().forEach((t) => t.stop());
//       streamRef.current = null;
//     }
//     if (videoRef.current) {
//       videoRef.current.srcObject = null;
//     }
//   }, []);

//   const startCamera = useCallback(async () => {
//     setCameraError("");
//     if (!canCamera) {
//       setCameraError("Camera is not supported in this browser.");
//       return;
//     }
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: "user" },
//         audio: false,
//       });
//       streamRef.current = stream;
//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;
//         await videoRef.current.play?.();
//       }
//     } catch {
//       setCameraError("Unable to access camera. Please allow camera access.");
//     }
//   }, [canCamera]);

//   useEffect(() => {
//     if (!open) return;
//     setMode("device");
//     if (imageSrc?.startsWith("blob:")) {
//       try {
//         URL.revokeObjectURL(imageSrc);
//       } catch {
//         // ignore
//       }
//     }
//     setImageSrc("");
//     setCrop({ x: 0, y: 0 });
//     setZoom(1);
//     setCroppedAreaPixels(null);
//     setSaving(false);
//     setCameraError("");
//   }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

//   useEffect(() => {
//     if (!open) return;
//     if (mode !== "camera") {
//       stopCamera();
//       return;
//     }
//     startCamera();
//     return () => stopCamera();
//   }, [mode, open, startCamera, stopCamera]);

//   const pickFromDevice = () => {
//     // setTimeout improves reliability on some mobile browsers
//     setTimeout(() => fileInputRef.current?.click?.(), 0);
//   };

//   const onFileSelected = async (e) => {
//     const file = e.target.files?.[0];
//     e.target.value = "";
//     if (!file) return;
//     if (!file.type?.startsWith("image/")) {
//       toastAPI.error("Please select a valid image");
//       return;
//     }
//     originalFileRef.current = file;
//     const url = URL.createObjectURL(file);
//     setImageSrc(url);
//   };

//   const captureFromCamera = () => {
//     const video = videoRef.current;
//     const canvas = canvasRef.current;
//     if (!video || !canvas) return;
//     if (video.readyState < 2) {
//       toastAPI.error("Camera is still loading. Please try again.");
//       return;
//     }
//     const width = video.videoWidth || 640;
//     const height = video.videoHeight || 480;
//     canvas.width = width;
//     canvas.height = height;
//     const ctx = canvas.getContext("2d");
//     if (!ctx) return;

//     // The preview is mirrored (selfie). Mirror the captured frame too so
//     // what the user sees in the preview matches what gets cropped/saved.
//     ctx.save();
//     ctx.translate(width, 0);
//     ctx.scale(-1, 1);
//     ctx.drawImage(video, 0, 0, width, height);
//     ctx.restore();

//     const dataUrl = canvas.toDataURL("image/png", 0.92);
//     stopCamera();

//     // Convert the captured frame to a File so originalFileRef is populated
//     // (needed for the noCrop path and consistent with the file-upload flow).
//     canvas.toBlob(
//       (blob) => {
//         if (blob) {
//           originalFileRef.current = new File(
//             [blob],
//             `camera-${Date.now()}.png`,
//             { type: "image/png" },
//           );
//         }
//       },
//       "image/png",
//       0.92,
//     );

//     setImageSrc(dataUrl);
//   };

//   const onCropComplete = useCallback((_area, areaPixels) => {
//     setCroppedAreaPixels(areaPixels);
//   }, []);

//   const canSave = useMemo(
//     () => !!imageSrc && (noCrop || !!croppedAreaPixels) && !saving,
//     [croppedAreaPixels, imageSrc, noCrop, saving],
//   );

//   const save = async () => {
//     if (!canSave) return;
//     setSaving(true);
//     try {
//       if (noCrop) {
//         // No cropping — compress the image via canvas before passing it back
//         const origFile = originalFileRef.current;
//         if (!origFile) {
//           toastAPI.error("No image selected");
//           return;
//         }
//         const image = await createImage(imageSrc);
//         const canvas = document.createElement("canvas");
//         canvas.width = image.naturalWidth;
//         canvas.height = image.naturalHeight;
//         const ctx = canvas.getContext("2d");
//         if (!ctx) throw new Error("Canvas not supported");
//         ctx.drawImage(image, 0, 0);
//         const blob = await new Promise((resolve) =>
//           canvas.toBlob((b) => resolve(b), "image/jpeg", 0.85),
//         );
//         if (!blob) {
//           toastAPI.error("Could not process image");
//           return;
//         }
//         const file = new File([blob], `logo-${Date.now()}.jpg`, {
//           type: "image/jpeg",
//         });
//         const previewUrl = URL.createObjectURL(file);
//         onPick?.({ file, previewUrl });
//         onClose?.();
//         return;
//       }

//       const blob = await getCroppedBlob(
//         imageSrc,
//         croppedAreaPixels,
//         "image/jpeg",
//         0.85,
//       );
//       if (!blob) {
//         toastAPI.error("Could not crop image");
//         return;
//       }
//       const file =
//         blob instanceof File
//           ? blob
//           : new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
//       const previewUrl = URL.createObjectURL(file);
//       onPick?.({ file, previewUrl });
//       onClose?.();
//     } catch (e) {
//       toastAPI.error(e?.message || "Could not crop image");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const cancel = () => {
//     stopCamera();
//     if (imageSrc?.startsWith("blob:")) {
//       try {
//         URL.revokeObjectURL(imageSrc);
//       } catch {
//         // ignore
//       }
//     }
//     onClose?.();
//   };

//   const resetImage = () => {
//     if (imageSrc?.startsWith("blob:")) {
//       try {
//         URL.revokeObjectURL(imageSrc);
//       } catch {
//         // ignore
//       }
//     }
//     setImageSrc("");
//     setCrop({ x: 0, y: 0 });
//     setZoom(1);
//     setCroppedAreaPixels(null);
//     if (mode === "camera") {
//       startCamera();
//     }
//   };

//   return (
//     <Dialog
//       open={!!open}
//       onClose={saving ? undefined : cancel}
//       fullWidth
//       maxWidth="sm"
//     >
//       <DialogTitle
//         sx={{
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//         }}
//       >
//         <Typography variant="subtitle1" fontWeight={800}>
//           {title}
//         </Typography>
//         <IconButton onClick={cancel} disabled={saving}>
//           <CloseIcon />
//         </IconButton>
//       </DialogTitle>
//       <Divider />

//       <DialogContent sx={{ pt: 2 }}>
//         {enableCamera ? (
//           <ToggleButtonGroup
//             value={mode}
//             exclusive
//             onChange={(_, next) => next && setMode(next)}
//             size="small"
//             sx={{ mb: 2 }}
//           >
//             <ToggleButton value="device">
//               <UploadFileIcon fontSize="small" style={{ marginRight: 6 }} />
//               Device
//             </ToggleButton>
//             <ToggleButton value="camera" disabled={!canCamera}>
//               <PhotoCameraIcon fontSize="small" style={{ marginRight: 6 }} />
//               Camera
//             </ToggleButton>
//           </ToggleButtonGroup>
//         ) : null}

//         {!imageSrc && mode === "device" ? (
//           <Box sx={{ py: 3, px: 2 }}>
//             {/* Drag & Drop Area */}
//             <Box
//               sx={{
//                 border: "2px dashed var(--color-border)",
//                 borderRadius: 3,
//                 py: 5,
//                 px: 3,
//                 textAlign: "center",
//                 backgroundColor: "var(--color-surface-muted)",
//                 transition: "all 0.2s ease",
//                 "&:hover": {
//                   borderColor: "var(--color-primary)",
//                   backgroundColor: "var(--color-violet-alpha-8)",
//                 },
//               }}
//               onClick={pickFromDevice} // click karke bhi device picker khule
//             >
//               <Typography variant="body1" fontWeight={600} gutterBottom>
//                 Drop image here
//               </Typography>
//               <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
//                 or
//               </Typography>

//               <Button
//                 variant="contained"
//                 startIcon={<CloudUploadIcon />}
//                 disabled={saving}
//                 sx={{ borderRadius: 2, px: 4 }}
//               >
//                 Select from Device
//               </Button>
//             </Box>
//           </Box>
//         ) : null}

//         {!imageSrc && mode === "camera" ? (
//           <Box>
//             {cameraError ? (
//               <Typography color="error" variant="body2">
//                 {cameraError}
//               </Typography>
//             ) : (
//               <Box
//                 sx={{
//                   borderRadius: 2,
//                   overflow: "hidden",
//                   border: "1px solid var(--color-border)",
//                 }}
//               >
//                 <Box
//                   component="video"
//                   ref={videoRef}
//                   autoPlay
//                   playsInline
//                   muted
//                   sx={{
//                     width: "100%",
//                     height: 320,
//                     objectFit: "cover",
//                     display: "block",
//                     backgroundColor: "black",
//                     // Mirror preview like selfie, but keep captured image normal (unmirrored).
//                     transform: "scaleX(-1)",
//                   }}
//                 />
//               </Box>
//             )}

//             <Box
//               sx={{ mt: 2, display: "flex", justifyContent: "center", gap: 1 }}
//             >
//               <Button
//                 variant="outlined"
//                 onClick={startCamera}
//                 disabled={saving || !!cameraError}
//               >
//                 Restart
//               </Button>
//               <Button
//                 variant="contained"
//                 onClick={captureFromCamera}
//                 disabled={saving || !!cameraError}
//               >
//                 Capture
//               </Button>
//             </Box>
//             <canvas ref={canvasRef} style={{ display: "none" }} />
//           </Box>
//         ) : null}

//         {imageSrc ? (
//           <Box>
//             {noCrop ? (
//               /* ─── No-crop mode: show full image preview ─── */
//               <>
//                 <Box
//                   sx={{
//                     width: "100%",
//                     maxHeight: 360,
//                     borderRadius: 2,
//                     overflow: "hidden",
//                     backgroundColor: "var(--color-neutral-900-alt2)",
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                   }}
//                 >
//                   <Box
//                     component="img"
//                     src={imageSrc}
//                     alt="Preview"
//                     sx={{
//                       maxWidth: "100%",
//                       maxHeight: 360,
//                       objectFit: "contain",
//                       display: "block",
//                     }}
//                   />
//                 </Box>
//                 <Box
//                   sx={{ mt: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}
//                 >
//                   <Button variant="text" onClick={resetImage} disabled={saving}>
//                     Choose another
//                   </Button>
//                   {/* <Typography variant="caption" color="var(--color-text-secondary)">
//                     Full image (no crop)
//                   </Typography> */}
//                 </Box>
//               </>
//             ) : (
//               /* ─── Crop mode (default) ─── */
//               <>
//                 <Box
//                   sx={{
//                     position: "relative",
//                     width: "100%",
//                     height: 360,
//                     backgroundColor: "var(--color-neutral-900-alt2)",
//                     borderRadius: 2,
//                     overflow: "hidden",
//                   }}
//                 >
//                   <Cropper
//                     image={imageSrc}
//                     crop={crop}
//                     zoom={zoom}
//                     aspect={aspect || 1}
//                     onCropChange={setCrop}
//                     onZoomChange={setZoom}
//                     onCropComplete={onCropComplete}
//                     cropShape={cropShape}
//                     showGrid={false}
//                   />
//                 </Box>
//                 <Box
//                   sx={{
//                     mt: 2,
//                     display: "flex",
//                     alignItems: "center",
//                     gap: 1.5,
//                     px: 0.5,
//                   }}
//                 >
//                   <IconButton
//                     size="small"
//                     onClick={() => bumpZoom(-0.15)}
//                     disabled={saving || zoom <= ZOOM_MIN + 0.001}
//                     aria-label="Zoom out"
//                   >
//                     <RemoveIcon fontSize="small" />
//                   </IconButton>
//                   <Slider
//                     value={zoom}
//                     min={ZOOM_MIN}
//                     max={ZOOM_MAX}
//                     step={0.01}
//                     onChange={(_, v) => setZoom(Array.isArray(v) ? v[0] : v)}
//                     disabled={saving}
//                     aria-label="Zoom"
//                   />
//                   <IconButton
//                     size="small"
//                     onClick={() => bumpZoom(0.15)}
//                     disabled={saving || zoom >= ZOOM_MAX - 0.001}
//                     aria-label="Zoom in"
//                   >
//                     <AddIcon fontSize="small" />
//                   </IconButton>
//                 </Box>
//                 <Box
//                   sx={{ mt: 1.5, display: "flex", justifyContent: "space-between" }}
//                 >
//                   <Button variant="text" onClick={resetImage} disabled={saving}>
//                     Choose another
//                   </Button>
//                   <Typography variant="caption" color="var(--color-text-secondary)">
//                     Crop is locked to {aspectText}
//                   </Typography>
//                 </Box>
//               </>
//             )}
//           </Box>
//         ) : null}

//         <input
//           ref={fileInputRef}
//           type="file"
//           accept="image/*"
//           onChange={onFileSelected}
//           aria-hidden="true"
//           style={{
//             position: "absolute",
//             width: 1,
//             height: 1,
//             opacity: 0,
//             pointerEvents: "none",
//           }}
//         />
//       </DialogContent>

//       <DialogActions sx={{ px: 3, py: 2 }}>
//         <Button onClick={cancel} disabled={saving}>
//           Cancel
//         </Button>
//         <Button variant="contained" onClick={save} disabled={!canSave}>
//           {saving ? "Saving…" : "Use Photo"}
//         </Button>
//       </DialogActions>
//     </Dialog>
//   );
// }







import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import {
  Slider,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  Close as CloseIcon,
  Remove as RemoveIcon,
  PhotoCamera as PhotoCameraIcon,
  UploadFile as UploadFileIcon,
} from "@mui/icons-material";
import { toastAPI } from "../../services/toastBridge";
import { CloudUploadIcon } from "lucide-react";

const createImage = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", reject);
    img.setAttribute("crossOrigin", "anonymous");
    img.src = url;
  });

const getCroppedBlob = async (
  imageSrc,
  cropPixels,
  mimeType = "image/png",
  quality = 0.92,
) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  canvas.width = cropPixels.width;
  canvas.height = cropPixels.height;

  ctx.drawImage(
    image,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    cropPixels.width,
    cropPixels.height,
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
};

export default function SquareImagePickerDialog({
  open,
  title = "Select photo",
  enableCamera = false,
  aspect = 1,
  aspectLabel,
  cropShape = "rect",
  noCrop = false,
  onClose,
  onPick,
}) {
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const originalFileRef = useRef(null);

  const [mode, setMode] = useState(enableCamera ? "device" : "device"); // "device" | "camera"
  const [imageSrc, setImageSrc] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [saving, setSaving] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const ZOOM_MIN = 1;
  const ZOOM_MAX = 4;
  const bumpZoom = (delta) => {
    setZoom((z) => {
      const next = Number(z) + delta;
      return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number(next.toFixed(2))));
    });
  };

  const aspectText = useMemo(() => {
    if (aspectLabel) return aspectLabel;
    if (!aspect || typeof aspect !== "number") return "1:1";
    if (Math.abs(aspect - 2.5) < 0.001) return "5:2";
    if (Math.abs(aspect - 1) < 0.001) return "1:1";
    return `${aspect.toFixed(2)}:1`;
  }, [aspect, aspectLabel]);

  const canCamera =
    enableCamera &&
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia;

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError("");
    if (!canCamera) {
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
        await videoRef.current.play?.();
      }
    } catch {
      setCameraError("Unable to access camera. Please allow camera access.");
    }
  }, [canCamera]);

  useEffect(() => {
    if (!open) return;
    setMode("device");
    if (imageSrc?.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(imageSrc);
      } catch {
        // ignore
      }
    }
    setImageSrc("");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setSaving(false);
    setCameraError("");
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    if (mode !== "camera") {
      stopCamera();
      return;
    }
    startCamera();
    return () => stopCamera();
  }, [mode, open, startCamera, stopCamera]);

  const pickFromDevice = () => {
    // setTimeout improves reliability on some mobile browsers
    setTimeout(() => fileInputRef.current?.click?.(), 0);
  };

  const onFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type?.startsWith("image/")) {
      toastAPI.error("Please select a valid image");
      return;
    }
    originalFileRef.current = file;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    if (video.readyState < 2) {
      toastAPI.error("Camera is still loading. Please try again.");
      return;
    }
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // The preview is mirrored (selfie). Mirror the captured frame too so
    // what the user sees in the preview matches what gets cropped/saved.
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, width, height);
    ctx.restore();

    const dataUrl = canvas.toDataURL("image/png", 0.92);
    stopCamera();

    // Convert the captured frame to a File so originalFileRef is populated
    // (needed for the noCrop path and consistent with the file-upload flow).
    canvas.toBlob(
      (blob) => {
        if (blob) {
          originalFileRef.current = new File(
            [blob],
            `camera-${Date.now()}.png`,
            { type: "image/png" },
          );
        }
      },
      "image/png",
      0.92,
    );

    setImageSrc(dataUrl);
  };

  const onCropComplete = useCallback((_area, areaPixels) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const canSave = useMemo(
    () => !!imageSrc && (noCrop || !!croppedAreaPixels) && !saving,
    [croppedAreaPixels, imageSrc, noCrop, saving],
  );

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      if (noCrop) {
        // No cropping — use the original file as-is to preserve format & transparency
        const origFile = originalFileRef.current;
        if (!origFile) {
          toastAPI.error("No image selected");
          return;
        }
        const previewUrl = URL.createObjectURL(origFile);
        onPick?.({ file: origFile, previewUrl });
        onClose?.();
        return;
      }

      const blob = await getCroppedBlob(
        imageSrc,
        croppedAreaPixels,
        "image/jpeg",
        0.85,
      );
      if (!blob) {
        toastAPI.error("Could not crop image");
        return;
      }
      const file =
        blob instanceof File
          ? blob
          : new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
      const previewUrl = URL.createObjectURL(file);
      onPick?.({ file, previewUrl });
      onClose?.();
    } catch (e) {
      toastAPI.error(e?.message || "Could not crop image");
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    stopCamera();
    if (imageSrc?.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(imageSrc);
      } catch {
        // ignore
      }
    }
    onClose?.();
  };

  const resetImage = () => {
    if (imageSrc?.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(imageSrc);
      } catch {
        // ignore
      }
    }
    setImageSrc("");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    if (mode === "camera") {
      startCamera();
    }
  };

  return (
    <Dialog
      open={!!open}
      onClose={saving ? undefined : cancel}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="subtitle1" fontWeight={800}>
          {title}
        </Typography>
        <IconButton onClick={cancel} disabled={saving}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ pt: 2 }}>
        {enableCamera ? (
          <ToggleButtonGroup
            value={mode}
            exclusive
            onChange={(_, next) => next && setMode(next)}
            size="small"
            sx={{ mb: 2 }}
          >
            <ToggleButton value="device">
              <UploadFileIcon fontSize="small" style={{ marginRight: 6 }} />
              Device
            </ToggleButton>
            <ToggleButton value="camera" disabled={!canCamera}>
              <PhotoCameraIcon fontSize="small" style={{ marginRight: 6 }} />
              Camera
            </ToggleButton>
          </ToggleButtonGroup>
        ) : null}

        {!imageSrc && mode === "device" ? (
          <Box sx={{ py: 3, px: 2 }}>
            {/* Drag & Drop Area */}
            <Box
              sx={{
                border: "2px dashed var(--color-border)",
                borderRadius: 3,
                py: 5,
                px: 3,
                textAlign: "center",
                backgroundColor: "var(--color-surface-muted)",
                transition: "all 0.2s ease",
                "&:hover": {
                  borderColor: "var(--color-primary)",
                  backgroundColor: "var(--color-violet-alpha-8)",
                },
              }}
              onClick={pickFromDevice} // click karke bhi device picker khule
            >
              <Typography variant="body1" fontWeight={600} gutterBottom>
                Drop image here
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                or
              </Typography>

              <Button
                variant="contained"
                startIcon={<CloudUploadIcon />}
                disabled={saving}
                sx={{ borderRadius: 2, px: 4 }}
              >
                Select from Device
              </Button>
            </Box>
          </Box>
        ) : null}

        {!imageSrc && mode === "camera" ? (
          <Box>
            {cameraError ? (
              <Typography color="error" variant="body2">
                {cameraError}
              </Typography>
            ) : (
              <Box
                sx={{
                  borderRadius: 2,
                  overflow: "hidden",
                  border: "1px solid var(--color-border)",
                }}
              >
                <Box
                  component="video"
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  sx={{
                    width: "100%",
                    height: 320,
                    objectFit: "cover",
                    display: "block",
                    backgroundColor: "black",
                    // Mirror preview like selfie, but keep captured image normal (unmirrored).
                    transform: "scaleX(-1)",
                  }}
                />
              </Box>
            )}

            <Box
              sx={{ mt: 2, display: "flex", justifyContent: "center", gap: 1 }}
            >
              <Button
                variant="outlined"
                onClick={startCamera}
                disabled={saving || !!cameraError}
              >
                Restart
              </Button>
              <Button
                variant="contained"
                onClick={captureFromCamera}
                disabled={saving || !!cameraError}
              >
                Capture
              </Button>
            </Box>
            <canvas ref={canvasRef} style={{ display: "none" }} />
          </Box>
        ) : null}

        {imageSrc ? (
          <Box>
            {noCrop ? (
              /* ─── No-crop mode: show full image preview ─── */
              <>
                <Box
                  sx={{
                    width: "100%",
                    maxHeight: 360,
                    borderRadius: 2,
                    overflow: "hidden",
                    backgroundColor: "var(--color-neutral-900-alt2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Box
                    component="img"
                    src={imageSrc}
                    alt="Preview"
                    sx={{
                      maxWidth: "100%",
                      maxHeight: 360,
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                </Box>
                <Box
                  sx={{ mt: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <Button variant="text" onClick={resetImage} disabled={saving}>
                    Choose another
                  </Button>
                  {/* <Typography variant="caption" color="var(--color-text-secondary)">
                    Full image (no crop)
                  </Typography> */}
                </Box>
              </>
            ) : (
              /* ─── Crop mode (default) ─── */
              <>
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    height: 360,
                    backgroundColor: "var(--color-neutral-900-alt2)",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <Cropper
                    image={imageSrc}
                    crop={crop}
                    zoom={zoom}
                    aspect={aspect || 1}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={onCropComplete}
                    cropShape={cropShape}
                    showGrid={false}
                  />
                </Box>
                <Box
                  sx={{
                    mt: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    px: 0.5,
                  }}
                >
                  <IconButton
                    size="small"
                    onClick={() => bumpZoom(-0.15)}
                    disabled={saving || zoom <= ZOOM_MIN + 0.001}
                    aria-label="Zoom out"
                  >
                    <RemoveIcon fontSize="small" />
                  </IconButton>
                  <Slider
                    value={zoom}
                    min={ZOOM_MIN}
                    max={ZOOM_MAX}
                    step={0.01}
                    onChange={(_, v) => setZoom(Array.isArray(v) ? v[0] : v)}
                    disabled={saving}
                    aria-label="Zoom"
                  />
                  <IconButton
                    size="small"
                    onClick={() => bumpZoom(0.15)}
                    disabled={saving || zoom >= ZOOM_MAX - 0.001}
                    aria-label="Zoom in"
                  >
                    <AddIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Box
                  sx={{ mt: 1.5, display: "flex", justifyContent: "space-between" }}
                >
                  <Button variant="text" onClick={resetImage} disabled={saving}>
                    Choose another
                  </Button>
                  <Typography variant="caption" color="var(--color-text-secondary)">
                    Crop is locked to {aspectText}
                  </Typography>
                </Box>
              </>
            )}
          </Box>
        ) : null}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onFileSelected}
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            opacity: 0,
            pointerEvents: "none",
          }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={cancel} disabled={saving}>
          Cancel
        </Button>
        <Button variant="contained" onClick={save} disabled={!canSave}>
          {saving ? "Saving…" : "Use Photo"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}



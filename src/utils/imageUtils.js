export const fileToBase64Raw = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => {
      const base64WithPrefix = reader.result;
      const base64 = String(base64WithPrefix || "").split(",")[1] || "";
      resolve(base64);
    };
    reader.onerror = reject;
  });

export const captureMirroredDataUrl = (
  video,
  canvas,
  type = "image/jpeg",
  quality = 0.9,
) => {
  if (!video || !canvas) return "";
  const width = video.videoWidth || video.clientWidth || 640;
  const height = video.videoHeight || video.clientHeight || 480;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.save();
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, width, height);
  ctx.restore();

  return canvas.toDataURL(type, quality);
};

export const rawBase64ToDataUrl = (base64, mime = "image/jpeg") => {
  if (!base64) return "";
  return `data:${mime};base64,${base64}`;
};

export const validateImageFile = (
  file,
  {
    maxSizeMB = 2,
    allowedTypes = ["image/jpeg", "image/jpg", "image/png"],
  } = {},
) => {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: "Only JPG, JPEG, or PNG images are allowed." };
  }
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, error: `Image must be smaller than ${maxSizeMB}MB.` };
  }
  return { valid: true, error: "" };
};

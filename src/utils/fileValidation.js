export const STRICT_UPLOAD_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

export const STRICT_UPLOAD_MAX_BYTES = 1024 * 1024; // 1MB

export function getStrictUploadValidationError(file) {
  if (!file) return "Please select a file";
  if (!(file instanceof File)) return "Invalid file";
  if (file.size > STRICT_UPLOAD_MAX_BYTES) return "Max file size is 1MB";
  if (!STRICT_UPLOAD_ALLOWED_MIME_TYPES.includes(file.type)) {
    return "Only JPG, PNG, or PDF files are allowed";
  }
  return null;
}


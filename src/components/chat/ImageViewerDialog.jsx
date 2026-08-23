import {
  Box,
  Dialog,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DownloadIcon from "@mui/icons-material/Download";
import { formatTime } from "./chatUtils";
import { useEffect, useMemo, useState } from "react";

const getFileNameFromUrl = (url) => {
  if (!url) return "";
  try {
    const u = new URL(String(url), window.location.href);
    const name = u.pathname.split("/").pop() || "";
    return decodeURIComponent(name);
  } catch {
    const raw = String(url);
    const noQuery = raw.split("?")[0].split("#")[0];
    return (noQuery.split("/").pop() || "").trim();
  }
};

export default function ImageViewerDialog({
  open,
  images,
  initialIndex = 0,
  onClose,
}) {
  const list = Array.isArray(images) ? images : [];
  const [index, setIndex] = useState(initialIndex || 0);

  useEffect(() => {
    if (!open) return;
    setIndex(initialIndex || 0);
  }, [initialIndex, open]);

  const active = list[index] || null;
  const canPrev = index > 0;
  const canNext = index < list.length - 1;

  const imageName = useMemo(() => {
    return active?.name || getFileNameFromUrl(active?.url) || "Image";
  }, [active?.name, active?.url]);

  const download = () => {
    const url = active?.url;
    if (!url) return;
    const a = document.createElement("a");
    a.href = String(url);
    a.download = imageName || "image";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <Dialog
      open={!!open}
      onClose={onClose}
      fullScreen
      sx={{ zIndex: 2000 }}
      PaperProps={{
        sx: {
          backgroundColor: "rgba(0,0,0,0.92)",
          color: "var(--color-surface)",
        },
      }}
    >
      <Box sx={{ position: "relative", height: "100vh", width: "100vw" }}>
        <Box
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            zIndex: 3,
            display: "flex",
            gap: 1,
          }}
        >
          <IconButton
            onClick={onClose}
            sx={{ color: "white", border: "1px solid rgba(255,255,255,0.2)" }}
            title="Close"
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {canPrev && (
          <IconButton
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            sx={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 3,
              color: "white",
              border: "1px solid rgba(255,255,255,0.2)",
              backgroundColor: "rgba(0,0,0,0.25)",
              "&:hover": { backgroundColor: "rgba(0,0,0,0.4)" },
            }}
            title="Previous"
          >
            <ChevronLeftIcon />
          </IconButton>
        )}

        {canNext && (
          <IconButton
            onClick={() => setIndex((i) => Math.min(list.length - 1, i + 1))}
            sx={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 3,
              color: "white",
              border: "1px solid rgba(255,255,255,0.2)",
              backgroundColor: "rgba(0,0,0,0.25)",
              "&:hover": { backgroundColor: "rgba(0,0,0,0.4)" },
            }}
            title="Next"
          >
            <ChevronRightIcon />
          </IconButton>
        )}

        <Box
          sx={{
            position: "absolute",
            top: 16,
            left: 16,
            right: 16,
            zIndex: 2,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <Box sx={{ textAlign: "center", maxWidth: "min(920px, 100%)" }}>
            <Typography variant="subtitle2" fontWeight={900} noWrap>
              {imageName}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              {formatTime(active?.createdAt)}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            height: "100%",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            px: { xs: 2, md: 8 },
          }}
        >
          {active?.url && (
            <Box
              component="img"
              src={String(active.url)}
              alt={imageName}
              sx={{
                maxHeight: "82vh",
                maxWidth: "100%",
                objectFit: "contain",
                borderRadius: 2,
                boxShadow: "0 18px 60px rgba(0,0,0,0.55)",
              }}
            />
          )}
        </Box>

        <Box
          sx={{
            position: "absolute",
            left: 16,
            bottom: 16,
            right: 16,
            zIndex: 2,
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
            alignItems: "flex-end",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" fontWeight={900} sx={{ opacity: 0.9 }}>
              {active?.senderName || "Unknown"}
            </Typography>
            {!!active?.messageText && (
              <Typography
                variant="caption"
                sx={{ display: "block", opacity: 0.8 }}
                noWrap
              >
                {active.messageText}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="caption" sx={{ opacity: 0.75 }}>
              {list.length ? `${index + 1} / ${list.length}` : ""}
            </Typography>
            <IconButton
              onClick={download}
              sx={{ color: "white", border: "1px solid rgba(255,255,255,0.2)" }}
              title="Download"
            >
              <DownloadIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
}

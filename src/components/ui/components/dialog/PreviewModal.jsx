import React, { useRef, useState } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Stack, Box, Divider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import html2pdf from "html2pdf.js";
import dayjs from "dayjs";
import CardShimmer from "../../../common/shimmer/CardShimmer";

export default function PreviewModal({
  open,
  onClose,
  title,
  children,
  loading = false,
  showDownload = false,
  downloadFileName,
  maxWidth = "lg",
  fullWidth = true,
}) {
  const contentRef = useRef(null);
  const [processing, setProcessing] = useState(false);

  const getDefaultFileName = (prefix) => {
    const stamp = dayjs().format("YYYY-MM-DD_HHmmss");
    return `${prefix}_${stamp}.pdf`;
  };

  const buildPdf = (fileName) =>
    html2pdf()
      .set({
        margin: [10, 10, 14, 10],
        filename: fileName,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, allowTaint: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] },
      })
      .from(contentRef.current);

  const handleDownload = async () => {
    if (!contentRef.current || processing) return;
    setProcessing(true);
    try {
      await buildPdf(
        downloadFileName || getDefaultFileName("Preview"),
      ).save();
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
    >
      <DialogTitle
        sx={{
          pr: 6,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" color="var(--color-primary)">
          {title || "Preview"}
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent
        sx={{
          p: 0,
          position: "relative",
        }}
      >
        {(loading || processing) && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "var(--color-white-alpha-70)",
              zIndex: 2,
              p: 3,
            }}
          >
            <CardShimmer height={260} lines={3} />
          </Box>
        )}

        <Box
          ref={contentRef}
          sx={{
            bgcolor: "var(--color-surface)",
            p: 2,
          }}
        >
          {children}
        </Box>
      </DialogContent>

      {(showDownload) && (
        <Stack direction="row" spacing={2} justifyContent="center" sx={{ p: 3 }}>
          {showDownload && (
            <PrimaryButton
              variant="outlined"
              onClick={handleDownload}
              disabled={loading || processing}
            >
              Download
            </PrimaryButton>
          )}
          <ExportPdfButton variant="outlined" onClick={onClose}>
            Close
          </ExportPdfButton>
        </Stack>
      )}
    </Dialog>
  );
}

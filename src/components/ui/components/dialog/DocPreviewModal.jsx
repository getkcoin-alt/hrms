import React, { useRef, useState } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Stack, Box, Divider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import html2pdf from "html2pdf.js";
import dayjs from "dayjs";
import { toastAPI } from "../../../../services/toastBridge";
import CardShimmer from "../../../common/shimmer/CardShimmer";

export default function PreviewModal({
  open,
  onClose,
  children,
  loading = false,
  showPrint = false,
  showDownload = false,
  printFileName,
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

  const handlePrint = async () => {
    if (!contentRef.current || processing) return;
    setProcessing(true);
    try {
      const pdf = await buildPdf(
        printFileName || getDefaultFileName("Print"),
      ).toPdf().get("pdf");
      const blob = pdf.output("blob");
      const blobUrl = URL.createObjectURL(blob);

      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.src = blobUrl;
      document.body.appendChild(iframe);

      iframe.onload = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
          document.body.removeChild(iframe);
        }, 1000);
      };
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (!contentRef.current || processing) return;
    setProcessing(true);
    try {
      await buildPdf(
        downloadFileName || getDefaultFileName("Preview"),
      ).save();
      toastAPI.success("Download started");
    } catch (error) {
      toastAPI.error("Failed to download document",error);
    } finally {
      setProcessing(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
    >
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
        >
          {children}
        </Box>
      </DialogContent>

      {(showPrint || showDownload) && (
        <Stack direction="row" spacing={2} justifyContent="center" sx={{ p: 3 }}>
          {showPrint && (
            <PrimaryButton
              variant="outlined"
              onClick={handlePrint}
              disabled={loading || processing}
            >
              Print
            </PrimaryButton>
          )}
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

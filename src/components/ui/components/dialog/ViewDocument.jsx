import React, { useEffect, useRef, useState } from "react";
import { Typography, Box, Button, Stack, Snackbar, Alert } from "@mui/material";
import dayjs from "dayjs";
import { Document, Page, pdfjs } from "react-pdf";
import PreviewModal from "./DocPreviewModal";
import { API_BASE_URL } from "../../../../api/endpoints";
import { toastAPI } from "../../../../services/toastBridge";
import CardShimmer from "../../../common/shimmer/CardShimmer";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const PURPLE = "var(--color-primary)";

export default function ViewDocument({
  open,
  onClose,
  document,
  loading: externalLoading = false,
  fetchBlob,
}) {
  const [loading, setLoading] = useState(true);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageWidth, setPageWidth] = useState(0);
  const [pdfError, setPdfError] = useState("");
  const [previewAlertOpen, setPreviewAlertOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [blobUrl, setBlobUrl] = useState("");
  const pdfContainerRef = useRef(null);
  const blobUrlRef = useRef("");

  const {
    documentId,
    employeeName,
    originalFileName,
    documentName = "Document",
    documentType = "PDF",
    fileUrl,
  } = document || {};

  const isPdf =
    documentType?.toUpperCase() === "PDF" ||
    (fileUrl && fileUrl.toLowerCase().endsWith(".pdf"));

  useEffect(() => {
    if (!open) {
      setLoading(true);
      setNumPages(0);
      setPageNumber(1);
      setPdfError("");
      return;
    }
    setLoading(!!fileUrl);
  }, [open, fileUrl]);

  useEffect(() => {
    if (!open || !fileUrl || !isPdf) return;
    const el = pdfContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.max(240, el.clientWidth - 32);
      setPageWidth(nextWidth);
    };

    updateWidth();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }

    const resizeObserver = new ResizeObserver(() => updateWidth());
    resizeObserver.observe(el);
    return () => resizeObserver.disconnect();
  }, [open, fileUrl, isPdf]);

  useEffect(() => {
    if (open && fileUrl && isPdf) {
      setLoading(true);
      setPdfError("");
      setPreviewAlertOpen(false);
    }
  }, [open, fileUrl, isPdf, pageNumber, reloadKey]);

  useEffect(() => {
    if (open && isPdf && !externalLoading && !fileUrl) {
      setPdfError("Failed to preview document — unavailable or crashed");
    }
  }, [open, isPdf, externalLoading, fileUrl]);

  useEffect(() => {
    if (!open) {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      setBlobUrl("");
      blobUrlRef.current = "";
      return;
    }
    if (!isPdf || !documentId || !fetchBlob) {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      setBlobUrl("");
      blobUrlRef.current = "";
      return;
    }

    let active = true;
    setLoading(true);
    setPdfError("");

    fetchBlob(documentId)
      .then((blob) => {
        if (!active) return;
        if (!(blob instanceof Blob)) {
          return;
        }
        if (blob.type && !blob.type.includes("pdf")) {
          return;
        }
        const nextUrl = URL.createObjectURL(blob);
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        setBlobUrl(nextUrl);
        blobUrlRef.current = nextUrl;
        setReloadKey((prev) => prev + 1);
      })
      .catch((err) => {
        // console.log(err, "Error fetching blob");
        if (!active) return;
        setPdfError(
          err?.message || "Failed to load document. Please try again.",
        );
      })
      .finally(() => {
        if (!active) return;
        setBlobUrl("");
        blobUrlRef.current = "";
      });

    return () => {
      active = false;
    };
  }, [open, isPdf, documentId, fetchBlob]);

  useEffect(() => {
    if (!numPages) return;
    setPageNumber((prev) => Math.min(Math.max(prev, 1), numPages));
  }, [numPages]);

  useEffect(() => {
    if (pdfError) {
      setPreviewAlertOpen(true);
    }
  }, [pdfError]);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : undefined;

  const shouldAttachAuth = (url) => {
    if (!url || typeof url !== "string") return false;
    if (API_BASE_URL && url.startsWith(API_BASE_URL)) return true;
    if (typeof window === "undefined") return false;
    try {
      const resolved = new URL(url, window.location.origin);
      return resolved.origin === window.location.origin;
    } catch {
      return false;
    }
  };

  const getProxiedUrl = (url) => {
    if (!url) return url;
    if (!import.meta.env.DEV) return url;
    try {
      const resolved = new URL(url, window.location.origin);
      if (resolved.origin === window.location.origin) return url;
      return `/pdf-proxy${resolved.pathname}${resolved.search}`;
    } catch {
      return url;
    }
  };

  const resolvePdfSource = () => {
    if (!fileUrl) return null;
    if (typeof fileUrl === "string") {
      const trimmed = fileUrl.trim();
      if (trimmed.startsWith("data:application/pdf")) return trimmed;
      const base64Pattern = /^[A-Za-z0-9+/]+=*$/;
      if (base64Pattern.test(trimmed) && trimmed.length > 200) {
        return `data:application/pdf;base64,${trimmed}`;
      }
      if (shouldAttachAuth(trimmed)) {
        return {
          url: trimmed,
          withCredentials: true,
          httpHeaders: authHeaders,
        };
      }
      return getProxiedUrl(trimmed);
    }
    return fileUrl;
  };

  const title = `${documentName} (${documentType})`;
  const timeStamp = dayjs().format("YYYYMMDD_HHmmss");
  const baseName =
    employeeName || documentName || originalFileName || "Document";
  const safeName = String(baseName)
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_-]/g, "");
  const printFileName = `Document_${safeName}_${timeStamp}.pdf`;
  const downloadFileName = printFileName;

  const handleDownload = async () => {
    if (!fileUrl || downloading) return;
    setDownloading(true);
    try {
      if (blobUrl) {
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = downloadFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toastAPI.success("Download started");
        return;
      }

      if (fetchBlob && documentId) {
        const blob = await fetchBlob(documentId);
        const tempUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = tempUrl;
        link.download = downloadFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(tempUrl);
        toastAPI.success("Download started");
        return;
      }

      const source = resolvePdfSource();
      if (!source) throw new Error("File not available.");

      if (typeof source === "string") {
        const res = await fetch(getProxiedUrl(source), {
          mode: "cors",
          credentials: "omit",
        });
        if (!res.ok) throw new Error("Failed to download file");
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = downloadFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
        toastAPI.success("Download started");
        return;
      }

      const res = await fetch(source.url, {
        mode: "cors",
        credentials: source.withCredentials ? "include" : "omit",
        headers: source.httpHeaders,
      });
      if (!res.ok) throw new Error("Failed to download file");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = downloadFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      toastAPI.success("Download started");
    } catch (err) {
      toastAPI.error(err?.message || "Failed to download document");
    } finally {
      setDownloading(false);
    }
  };

  if (!open) return null;

  return (
    <PreviewModal
      size="sm"
      open={open}
      onClose={onClose}
      title={title}
      loading={externalLoading || loading}
      showPrint={false}
    >
      <Snackbar
        open={previewAlertOpen}
        onClose={() => setPreviewAlertOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        autoHideDuration={4000}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={() => setPreviewAlertOpen(false)}
        >
          Failed to preview document — unavailable or crashed
        </Alert>
      </Snackbar>
      {fileUrl ? (
        isPdf ? (
          <Box
            sx={{
              height: "auto",
              minHeight: "70vh",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              bgcolor: PURPLE,
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              alignItems="center"
              justifyContent="space-between"
              sx={{
                position: "fixed",
                top: 0,
                px: 2,
                py: 1.5,
                bgcolor: "var(--color-surface)",
                borderBottom: "1px solid var(--color-indigo-alpha-20)",
              }}
            >
              <Typography fontWeight={600} color={PURPLE}>
                {title}
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  Page {pageNumber} / {numPages || "—"}
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleDownload}
                  disabled={!fileUrl || downloading}
                  sx={{
                    borderColor: PURPLE,
                    color: PURPLE,
                    "&:hover": { borderColor: PURPLE, bgcolor: "var(--color-indigo-50-alt4)" },
                  }}
                >
                  {downloading ? "Downloading..." : "Download"}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  disabled={pageNumber <= 1}
                  onClick={() => setPageNumber((prev) => Math.max(1, prev - 1))}
                  sx={{
                    borderColor: PURPLE,
                    color: PURPLE,
                    "&:hover": { borderColor: PURPLE, bgcolor: "var(--color-indigo-50-alt4)" },
                  }}
                >
                  Previous
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  disabled={!numPages || pageNumber >= numPages}
                  onClick={() =>
                    setPageNumber((prev) => Math.min(numPages, prev + 1))
                  }
                  sx={{
                    borderColor: PURPLE,
                    color: PURPLE,
                    "&:hover": { borderColor: PURPLE, bgcolor: "var(--color-indigo-50-alt4)" },
                  }}
                >
                  Next
                </Button>
              </Stack>
            </Stack>
            <Box
              ref={pdfContainerRef}
              sx={{
                width: "100%",
                overflow: "scroll",
                bgcolor: PURPLE,
                p: { xs: 1.5, sm: 2.5 },
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Box>
                {pdfError ? (
                  <Box sx={{ p: 3, textAlign: "center" }}>
                    <Typography color="error" sx={{ mb: 1.5 }}>
                      {pdfError}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => {
                        setPdfError("");
                        setLoading(true);
                        setReloadKey((prev) => prev + 1);
                      }}
                      sx={{
                        borderColor: PURPLE,
                        color: PURPLE,
                        "&:hover": { borderColor: PURPLE, bgcolor: "var(--color-indigo-50-alt4)" },
                      }}
                    >
                      Try Again
                    </Button>
                  </Box>
                ) : (
                  <Document
                    key={reloadKey}
                    file={blobUrl || resolvePdfSource()}
                    onLoadSuccess={({ numPages: total }) => {
                      setNumPages(total || 0);
                      setPageNumber(1);
                    }}
                    onLoadError={(err) => {
                      setPdfError(
                        err?.message || "Failed to load PDF. Please try again.",
                      );
                      setLoading(false);
                    }}
                    onSourceError={(err) => {
                      setPdfError(
                        err?.message || "PDF source error. Please try again.",
                      );
                      setLoading(false);
                    }}
                    loading={
                      <Box sx={{ p: 3 }}>
                        <CardShimmer height={420} lines={2} />
                      </Box>
                    }
                    error={
                      <Typography sx={{ p: 3 }} color="error">
                        Failed to load PDF. Please try again.
                      </Typography>
                    }
                  >
                    <Page
                      pageNumber={pageNumber}
                      width={pageWidth || undefined}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      onRenderSuccess={() => setLoading(false)}
                      onRenderError={(err) => {
                        setPdfError(
                          err?.message ||
                            "Failed to render PDF page. Please try again.",
                        );
                        setLoading(false);
                      }}
                    />
                  </Document>
                )}
              </Box>
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "70vh",
              bgcolor: PURPLE,
              p: 2,
            }}
          >
            <img
              src={fileUrl}
              alt="Document Preview"
              style={{
                maxWidth: "100%",
                maxHeight: "70vh",
                objectFit: "contain",
                background: "var(--color-surface)",
                borderRadius: 8,
                padding: "12px",
                boxShadow: "0 8px 20px var(--color-black-alpha-12)",
              }}
              onLoad={() => setLoading(false)}
              onError={() => setLoading(false)}
            />
          </Box>
        )
      ) : (
        <Typography
          color="text.secondary"
          sx={{ p: 4, textAlign: "center", bgcolor: PURPLE }}
        >
          Loading document preview...
        </Typography>
      )}
    </PreviewModal>
  );
}

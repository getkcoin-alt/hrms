

import React, { useEffect, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    IconButton,
    Typography,
    Box,
    Stack,
    Chip,
    CircularProgress,
    Button,
    Tabs,
    Tab,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import documentService from "../../../../api/services/document.service";
import { toastAPI } from "../../../../services/toastBridge";
import { formatDateReadable } from "../../../../utils/dateFormat";

export default function EmployeeDocumentsModal({
    open,
    onClose,
    userId,
    onActionSuccess, // 👈 important
}) {
    const [loading, setLoading] = useState(false);
    const [documents, setDocuments] = useState([]);
    const [activeTab, setActiveTab] = useState(0);

    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");


    const [rejectOpen, setRejectOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState("");
    const [rejectDocId, setRejectDocId] = useState(null);

    const normalizeStatus = (status) => status?.toUpperCase();

    useEffect(() => {
        if (!open || !userId) return;
        fetchDocuments();
    }, [open, userId]);

    useEffect(() => {
        if (documents.length > 0) {
            setActiveTab(0);
        }
    }, [documents]);

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const res = await documentService.viewEmployeeAllDocuments(userId);
            setDocuments(res?.data || []);
        } catch (err) {
            toastAPI.error(
                err?.response?.data?.message || "Failed to load documents"
            );
        } finally {
            setLoading(false);
        }
    };

    const handlePreviewOpen = (url) => {
        if (!url) return;
        setPreviewUrl(url);
        setPreviewOpen(true);
    };

    const handlePreviewClose = () => {
        setPreviewOpen(false);
        setPreviewUrl("");
    };

    // ✅ APPROVE
    const handleApprove = async (docId) => {
        try {
            await documentService.approveDocument(docId);

            toastAPI.success("Approved successfully");

            setDocuments((prev) =>
                prev.map((doc) =>
                    doc.documentId === docId
                        ? {
                            ...doc,
                            status: "APPROVED",
                            approvedAt: new Date().toISOString(),
                        }
                        : doc
                )
            );

            if (onActionSuccess) onActionSuccess();
        } catch (err) {
            toastAPI.error("Failed to approve");
        }
    };

    // ✅ REJECT
    const handleRejectClick = (docId) => {
        setRejectDocId(docId);
        setRejectReason("");
        setRejectOpen(true);
    };

    const handleRejectSubmit = async () => {
        if (!rejectReason.trim()) {
            toastAPI.error("Reason is required");
            return;
        }

        try {
            await documentService.rejectDocument(rejectDocId, rejectReason);

            toastAPI.success("Rejected successfully");

            setDocuments((prev) =>
                prev.map((doc) =>
                    doc.documentId === rejectDocId
                        ? {
                            ...doc,
                            status: "REJECTED",
                            rejectionReason: rejectReason,
                        }
                        : doc
                )
            );

            setRejectOpen(false);

            if (onActionSuccess) onActionSuccess();
        } catch (err) {
            toastAPI.error("Failed to reject");
        }
    };

    const getStatusChip = (status) => {
        const s = normalizeStatus(status);

        if (s === "APPROVED")
            return <Chip label="Approved" color="success" size="small" />;
        if (s === "REJECTED")
            return <Chip label="Rejected" color="error" size="small" />;
        return <Chip label="Pending" color="warning" size="small" />;
    };

    const currentDoc = documents[activeTab];

    return (
        <>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
                <DialogTitle>
                    Employee Documents
                    <IconButton
                        onClick={onClose}
                        sx={{ position: "absolute", right: 10, top: 10 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent>
                    {loading ? (
                        <Box textAlign="center" py={4}>
                            <CircularProgress />
                        </Box>
                    ) : documents.length === 0 ? (
                        <Typography>No documents found</Typography>
                    ) : (
                        <>
                            {/* Tabs */}
                            <Tabs
                                value={activeTab}
                                onChange={(e, newValue) => setActiveTab(newValue)}
                                variant="scrollable"
                                scrollButtons="auto"
                                sx={{ mb: 2 }}
                            >
                                {documents.map((doc, index) => (
                                    <Tab
                                        key={doc.documentId}
                                        label={doc.documentName || `Doc ${index + 1}`}
                                    />
                                ))}
                            </Tabs>

                            {/* Active Document */}
                            {currentDoc && (
                                <Box
                                    sx={{
                                        border: "1px solid #eee",
                                        borderRadius: 2,
                                        p: 2,
                                    }}
                                >
                                    <Stack direction="row" spacing={3}>
                                        {/* PREVIEW */}
                                        <Box
                                            sx={{ cursor: "zoom-in" }}
                                            onClick={() => handlePreviewOpen(currentDoc.fileUrl)}
                                        >
                                            {currentDoc.fileUrl?.includes("pdf") ? (
                                                <iframe
                                                    src={currentDoc.fileUrl}
                                                    width="300"
                                                    height="400"
                                                    title="PDF Preview"
                                                    style={{ borderRadius: 6 }}
                                                />
                                            ) : (
                                                <img
                                                    src={currentDoc.fileUrl}
                                                    alt="doc"
                                                    width={200}
                                                    style={{ borderRadius: 6 }}
                                                />
                                            )}
                                        </Box>

                                        {/* DETAILS */}
                                        <Box flex={1}>
                                            <Typography fontWeight={600}>
                                                {currentDoc.documentName}
                                            </Typography>

                                            <Typography variant="body2" mt={1}>
                                                Type: {currentDoc.documentType}
                                            </Typography>

                                            <Typography variant="body2">
                                                Upload:{" "}
                                                {formatDateReadable(
                                                    currentDoc.uploadDate,
                                                    "-"
                                                )}
                                            </Typography>

                                            <Box mt={2}>
                                                {getStatusChip(currentDoc.status)}
                                            </Box>

                                            {/* REJECT REASON */}
                                            {normalizeStatus(currentDoc.status) === "REJECTED" && (
                                                <Typography color="error" mt={1}>
                                                    Reason: {currentDoc.rejectionReason || "-"}
                                                </Typography>
                                            )}

                                            {/* APPROVED DATE */}
                                            {normalizeStatus(currentDoc.status) === "APPROVED" &&
                                                currentDoc.approvedAt && (
                                                    <Typography color="success.main" mt={1}>
                                                        Approved At:{" "}
                                                        {formatDateReadable(
                                                            currentDoc.approvedAt,
                                                            "-"
                                                        )}
                                                    </Typography>
                                                )}
                                        </Box>

                                        {/* ACTIONS */}
                                        <Stack spacing={1}>
                                            <Button
                                                variant="contained"
                                                color="success"
                                                size="small"
                                                disabled={
                                                    normalizeStatus(currentDoc.status) === "APPROVED"
                                                }
                                                onClick={() =>
                                                    handleApprove(currentDoc.documentId)
                                                }
                                            >
                                                Approve
                                            </Button>

                                            <Button
                                                variant="outlined"
                                                color="error"
                                                size="small"
                                                disabled={
                                                    normalizeStatus(currentDoc.status) === "REJECTED"
                                                }
                                                onClick={() => handleRejectClick(currentDoc.documentId)}
                                            >
                                                Reject
                                            </Button>
                                        </Stack>
                                    </Stack>
                                </Box>
                            )}
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* FULL PREVIEW */}
            <Dialog open={previewOpen} onClose={handlePreviewClose} fullWidth maxWidth="lg">
                <DialogTitle>
                    Preview
                    <IconButton
                        onClick={handlePreviewClose}
                        sx={{ position: "absolute", right: 10, top: 10 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent>
                    <Box textAlign="center">
                        {previewUrl?.includes("pdf") ? (
                            <iframe
                                src={previewUrl}
                                width="100%"
                                height="600px"
                                title="Full Preview"
                            />
                        ) : (
                            <img
                                src={previewUrl}
                                alt="preview"
                                style={{
                                    maxWidth: "100%",
                                    maxHeight: "80vh",
                                    borderRadius: 8,
                                }}
                            />
                        )}
                    </Box>
                </DialogContent>
            </Dialog>


            <Dialog open={rejectOpen} onClose={() => setRejectOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    Reject Document
                    <IconButton
                        onClick={() => setRejectOpen(false)}
                        sx={{ position: "absolute", right: 10, top: 10 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent>
                    <Box mt={1}>
                        <Typography variant="body2" mb={1}>
                            Please enter rejection reason:
                        </Typography>

                        <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            rows={4}
                            style={{
                                width: "100%",
                                borderRadius: 6,
                                border: "1px solid #ccc",
                                padding: "10px",
                                fontSize: "14px",
                            }}
                        />
                    </Box>

                    <Stack direction="row" spacing={2} mt={3} justifyContent="flex-end">
                        <Button onClick={() => setRejectOpen(false)}>Cancel</Button>

                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleRejectSubmit}
                        >
                            Reject
                        </Button>
                    </Stack>
                </DialogContent>
            </Dialog>
        </>
    );
}
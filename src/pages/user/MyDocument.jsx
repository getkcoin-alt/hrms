import React, { useState } from "react";
import { Box, IconButton, Stack, Typography, useMediaQuery } from "@mui/material";
import { Link } from "react-router-dom";
import { Edit, Delete } from "@mui/icons-material";
import AddIcon from "@mui/icons-material/Add";
import MenuIcon from "@mui/icons-material/Menu";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import userDocumentService from "../../api/services/userDocument.service";
import { toastAPI } from "../../services/toastBridge";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { Tooltip } from "@mui/material";


export default function MyDocumentPage() {
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [tableError, setTableError] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState(null);

  const isMobile = useMediaQuery("(max-width:800px)");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    items: documents,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],
    onError: (e) => {
      const msg =
        e?.response?.data?.message || e?.message || "Failed to load documents";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await userDocumentService.getAllDocuments(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );
      if (res?.success === false) {
        const msg = res?.message || "Failed to load documents";
        setTableError(msg);
        return { items: [], hasMore: false };
      }
      setTableError(null);
      return { items: res?.data || [], total: res?.total ?? res?.count ?? null };
    },
  });

  const handleDelete = async () => {
    // console.log('clickeddjbjdnsd')
    if (!documentToDelete?.documentId) return;
    try {
      await userDocumentService.deleteDocument(documentToDelete.documentId);
      reset();
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
    setDeleteDialogOpen(false);
    setDocumentToDelete(null);
  };

  const openInNewTab = (url) => {
    if (!url || typeof url !== "string") return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleView = async (row) => {
    if (!row?.documentId) return;
    try {
      const response = await userDocumentService.viewDocument(row.documentId);
      const url = response?.data?.fileUrl;
      if (!url) {
        toastAPI.error("File URL not available");
        return;
      }
      openInNewTab(url);
    } catch (err) {
      toastAPI.error(err?.response?.data?.message || "Failed to open document");
    }
  };

  const columns = [
    {
      id: "srNo",
      label: "Sr.No.",
      minWidth: 80,
      renderCell: (_, index) => index + 1,
    },
    {
      id: "documentName",
      label: "Document Name",
      minWidth: 220,
      renderCell: (row) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <img src="/assets/icons/DocumentIcon.svg" alt="doc" width={20} />
          <span>{row.documentName}</span>
        </Stack>
      ),
    },
    {
      id: "documentType",
      label: "Document Type",
      minWidth: 150,
      renderCell: (row) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <img
            src={
              row.documentType === "PDF"
                ? "/assets/icons/PdfDownload.svg"
                : "/assets/icons/Image.svg"
            }
            width={28}
            alt="type"
          />
          <span>{row.documentType}</span>
        </Stack>
      ),
    },
    {
      id: "uploadDate",
      label: "Upload Date",
      minWidth: 150,
      renderCell: (row) => {
        // Agar uploadDate nahi hai to blank ya "-"
        if (!row.uploadDate) return "-";

        const date = new Date(row.uploadDate);

        // dd-mm-yyyy format (Indian style)
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // +1 kyunki month 0 se shuru hota hai
        const year = date.getFullYear();

        return `${day}-${month}-${year}`;
      },
    },
    {
      id: "status",
      label: "Status",
      minWidth: 200,
      renderCell: (row) => {
        const status = row.status?.toUpperCase();
        const reason = row.rejectionReason || "-";

        return (
          <Stack spacing={0.5}>
            {/* STATUS TEXT */}
            <Typography
              variant="body2"
              fontWeight={500}
              color={
                status === "APPROVED"
                  ? "success.main"
                  : status === "REJECTED"
                    ? "error.main"
                    : "warning.main"
              }
            >
              {status === "APPROVED"
                ? "Approved"
                : status === "REJECTED"
                  ? "Rejected"
                  : "Pending"}
            </Typography>

            {/* REJECTION REASON */}
            {status === "REJECTED" && (
              <Tooltip title={reason} arrow>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    maxWidth: 140,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    cursor: "pointer",
                  }}
                >
                  {reason}
                </Typography>
              </Tooltip>
            )}
          </Stack>
        );
      },
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1} justifyContent="center">
          <IconButton size="small" onClick={() => handleView(row)}>
            <img
              src="/assets/icons/eye.svg"
              alt="view"
              width={18}
              height={18}
            />
          </IconButton>
          {/* <IconButton
            size="small"
            component={Link}
            to={`/document/update/${row.documentId}`}
          >
            <Edit fontSize="small" color="primary" />
          </IconButton> */}
          <IconButton
            size="small"
            onClick={() => {
              // console.log('clicked')
              setDeleteDialogOpen(true);
              setDocumentToDelete(row);
            }}
          >
            <Delete fontSize="small" color="error" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600}>
            Document Details
          </Typography>
        </Box>

        {!isMobile ? (
          <PrimaryButton
            component={Link}
            to="/documents/add"
            startIcon={<AddIcon />}
          >
            Add Document
          </PrimaryButton>
        ) : (
          <IconButton onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {isMobile && mobileMenuOpen && (
        <Box sx={{ mb: 2 }}>
          <PrimaryButton
            fullWidth
            component={Link}
            to="/documents/add"
            startIcon={<AddIcon />}
          >
            Add Document
          </PrimaryButton>
        </Box>
      )}

      {tableError ? (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{tableError}</Typography>
        </Box>
      ) : null}

      {!loading && documents.length === 0 && !searchKeyValue?.trim() ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            gap: 3,
            py: 8,
            textAlign: "center",
          }}
        >
          <img
            src="/assets/images/NoData.svg"
            alt="No attendance data"
            style={{ maxWidth: "320px", height: "auto" }}
          />
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={documents}
          loading={loading}
          infiniteScroll={{
            enabled: true,
            hasMore,
            loading: loadingMore,
            onLoadMore: loadMore,
          }}
          onSearch={(value) => {
            setSearchKeyValue(value);
          }}
          searchValue={searchKeyValue}
          searchDebounceMs={700}
        />
      )}

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setDocumentToDelete(null);
        }}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this document?"
      />
    </Box>
  );
}

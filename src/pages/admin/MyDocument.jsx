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

import { toastAPI } from "../../services/toastBridge";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { formatDateReadable } from "../../utils/dateFormat";
import EmployeeDocumentsModal from "../../components/ui/components/dialog/EmployeeDocumentModal";
import documentService from "../../api/services/document.service";


export default function MyDocumentPage() {
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [tableError, setTableError] = useState(null);
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const isMobile = useMediaQuery("(max-width:800px)");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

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
      const res = await documentService.getDocumentsPaginated(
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
    if (!selectedDocId) return;

    try {
      await documentService.deleteDocument(selectedDocId);
      reset();
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }

    setDeleteDialogOpen(false);
    setSelectedDocId(null);
  };

  const openInNewTab = (url) => {
    if (!url || typeof url !== "string") return;
    window.open(url, "_blank", "noopener,noreferrer");
  };


  const handleView = (row) => {
    setSelectedUserId(row.userId);
    setModalOpen(true);
  };

  // const handleView = async (row) => {
  //   if (!row?.documentId) return;
  //   try {
  //     const response = await documentService.viewDocument(row.documentId);
  //     const url = response?.data?.fileUrl;
  //     if (!url) {
  //       toastAPI.error("File URL not available");
  //       return;
  //     }
  //     openInNewTab(url);
  //   } catch (err) {
  //     toastAPI.error(err?.response?.data?.message || "Failed to open document");
  //   }
  // };

  const columns = [
    { id: "srNo", label: "Sr No.", minWidth: 80 },
    {
      id: "department",
      label: "Department",
      minWidth: 150,
      render: (row) => row.department || "-",
    },
    { id: "employeeName", label: "Name", minWidth: 200 },
    {
      id: "viewDocuments",
      label: "View Documents",
      minWidth: 180,
      renderCell: (row) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <IconButton size="small" onClick={() => handleView(row)}>
            <img
              src="/assets/icons/eye.svg"
              alt="view"
              width={18}
              height={18}
            />
          </IconButton>
          <Typography
            variant="body2"
            sx={{ cursor: "pointer", color: "primary.main" }}
            onClick={() => handleView(row)}
          >
            View
          </Typography>
        </Stack>
      ),
    },
    {
      id: "status",
      label: "Status",
      minWidth: 250,
      renderCell: (row) => (
        <Stack direction="column" spacing={1} flexWrap="wrap">
          <Typography variant="caption" color="warning.main">
            Pending ({row.pending || 0})
          </Typography>
          <Typography variant="caption" color="success.main">
            Approved ({row.approved || 0})
          </Typography>
          <Typography variant="caption" color="error.main">
            Rejected ({row.rejected || 0})
          </Typography>
        </Stack>
      ),
    },
    {
      id: "uploadDate",
      label: "Upload Date",
      minWidth: 150,
      renderCell: (row) => {
        return formatDateReadable(row.uploadDate, "-");
      }
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" justifyContent="center" spacing={1}>
          {/* <IconButton size="small" onClick={() => handleDownload(row.documentId)}>
            <img
              src="/assets/icons/downloadJob.svg"
              alt="view"
              width={18}
              height={18}
            />
          </IconButton> */}
          {/* <IconButton size="small" onClick={() => handleView(row)}>
            <img
              src="/assets/icons/eye.svg"
              alt="view"
              width={18}
              height={18}
            />
          </IconButton> */}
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
              setSelectedDocId(row.documentId);
              setDeleteDialogOpen(true);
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
        }}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this document?"
      />


      <EmployeeDocumentsModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        userId={selectedUserId}
        onActionSuccess={() => reset()}   // 🔥 THIS FIXES YOUR ISSUE
      />
    </Box>
  );
}

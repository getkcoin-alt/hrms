import { useState } from "react";
import { Box, Typography, IconButton, Stack, useMediaQuery, Dialog, DialogTitle, DialogContent, DialogActions, Divider } from "@mui/material";
import { Menu as MenuIcon, Add as AddIcon } from "@mui/icons-material";
import { Link } from "react-router-dom";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  PrimaryButton,
  DeleteIconButton,
} from "../../components/ui/base/buttons";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import { announcementService } from "../../api";
import EditIcon from "@mui/icons-material/Edit";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function Announcement() {
  const [tableError, setTableError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [announcementToDelete, setAnnouncementToDelete] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const isMobile = useMediaQuery("(max-width:800px)");

  const {
    items: announcements,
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
        e?.response?.data?.message ||
        e?.message ||
        "Failed to load announcements";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await announcementService.getAllAnnouncements(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      if (res?.success === false) {
        const msg = res?.message || "Failed to load announcements";
        setTableError(msg);
        return { items: [], hasMore: false };
      }

      setTableError(null);
      return {
        items: res?.data || res?.announcements || [],
        total: res?.totalRecords ?? res?.total ?? res?.count ?? null,
      };
    },
  });

  const handleDeleteClick = (announcement) => {
    setAnnouncementToDelete(announcement);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!announcementToDelete?.announcementId) return;

    try {
      await announcementService.deleteAnnouncement(
        announcementToDelete.announcementId,
      );
      reset(); // refresh list
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }

    setDeleteDialogOpen(false);
    setAnnouncementToDelete(null);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setAnnouncementToDelete(null);
  };

  const columns = [
    {
      id: "details",
      label: "Announcement Details",
      renderCell: (row) => {
        const heading = row.announcementHeading || row.title || "—";
        const desc = row.announcementDetails || row.description || "";
        const publisher = row.publishedBy.name || "—";

        return (
          <Box>
            <Typography fontWeight={700}>{heading}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {desc.length > 90 ? desc.substring(0, 90) + "..." : desc}
            </Typography>
            <Typography
              variant="caption"
              color="text.disabled"
              sx={{ mt: 1, display: "block" }}
            >
              Published by: <strong>{publisher}</strong>
            </Typography>
          </Box>
        );
      },
    },
    {
      id: "publishDate",
      label: "Publish Date",
      renderCell: (row) => {
        return formatDateReadable(row.publishDate || row.createdAt);
      },
    },
    {
      id: "dateRange",
      label: "Date Range",
      renderCell: (row) => {
        if (!row.dateRange?.startDate) return "—";
        const start = formatDateDMY(row.dateRange.startDate);
        const end = formatDateDMY(row.dateRange.endDate);
        return `${start} – ${end}`;
      },
    },
    {
      id: "status",
      label: "Status",
      renderCell: (row) => (
        <Typography
          color={row.status === "Active" ? "success.main" : "error.main"}
        >
          {row.status || "—"}
        </Typography>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" justifyContent="center" spacing={1}>
          <IconButton
            size="small"
            component={Link}
            to={`/announcement/update/${row.announcementId}`}
          >
            <EditIcon sx={{ fontSize: 12, color: "var(--color-indigo-600)" }} />
          </IconButton>
          <IconButton size="small" onClick={() => handleOpenView(row)}>
            <VisibilityIcon sx={{ fontSize: 18, color: "var(--color-indigo-600)" }} />
          </IconButton>
          <DeleteIconButton onClick={() => handleDeleteClick(row)} />
        </Stack>
      ),
    },
  ];


  const handleOpenView = (row) => {
    setSelectedAnnouncement(row);
    setViewOpen(true);
  };

  const handleCloseView = () => {
    setViewOpen(false);
    setSelectedAnnouncement(null);
  };


  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Announcement Details
          </Typography>
        </Box>

        {!isMobile ? (
          <PrimaryButton
            component={Link}
            to="/announcement/add"
            startIcon={<AddIcon />}
          >
            Add Announcement
          </PrimaryButton>
        ) : (
          <IconButton
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            sx={{
              border: "1px solid var(--color-neutral-200-alt7)",
              borderRadius: 2,
            }}
          >
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {/* Mobile menu */}
      {isMobile && mobileMenuOpen && (
        <Box
          sx={{
            position: "absolute",
            right: 16,
            top: 80,
            bgcolor: "var(--color-surface)",
            borderRadius: 2,
            boxShadow: 3,
            p: 2,
            zIndex: 10,
          }}
        >
          <PrimaryButton
            component={Link}
            to="/announcement/add"
            startIcon={<AddIcon />}
            fullWidth
          >
            Add Announcement
          </PrimaryButton>
        </Box>
      )}

      {tableError ? (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{tableError}</Typography>
        </Box>
      ) : null}

      {!loading && announcements.length === 0 && !searchKeyValue?.trim() ? (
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
          data={announcements}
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
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this announcement?"
      />


      <Dialog open={viewOpen} onClose={handleCloseView} maxWidth="sm" fullWidth>
        <DialogTitle
          sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
        >
          <Typography variant="h6" fontWeight={600}>
            Announcement
          </Typography>
          <IconButton onClick={handleCloseView}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 3 }}>
          {selectedAnnouncement ? (
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>
                  {selectedAnnouncement.announcementHeading ||
                    selectedAnnouncement.title ||
                    "—"}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {selectedAnnouncement.announcementDetails ||
                    selectedAnnouncement.description ||
                    "—"}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Publish Date:{" "}
                  <strong>
                    {formatDateDMY(
                      selectedAnnouncement.publishDate ||
                      selectedAnnouncement.createdAt,
                    )}
                  </strong>
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Status: <strong>{selectedAnnouncement.status || "—"}</strong>
                </Typography>
              </Box>
            </Stack>
          ) : <Typography color="text.secondary" mb={3}>No announcement data available.</Typography>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <PrimaryButton onClick={handleCloseView} size="small">
            Close
          </PrimaryButton>
        </DialogActions>
      </Dialog>

    </Box>
  );
}

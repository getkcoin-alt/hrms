import { useState } from "react";
import { Box, Typography, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Stack, Divider } from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import { announcementService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function Announcement() {
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const {
    items: announcements,
    loadingInitial,
    loadingMore,
    hasMore,
    loadMore,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],
    fetchPage: async ({ page, pageSize, signal }) => {
      try {
        const params = {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        };
        const res = await announcementService.getAllUserAnnouncements(params, {
          signal,
        });
        return {
          items: res?.success ? res.data || [] : [],
          total: res?.totalRecords ?? res?.count ?? res?.totalCount,
        };
      } catch (err) {
        toastAPI.error(err?.response?.data?.message || "Failed to load announcements");
        return { items: [], hasMore: false };
      }
    },
  });

  const handleOpenView = (row) => {
    setSelectedAnnouncement(row);
    setViewOpen(true);
  };

  const handleCloseView = () => {
    setViewOpen(false);
    setSelectedAnnouncement(null);
  };

  const columns = [
    {
      id: "details",
      label: "Announcement Details",
      renderCell: (row) => {
        const heading = row.announcementHeading || row.title || "—";
        const desc = row.announcementDetails || row.description || "";
        const publisher = row.publishedBy?.name || "—";

        return (
          <Box>
            <Typography fontWeight={700}>{heading}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {desc.length > 120 ? desc.substring(0, 120) + "..." : desc}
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
        const start = formatDateReadable(row.dateRange.startDate);
        const end = formatDateReadable(row.dateRange.endDate);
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
        <IconButton size="small" onClick={() => handleOpenView(row)}>
          <VisibilityIcon sx={{ fontSize: 18, color: "var(--color-indigo-600)" }} />
        </IconButton>
      ),
    },
  ];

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
      </Box>

      {!loadingInitial && announcements.length === 0 && !searchKeyValue?.trim() ? (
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
          loading={loadingInitial}
          onSearch={(value) => {
            setSearchKeyValue(value);
          }}
          searchValue={searchKeyValue}
          searchDebounceMs={700}
          infiniteScroll={{
            enabled: true,
            hasMore,
            loading: loadingMore,
            onLoadMore: loadMore,
          }}
        />
      )}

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
          ) : null}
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

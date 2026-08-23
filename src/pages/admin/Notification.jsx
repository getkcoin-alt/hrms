import { useState } from "react";
import { Box, Typography } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import { notificationService } from "../../api"; // adjust path if needed
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function Notification() {
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [tableError, setTableError] = useState(null);

  const {
    items: notifications,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],
    onError: (e) => {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Failed to load notifications";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await notificationService.getNotificationsPaginated(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );
      if (res?.success === false) {
        const msg = res?.message || "Failed to load notifications";
        setTableError(msg);
        return { items: [], hasMore: false };
      }
      setTableError(null);
      return { items: res?.data || [], total: res?.count ?? res?.total ?? null };
    },
  });

  // Table columns adapted to real API structure
  const columns = [
    {
      id: "index",
      label: "#",
      renderCell: (_, index) => index + 1,
    },
    {
      id: "notificationDetails",
      label: "Notification Details",
      renderCell: (row) => {
        const { body, createdAt } = row;

        // Format date nicely
        const date = new Date(createdAt).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        return (
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
            <img
              src="/assets/icons/Notification.svg"
              alt="notification"
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
            <Box>
              {/* <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                {title} {notificationId ? `(#${notificationId})` : ''}
              </Typography> */}
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                {body}
              </Typography>
              <Typography
                variant="caption"
                color="text.disabled"
                sx={{ mt: 1, display: "block" }}
              >
                {date}
                {/* • Status: <strong style={{ color: status === 'sent' ? 'var(--color-green-600-alt2)' : 'var(--color-red-400)' }}>
                  {status.toUpperCase()}
                </strong> */}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
  ];

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Notification Details
          </Typography>
        </Box>
      </Box>

      {tableError ? (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{tableError}</Typography>
        </Box>
      ) : null}

      {!loading && notifications.length === 0 && !searchKeyValue?.trim() ? (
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
          data={notifications}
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
    </Box>
  );
}

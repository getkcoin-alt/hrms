import { useState } from "react";
import { Box, Typography } from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import { notificationService } from "../../api"; // adjust path if needed
import { toastAPI } from "../../services/toastBridge";
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function Notification() {
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const {
    items: notifications,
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

        const res = await notificationService.getNotificationsPaginated(params, {
          signal,
        });
        return {
          items: res?.success ? res.data || [] : [],
          total: res?.count ?? res?.totalRecords ?? res?.totalCount,
        };
      } catch (err) {
        toastAPI.error(err?.response?.data?.message || "Failed to load notifications");
        return { items: [], hasMore: false };
      }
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

      {!loadingInitial && notifications.length === 0 && !searchKeyValue?.trim() ? (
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
    </Box>
  );
}

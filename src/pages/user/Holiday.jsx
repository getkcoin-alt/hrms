import { useState } from "react";
import { Box, Typography } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import { holidayService } from "../../api";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";

export default function HolidayPage() {
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [tableError, setTableError] = useState(null);

  const {
    items: holidays,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],
    onError: (e) => {
      const msg =
        e?.response?.data?.message || e?.message || "Failed to load holidays";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await holidayService.getAllUserHolidays(
        { page, limit: pageSize, search: searchKeyValue?.trim() || undefined },
        { signal },
      );
      const isSuccess =
        res?.success === true ||
        String(res?.success || "").toLowerCase() === "true";
      if (!isSuccess) {
        const msg = res?.message || "Failed to load holidays";
        setTableError(msg);
        return { items: [], hasMore: false };
      }
      setTableError(null);
      // return { items: res?.data || [], total: res?.total ?? res?.count ?? null };
      return {
        items: res?.data || [],
        total: res?.totalInDb ?? 0, // 🔥 FIX
      };
    },
  });

  const columns = [
    {
      id: "srNo",
      label: "Sr. No.",
      width: 80,
      renderCell: (_, index) => index + 1,
    },
    { id: "holidayName", label: "Holiday Name", width: 220 },
    {
      id: "date",
      label: "Date",
      width: 160,
      renderCell: (row) => formatDateReadable(row.date),
    },
    {
      id: "description",
      label: "Description",
      width: 400,
      render: (row) => row.description || "—",
    },
  ];

  return (
    <Box sx={{ position: "relative", zIndex: 1 }}>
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
            Holiday Details
          </Typography>
        </Box>
      </Box>

      {tableError ? (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{tableError}</Typography>
        </Box>
      ) : null}

      {!loading && holidays.length === 0 && !searchKeyValue?.trim() ? (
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
          data={holidays}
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

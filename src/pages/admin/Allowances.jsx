import React, { useState } from "react";
import { Box, Stack, Typography, IconButton, Alert } from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import {
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import allowanceService from "../../api/services/allowanceService";
import AddAllowanceDialog from "../../components/ui/components/dialog/AddAllowanceDialog";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import AntSwitch from "../../components/ui/base/AntSwitch";

export default function AllowancesPage() {
  const [error, setError] = useState(null);

  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedAllowanceId, setSelectedAllowanceId] = useState(null);

  const {
    items: allowances,
    setItems: setAllowances,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset: handleRefresh,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await allowanceService.getAllowancesPaginated(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      if (res?.success === false) {
        setError(res?.message || "Failed to load allowances");
        return { items: [], hasMore: false };
      }

      setError(null);
      return {
        items: res?.data || res?.allowances || [],
        total: res?.count ?? res?.total ?? res?.totalRecords,
      };
    },
  });

  const handleToggleStatus = async (row) => {
    const allowanceId = row?.allowanceId;
    if (!allowanceId) return;

    const wasActive = Boolean(row?.isActive);
    const nextActive = !wasActive;

    setAllowances((prev) =>
      prev.map((a) =>
        a?.allowanceId === allowanceId ? { ...a, isActive: nextActive } : a,
      ),
    );

    try {
      await allowanceService.updateAllowance(allowanceId, { isActive: nextActive });
      toastAPI.success(`Allowance set to ${nextActive ? "Active" : "Inactive"}`);
    } catch (err) {
      setAllowances((prev) =>
        prev.map((a) =>
          a?.allowanceId === allowanceId ? { ...a, isActive: wasActive } : a,
        ),
      );
      toastAPI.error(err?.response?.data?.message || "Failed to update allowance status");
    }
  };

  const columns = [
    {
      id: "index",
      label: "#",
      renderCell: (row, idx) => idx + 1,
    },
    {
      id: "name",
      label: "Allowance Name",
      render: (row) => row.name || "—",
    },
    {
      id: "createdAt",
      label: "Created At",
      renderCell: (row) => formatDateReadable(row.createdAt),
    },
    {
      id: "status",
      label: "Status",
      renderCell: (row) => (
        <span
          style={{
            color: row.isActive ? "var(--color-green-600-alt2)" : "var(--color-red-400)",
            fontWeight: 500,
          }}
        >
          {row.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      id: "activeInactive",
      label: "Active / Inactive",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" justifyContent="center" alignItems="center">
          <AntSwitch
            checked={Boolean(row?.isActive)}
            onChange={() => handleToggleStatus(row)}
            inputProps={{ "aria-label": "toggle allowance status" }}
          />
        </Stack>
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
            onClick={() => {
              setSelectedAllowanceId(row.allowanceId);
              setOpenEdit(true);
            }}
          >
            <img
              src="/assets/icons/editIcon.svg"
              alt="edit"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const hasNoData = !loading && allowances.length === 0 && !searchKeyValue?.trim();

  return (
    <Box>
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
          <Typography variant="h6" fontWeight={600}>
            Allowances
          </Typography>
        </Box>

        <Stack direction="row" spacing={2}>
          <PrimaryButton
            startIcon={<AddIcon />}
            onClick={() => setOpenAdd(true)}
          >
            Add Allowance
          </PrimaryButton>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading && allowances.length === 0 ? (
        <TableShimmer rows={6} columns={5} />
      ) : hasNoData ? (
        <Box
          sx={{
            textAlign: "center",
            py: 8,
            minHeight: 400,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src="/assets/images/NoData.svg"
            alt="No allowances"
            style={{ maxWidth: 320 }}
          />
          <Typography variant="body1" color="text.secondary" mt={3}>
            No allowances found. Add your first one!
          </Typography>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={allowances}
          loading={loading}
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

      {/* Dialogs */}
      <AddAllowanceDialog
        open={openAdd || openEdit}
        onClose={() => {
          setOpenAdd(false);
          setOpenEdit(false);
          setSelectedAllowanceId(null);
        }}
        allowanceId={openEdit ? selectedAllowanceId : null}
        onSuccess={handleRefresh}
      />
    </Box>
  );
}

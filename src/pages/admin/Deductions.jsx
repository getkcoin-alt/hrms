import React, { useState } from "react";
import { Box, Stack, Typography, IconButton, Alert } from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import {
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import deductionService from "../../api/services/deductionService";
import AddDeductionDialog from "../../components/ui/components/dialog/AddDeductionDialog";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import AntSwitch from "../../components/ui/base/AntSwitch";

export default function DeductionsPage() {
  const [error, setError] = useState(null);

  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedDeductionId, setSelectedDeductionId] = useState(null);

  const {
    items: deductions,
    setItems: setDeductions,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset: handleRefresh,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await deductionService.getDeductionsPaginated(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      if (res?.success === false) {
        setError(res?.message || "Failed to load deductions");
        return { items: [], hasMore: false };
      }

      setError(null);
      return {
        items: res?.data || res?.deductions || [],
        total: res?.count ?? res?.total ?? res?.totalRecords,
      };
    },
  });

  const handleToggleStatus = async (row) => {
    const deductionId = row?.deductionId;
    if (!deductionId) return;

    const wasActive = Boolean(row?.isActive);
    const nextActive = !wasActive;

    setDeductions((prev) =>
      prev.map((d) =>
        d?.deductionId === deductionId ? { ...d, isActive: nextActive } : d,
      ),
    );

    try {
      await deductionService.updateDeduction(deductionId, { isActive: nextActive });
      toastAPI.success(`Deduction set to ${nextActive ? "Active" : "Inactive"}`);
    } catch (err) {
      setDeductions((prev) =>
        prev.map((d) =>
          d?.deductionId === deductionId ? { ...d, isActive: wasActive } : d,
        ),
      );
      toastAPI.error(err?.response?.data?.message || "Failed to update deduction status");
    }
  };

  const columns = [
    {
      id: "index",
      label: "#",
      renderCell: (_, idx) => idx + 1,
    },
    {
      id: "name",
      label: "Deduction Name",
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
            color: row.isActive
              ? "var(--color-green-600-alt2)"
              : "var(--color-red-400)",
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
            inputProps={{ "aria-label": "toggle deduction status" }}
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
              setSelectedDeductionId(row.deductionId);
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

  const hasNoData = !loading && deductions.length === 0 && !searchKeyValue?.trim();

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
            Deductions
          </Typography>
        </Box>

        <Stack direction="row" spacing={2}>
          <PrimaryButton
            startIcon={<AddIcon />}
            onClick={() => setOpenAdd(true)}
          >
            Add Deduction
          </PrimaryButton>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading && deductions.length === 0 ? (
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
            alt="No deductions found"
            style={{ maxWidth: 320 }}
          />
          <Typography variant="body1" color="text.secondary" mt={3}>
            No deductions added yet. Click "Add Deduction" to get started.
          </Typography>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={deductions}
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

      <AddDeductionDialog
        open={openAdd || openEdit}
        onClose={() => {
          setOpenAdd(false);
          setOpenEdit(false);
          setSelectedDeductionId(null);
        }}
        deductionId={openEdit ? selectedDeductionId : null}
        onSuccess={handleRefresh}
      />
    </Box>
  );
}

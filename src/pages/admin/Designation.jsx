// src/pages/admin/Designation.jsx
import React, { useState } from "react";
import { Alert, Box, IconButton, Stack, Typography, useMediaQuery } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ActiveButton,
  DeActiveButton,
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddDesignationDialog from "../../components/ui/components/dialog/AddDesignationDialog";
import EditDesignationDialog from "../../components/ui/components/dialog/EditDesignationDialog";
import { designationService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import AntSwitch from "../../components/ui/base/AntSwitch";

export default function Designation() {
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [open, setOpen] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [designationToEdit, setDesignationToEdit] = useState(null);

  const isMobile = useMediaQuery("(max-width:800px)");

  const [tableError, setTableError] = useState(null);

  const {
    items: designations,
    setItems: setDesignations,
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
        "Failed to load designations";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await designationService.getDesignationsPaginated(
        { page, limit: pageSize, search: searchKeyValue?.trim() || undefined },
        { signal },
      );
      if (res?.success === false) {
        const msg = res?.message || "Failed to load designations";
        setTableError(msg);
        return { items: [], hasMore: false };
      }
      setTableError(null);
      return {
        items: res?.data || res?.data?.data || [],
        total: res?.count ?? res?.total ?? null,
      };
    },
  });

  const hasNoData =
    !loading &&
    !tableError &&
    designations.length === 0 &&
    !searchKeyValue?.trim();

  // Refresh after add/edit/delete
  const handleRefresh = () => {
    reset();
  };

  const isActiveStatus = (status) => {
    if (typeof status === "boolean") return status;
    const value = String(status ?? "").toLowerCase();
    return value === "active" || value === "1" || value === "true";
  };

  const handleToggleStatus = async (row) => {
    const designationId = row?.designationId;
    if (!designationId) return;

    const wasActive = isActiveStatus(row.status);
    const nextActive = !wasActive;
    const nextUiStatus = nextActive ? "Active" : "Inactive";
    const nextApiStatus = nextActive ? "Active" : "Inactive";

    // Optimistic UI update
    setDesignations((prev) =>
      prev.map((d) =>
        d?.designationId === designationId ? { ...d, status: nextUiStatus } : d,
      ),
    );

    try {
      await designationService.updateDesignation(designationId, {
        status: nextApiStatus,
      });
      toastAPI.success(`Designation set to ${nextUiStatus}`);
    } catch (err) {
      // Revert on error
      setDesignations((prev) =>
        prev.map((d) =>
          d?.designationId === designationId ? { ...d, status: row.status } : d,
        ),
      );
      toastAPI.error(err?.response?.data?.message || "Failed to update designation status");
    }
  };

  const columns = [
    {
      id: "srNo",
      label: "Sr No.",
      renderCell: (row, index) => `${index + 1}.`,
    },
    {
      id: "designation",
      label: "Designation Name",
      renderCell: (row) => row.designation || "—",
    },
    {
      id: "department",
      label: "Department",
      renderCell: (row) => row.department || "—",
    },
    {
      id: "status",
      label: "Status",
      renderCell: (row) =>
        isActiveStatus(row.status) ? (
          <ActiveButton>Active</ActiveButton>
        ) : (
          <DeActiveButton>Inactive</DeActiveButton>
        ),
    },
    {
      id: "ActiveInactive	",
      label: "Active / Inactive	",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1.5} justifyContent='center' alignItems="center">
          <AntSwitch
            checked={isActiveStatus(row.status)}
            onChange={() => handleToggleStatus(row)}
            inputProps={{ "aria-label": "toggle designation status" }}
          />
        </Stack>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1.5} justifyContent='center' alignItems="center">
          <IconButton
            size="small"
            onClick={() => {
              // console.log(row.designationId);
              setDesignationToEdit(row.designationId);
              setOpenEdit(true);
            }}
          >
            <img
              src="/assets/icons/editIcon.svg"
              alt="Edit"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>
        </Stack>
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
          alignItems: "flex-end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Designation Details
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              onClick={() => setOpenAdd(true)}
              startIcon={<AddIcon />}
            >
              Add Designation
            </PrimaryButton>
          </Stack>
        ) : (
          <IconButton
            onClick={() => setOpen(!open)}
            sx={{ border: "1px solid var(--color-neutral-200-alt7)", borderRadius: 2 }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {isMobile && (
        <Box
          sx={{
            position: "absolute",
            right: 0,
            top: "10",
            width: "fit-content",
            overflow: "hidden",
            borderRadius: "10px",
            boxShadow: "0 4px 12px var(--color-black-alpha-30)",
            background: "var(--color-surface)",
            transition: "max-height 0.3s ease",
            maxHeight: open ? "300px" : "0px",
            zIndex: 30,
          }}
        >
          <Stack
            spacing={1.5}
            sx={{ p: open ? 1 : 0, opacity: open ? 1 : 0, transition: "0.3s" }}
          >
            <PrimaryButton
              onClick={() => setOpenAdd(true)}
              startIcon={<AddIcon />}
            >
              Add Designation
            </PrimaryButton>
          </Stack>
        </Box>
      )}

      {tableError && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <PrimaryButton onClick={reset} size="small">
              Retry
            </PrimaryButton>
          }
        >
          {tableError}
        </Alert>
      )}

      {/* Table */}
      {hasNoData ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            gap: 3,
            py: 6,
            textAlign: "center",
          }}
        >
          <img
            src="/assets/images/NoData.svg" // ← correct path (assuming public/assets or src/assets is properly set up)
            alt="No data found"
            style={{ width: "auto", maxWidth: "320px", height: "auto" }}
          />
          <Typography variant="body2" color="text.secondary">
            Get started by adding a new designation
          </Typography>

          {/* Optional: Add button here too for better UX */}
          <PrimaryButton
            onClick={() => setOpenAdd(true)}
            startIcon={<AddIcon />}
          >
            Add Designation
          </PrimaryButton>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={designations}
          loading={loading}
          infiniteScroll={{
            enabled: true,
            hasMore,
            loading: loadingMore,
            onLoadMore: loadMore,
            thresholdPx: 220,
          }}
          onSearch={(value) => setSearchKeyValue(value)}
          searchValue={searchKeyValue}
          searchDebounceMs={700}
        />
      )}

      {/* Dialogs */}
      <AddDesignationDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSuccess={handleRefresh}
      />

      <EditDesignationDialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        designationId={designationToEdit}
        onSuccess={handleRefresh}
      />
    </Box>
  );
}

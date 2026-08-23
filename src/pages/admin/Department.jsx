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
import AddDepartmentDialog from "../../components/ui/components/dialog/AddDepartmentDialog";
import EditDepartmentDialog from "../../components/ui/components/dialog/EditDepartmentDialog";
import { departmentService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import AntSwitch from "../../components/ui/base/AntSwitch";

export default function Department() {
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [open, setOpen] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [departmentToEdit, setDepartmentToEdit] = useState(null);

  const isMobile = useMediaQuery("(max-width:800px)");

  const [tableError, setTableError] = useState(null);

  const {
    items: departments,
    setItems: setDepartments,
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
        "Failed to load departments";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await departmentService.getDepartmentsPaginated(
        { page, limit: pageSize, search: searchKeyValue?.trim() || undefined },
        { signal },
      );
      if (res?.success === false) {
        const msg = res?.message || "Failed to load departments";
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

  // Refresh after add/edit/delete
  const handleRefresh = () => {
    setOpenAdd(false);
    setOpenEdit(false);
    setDepartmentToEdit(null);
    reset();
  };
  const hasNoData =
    !loading &&
    !tableError &&
    departments.length === 0 &&
    !searchKeyValue?.trim();

  const isActiveStatus = (status) => {
    if (typeof status === "boolean") return status;
    const value = String(status ?? "").toLowerCase();
    return value === "active" || value === "1" || value === "true";
  };

  const handleToggleStatus = async (row) => {
    const departmentId = row?.departmentId;
    if (!departmentId) return;

    const wasActive = isActiveStatus(row.status);
    const nextActive = !wasActive;
    const nextUiStatus = nextActive ? "Active" : "Inactive";
    const nextApiStatus = nextActive ? "Active" : "Inactive";

    // Optimistic UI update
    setDepartments((prev) =>
      prev.map((dept) =>
        dept?.departmentId === departmentId ? { ...dept, status: nextUiStatus } : dept,
      ),
    );

    try {
      const payload = new FormData();
      payload.append("status", nextApiStatus);
      if (row?.department) payload.append("department", row.department);
      if (row?.code) payload.append("code", row.code);

      await departmentService.updateDepartment(departmentId, payload);
      toastAPI.success(`Department set to ${nextUiStatus}`);
    } catch (err) {
      // Revert on error
      setDepartments((prev) =>
        prev.map((dept) =>
          dept?.departmentId === departmentId ? { ...dept, status: row.status } : dept,
        ),
      );
      toastAPI.error(err?.response?.data?.message || "Failed to update department status");
    }
  };

  const columns = [
    {
      id: "srNo",
      label: "Sr No.",
      renderCell: (row, index) => `${index + 1}.`,
    },
    {
      id: "department",
      label: "Department Name",
      render: (row) => row.department || "—",
    },
    {
      id: "code",
      label: "Code",
      render: (row) => row.code || "—",
    },
    {
      id: "departmentId",
      label: "Department ID",
      render: (row) => row.departmentId || "—",
    },
    {
      id: "status",
      label: "Status",
      align: "center",
      renderCell: (row) =>
        isActiveStatus(row.status) ? (
          <ActiveButton>Active</ActiveButton>
        ) : (
          <DeActiveButton>Inactive</DeActiveButton>
        ),
    },
    {
      id: "Image",
      label: "Image",
      align: "center",
      renderCell: row => 
        row.image ? (
        <Box display="flex" alignItems="center" justifyContent="center">
          <img          src={row.image}
          alt={row.department}
          style={{ height: 40, objectFit: "cover" }}
        />
        </Box>
      ) : (
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: "var(--color-neutral-200-alt7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--color-text-secondary)",
            fontSize: 14,
          }}
        >
          N/A
        </Box>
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
            inputProps={{ "aria-label": "toggle department status" }}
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
              setDepartmentToEdit(row);
              setOpenEdit(true);
            }}
          >
            <img src='/assets/icons/editIcon.svg' alt="Edit" style={{ width: 18, height: 18 }} />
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
            Department Details
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              onClick={() => setOpenAdd(true)}
              startIcon={<AddIcon />}
            >
              Add Department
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
              Add Department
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
            Get started by adding a new department
          </Typography>

          {/* Optional: Add button here too for better UX */}
          <PrimaryButton
            onClick={() => setOpenAdd(true)}
            startIcon={<AddIcon />}
            sx={{ mt: 2 }}
          >
            Add Department
          </PrimaryButton>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={departments}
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
      <AddDepartmentDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSuccess={handleRefresh}
      />

      <EditDepartmentDialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        department={departmentToEdit}
        onSuccess={handleRefresh}
      />
    </Box>
  );
}

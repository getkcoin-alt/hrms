import React, { useState } from "react";
import { Box, IconButton, Stack, Typography, useMediaQuery } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import MenuIcon from "@mui/icons-material/Menu";
import AddIcon from "@mui/icons-material/Add";
import AddLeaveType from "../../components/ui/components/dialog/AddLeaveType";
import EditLeaveType from "../../components/ui/components/dialog/EditLeaveType";
import leaveService from "../../api/services/leave.service";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { toastAPI } from "../../services/toastBridge";
import AntSwitch from "../../components/ui/base/AntSwitch";

export default function LeaveTypePage() {
  const [orderBy, setOrderBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [leaveTypeToEdit, setLeaveTypeToEdit] = useState(null);
  const [openMobileMenu, setOpenMobileMenu] = useState(false);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const isMobile = useMediaQuery("(max-width:800px)");

  const {
    items: leaveTypes,
    setItems: setLeaveTypes,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [orderBy, order, searchKeyValue],
    fetchPage: async ({ page, pageSize, signal }) => {
      const response = await leaveService.getLeaveTypesPaginated(
        {
          page,
          limit: pageSize,
          sortBy: orderBy,
          sortOrder: order,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );
      return {
        items: response?.data || [],
        total: response?.total ?? response?.count ?? null,
      };
    },
  });

  const isActiveStatus = (status) => {
    const value = String(status ?? "").toLowerCase();
    return value === "active" || value === "1" || value === "true";
  };

  const handleToggleStatus = async (row) => {
    const leaveTypeId = row?.leaveTypeId || row?.id || row?._id;
    if (!leaveTypeId) return;

    const wasActive = isActiveStatus(row.status);
    const nextActive = !wasActive;
    const nextStatus = nextActive ? "Active" : "Inactive";

    setLeaveTypes((prev) =>
      prev.map((lt) =>
        (lt?.leaveTypeId || lt?.id || lt?._id) === leaveTypeId
          ? { ...lt, status: nextStatus }
          : lt,
      ),
    );

    try {
      await leaveService.updateLeaveType(leaveTypeId, { status: nextStatus });
      toastAPI.success(`Leave type set to ${nextStatus}`);
    } catch (error) {
      setLeaveTypes((prev) =>
        prev.map((lt) =>
          (lt?.leaveTypeId || lt?.id || lt?._id) === leaveTypeId
            ? { ...lt, status: row.status }
            : lt,
        ),
      );
      toastAPI.error(error?.response?.data?.message || "Failed to update leave type status");
    }
  };

  const columns = [
    {
      id: "serial",
      label: "Sr. No",
      renderCell: (_, index) => index + 1,
    },
    {
      id: "name",
      label: "Leave Type",
      render: (row) => row.name || row.leaveType || "-",
    },
    {
      id: "code",
      label: "Code",
      render: (row) => row.code || "-",
    },
    {
      id: "status",
      label: "Status",
      renderCell: (row) => (
        <Box
          sx={{
            color: isActiveStatus(row.status) ? "success.main" : "error.main",
            fontWeight: 700,
          }}
        >
          {row.status?.toUpperCase() || "ACTIVE"}
        </Box>
      ),
    },
    {
      id: "activeInactive",
      label: "Active / Inactive",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" justifyContent="center" alignItems="center">
          <AntSwitch
            checked={isActiveStatus(row.status)}
            onChange={() => handleToggleStatus(row)}
            inputProps={{ "aria-label": "toggle leave type status" }}
          />
        </Stack>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1} justifyContent="center">
          <IconButton
            size="small"
            onClick={() => {
              setLeaveTypeToEdit(row); // ← Full row object pass karo, sirf ID nahi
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

  const handleSort = (column, newOrder) => {
    setOrderBy(column);
    setOrder(newOrder);
  };

  return (
    <Box sx={{ position: "relative" }}>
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
            Leave Type Details
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              onClick={() => setOpenAdd(true)}
              startIcon={<AddIcon />}
            >
              Add Leave Type
            </PrimaryButton>
          </Stack>
        ) : (
          <IconButton
            onClick={() => setOpenMobileMenu(!openMobileMenu)}
            sx={{
              border: "1px solid var(--color-neutral-200-alt7)",
              borderRadius: 2,
              position: "relative",
              zIndex: 20,
            }}
          >
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {/* Mobile Menu */}
      {isMobile && openMobileMenu && (
        <Box
          sx={{
            position: "absolute",
            right: 16,
            top: 60,
            bgcolor: "var(--color-surface)",
            borderRadius: 2,
            boxShadow: 3,
            p: 2,
            zIndex: 10,
          }}
        >
          <PrimaryButton
            onClick={() => {
              setOpenAdd(true);
              setOpenMobileMenu(false);
            }}
            startIcon={<AddIcon />}
            fullWidth
          >
            Add Leave Type
          </PrimaryButton>
        </Box>
      )}

      <Box overflow="scroll">
        {leaveTypes.length === 0 && !searchKeyValue?.trim() ? (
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
              src="/assets/images/NoData.svg"
              alt="No leave types found"
              style={{ width: "auto", maxWidth: "320px", height: "auto" }}
            />
          </Box>
        ) : (
          <GlobalTable
            columns={columns}
            data={leaveTypes}
            loading={loading}
            infiniteScroll={{
              enabled: true,
              hasMore,
              loading: loadingMore,
              onLoadMore: loadMore,
            }}
            onSort={handleSort}
            orderBy={orderBy}
            order={order}
            onSearch={(value) => {
              setSearchKeyValue(value);
            }}
            searchValue={searchKeyValue}
            searchDebounceMs={700}
            disableLocalSort={true}
          />
        )}
      </Box>

      {/* Dialogs */}
      <AddLeaveType
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSuccess={() => {
          reset();
          setOpenAdd(false); // ← yahan close karo
        }}
      />

      <EditLeaveType
        open={openEdit}
        onClose={() => {
          setOpenEdit(false);
          setLeaveTypeToEdit(null);
        }}
        leaveType={leaveTypeToEdit}
        onSuccess={() => {
          reset();
          setOpenEdit(false); // ← yahan close karo
          setLeaveTypeToEdit(null); // reset bhi karo
        }}
      />
    </Box>
  );
}

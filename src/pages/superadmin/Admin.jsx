import React, { useState } from "react";
import { Box, Stack, Typography, IconButton } from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import AddAdminDialog from "../../components/ui/components/dialog/AddAdminDialog";
import { adminService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { formatDateDMY } from "../../utils/dateFormat";
import AntSwitch from "../../components/ui/base/AntSwitch";
import { getErrorMessage } from "../../utils/apiGuards";
import { buildActivationPayload } from "../../utils/statusFilters";

export default function Admin() {
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedAdminId, setSelectedAdminId] = useState(null);

  const {
    items: admins,
    setItems: setAdmins,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset: handleRefresh,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],
    fetchPage: async ({ page, pageSize, signal }) => {
      // const res = await adminService.getAdmins(
      //   {
      //     page,
      //     limit: pageSize,
      //     search: searchKeyValue?.trim() || undefined,
      //   },
      //   { signal },
      // );
      let res;

      try {
        res = await adminService.getAdmins(
          {
            page,
            limit: pageSize,
            search: searchKeyValue?.trim() || undefined,
          },
          { signal }
        );
      } catch (err) {
        return {
          items: [],
          total: 0,
          error: true, // 🔥 KEY FIX
        };
      }
      return {
        items: res?.success ? res.admins || [] : [],
        total: res?.count ?? res?.totalRecords ?? res?.totalCount,
      };
    },
  });

  const getAdminId = (row) => row?._id || row?.id || row?.userId;

  const isActiveStatus = (status) => {
    const value = String(status ?? "").toLowerCase();
    return value === "active" || value === "1" || value === "true";
  };

  const handleToggleStatus = async (row) => {
    const adminId = getAdminId(row);
    if (!adminId) return;

    const wasActive = isActiveStatus(row.status);
    const nextActive = !wasActive;
    const nextStatus = nextActive ? "Active" : "Inactive";

    setAdmins((prev) =>
      prev.map((a) =>
        getAdminId(a) === adminId ? { ...a, status: nextStatus } : a,
      ),
    );

    try {
      const formData = new FormData();
      const payload = buildActivationPayload(nextStatus);
      formData.append("status", payload.status);
      formData.append("inactivate", String(payload.inactivate));
      await adminService.updateAdmin(adminId, formData);
      toastAPI.success(`Admin set to ${nextStatus}`);
    } catch (err) {
      setAdmins((prev) =>
        prev.map((a) =>
          getAdminId(a) === adminId ? { ...a, status: row.status } : a,
        ),
      );
      toastAPI.error(getErrorMessage(err, "Failed to update admin status"));
    }
  };

  const columns = [
    {
      id: "name",
      label: "Name",
      renderCell: (row) =>
        `${row.firstName || ""} ${row.lastName || ""}`.trim() ||
        row.email ||
        "—",
    },
    { id: "email", label: "Email" },
    { id: "phoneNumber", label: "Phone" },
    {
      id: "company",
      label: "Company",
      renderCell: (row) => row?.company?.companyName || "—",
    },
    {
      id: "status",
      label: "Status",
      renderCell: (row) => (
        <Typography
          sx={{
            color: isActiveStatus(row.status) ? "var(--color-green-500)" : "var(--color-red-500-alt2)",
            textTransform: "capitalize",
          }}
        >
          {row.status || "—"}
        </Typography>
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
            inputProps={{ "aria-label": "toggle admin status" }}
          />
        </Stack>
      ),
    },
    {
      id: "createdAt",
      label: "Created At",
      renderCell: (row) => formatDateDMY(row.createdAt),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1} justifyContent='center'>
          <IconButton
            size="small"
            onClick={() => {
              setSelectedAdminId(row.userId);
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
            Admin Details
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <PrimaryButton
            onClick={() => setOpenAdd(true)}
            startIcon={<AddIcon />}
          >
            Add Admin
          </PrimaryButton>
        </Stack>
      </Box>

      {/* Table */}
      <Box overflow="scroll">
        {loading && admins.length === 0 ? (
          <TableShimmer rows={6} columns={7} />
        ) : admins.length === 0 && !searchKeyValue?.trim() ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <img
              src="/assets/images/NoData.svg"
              alt="No data"
              style={{ maxWidth: "320px" }}
            />
          </Box>
        ) : (
          <GlobalTable
            columns={columns}
            data={admins}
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
      </Box>

      {/* Dialogs – one component for both add & edit */}
      <AddAdminDialog
        open={openAdd || openEdit}
        onClose={() => {
          setOpenAdd(false);
          setOpenEdit(false);
          setSelectedAdminId(null);
        }}
        adminId={openEdit ? selectedAdminId : null} // pass ID only when editing
        onSuccess={handleRefresh}
      />
    </Box>
  );
}

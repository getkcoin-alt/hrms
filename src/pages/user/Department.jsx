import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import {
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import AddDepartmentDialog from "../../components/ui/components/dialog/AddDepartmentDialog";
import EditDepartmentDialog from "../../components/ui/components/dialog/EditDepartmentDialog";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import { departmentService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function Department() {
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [departmentToEdit, setDepartmentToEdit] = useState(null);
  const [departmentToDelete, setDepartmentToDelete] = useState(null);

  const {
    items: departments,
    loadingInitial,
    loadingMore,
    hasMore,
    loadMore,
    reset,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],

    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await departmentService.getDepartmentsPaginated(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      const activeDepartments = res?.success
        ? (res.data || []).filter((dept) => dept.status === "Active")
        : [];

      return {
        items: activeDepartments,

        // IMPORTANT
        total: activeDepartments.length,

        // EVEN BETTER
        hasMore: false,
      };
    },
    // fetchPage: async ({ page, pageSize, signal }) => {
    //   const res = await departmentService.getDepartmentsPaginated(
    //     {
    //       page,
    //       limit: pageSize,
    //       search: searchKeyValue?.trim() || undefined,
    //     },
    //     { signal },
    //   );
    //   return {
    //     items: res?.success
    //       ? (res.data || []).filter((dept) => dept.status === "Active")
    //       : [],
    //     total: res?.count ?? res?.totalRecords ?? res?.totalCount,
    //   };
    // },
  });

  // Refresh after add/edit/delete
  const handleRefresh = () => {
    setOpenAdd(false);
    setOpenEdit(false);
    setOpenDelete(false);
    setDepartmentToEdit(null);
    setDepartmentToDelete(null);
    reset();
  };
  const hasNoData =
    !loadingInitial && departments.length === 0 && !searchKeyValue?.trim();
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
      id: "Image",
      label: "Image",
      align: "center",
      renderCell: row =>
        row.image ? (
          <Box display="flex" alignItems="center" justifyContent="center">
            <img src={row.image}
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
  ];

  const handleDeleteConfirm = async () => {
    if (!departmentToDelete?.departmentId) return;

    try {
      await departmentService.deleteDepartment(departmentToDelete.departmentId);
      // alert(`Department "${departmentToDelete.department}" deleted successfully!`);
      handleRefresh();
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }

    setOpenDelete(false);
    setDepartmentToDelete(null);
  };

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
      </Box>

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

      <DeleteConfirmDialog
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Department"
        message={`Are you sure you want to delete department "${departmentToDelete?.department || "this department"}"? This action cannot be undone.`}
      />
    </Box>
  );
}

import { useState } from "react";
import { Box, Typography, IconButton, Stack, useMediaQuery } from "@mui/material";
import { Menu as MenuIcon, Add as AddIcon } from "@mui/icons-material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import AddHoliday from "../../components/ui/components/dialog/AddHolidayDialog";
import ImportHolidayDialog from "../../components/ui/components/dialog/ImportHolidayDialog";
import {
  PrimaryButton,
  DeleteIconButton,
  PurpleOutline,
} from "../../components/ui/base/buttons";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import { holidayService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function HolidayPage() {
  const [tableError, setTableError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [holidayToDelete, setHolidayToDelete] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [dialogData, setDialogData] = useState({
    open: false,
    holidayId: null,
  }); // ✅ Only ID
  const isMobile = useMediaQuery("(max-width:800px)");

  const {
    items: holidays,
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
        e?.response?.data?.message || e?.message || "Failed to load holidays";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await holidayService.getAllHolidays(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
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
      return { items: res?.data || [], total: res?.total ?? res?.count ?? null };
    },
  });

  // ✅ Send only ID for edit, null for add
  const handleOpenDialog = (holidayId = null) => {
    setDialogData({ open: true, holidayId });
  };

  const handleCloseDialog = () => {
    setDialogData({ open: false, holidayId: null });
  };

  const handleDialogSuccess = () => {
    handleCloseDialog();
    reset();
  };

  const handleDeleteClick = (holiday) => {
    setHolidayToDelete(holiday);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!holidayToDelete?.holidayId) return;
    try {
      await holidayService.deleteHoliday(holidayToDelete.holidayId);
      reset();
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
    setDeleteDialogOpen(false);
    setHolidayToDelete(null);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setHolidayToDelete(null);
  };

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
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" justifyContent="center" spacing={1}>
          <IconButton
            size="small"
            onClick={() => handleOpenDialog(row.holidayId)} // ✅ Only ID sent
          >
            <img
              src="/assets/icons/editIcon.svg"
              alt="Edit"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>
          <DeleteIconButton onClick={() => handleDeleteClick(row)} />
        </Stack>
      ),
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
        {!isMobile ? (
          <Stack direction="row" spacing={1}>
            <PrimaryButton onClick={() => handleOpenDialog(null)} startIcon={<AddIcon />}>
              Add Holiday
            </PrimaryButton>
            <PurpleOutline onClick={() => setImportDialogOpen(true)}>
              Import Holiday
            </PurpleOutline>
          </Stack>
        ) : (
          <IconButton
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            sx={{
              border: "1px solid var(--color-neutral-200-alt7)",
              borderRadius: 2,
              position: "relative",
              zIndex: 1000,
            }}
          >
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {isMobile && mobileMenuOpen && (
        <Box
          sx={{
            position: "absolute",
            right: 16,
            top: 80,
            bgcolor: "var(--color-surface)",
            borderRadius: 2,
            boxShadow: 3,
            p: 2,
            zIndex: 1300,
            minWidth: 180,
          }}
        >
          <PrimaryButton
            onClick={() => handleOpenDialog(null)}
            startIcon={<AddIcon />}
            fullWidth
            size="small"
          >
            Add Holiday
          </PrimaryButton>
          <Box sx={{ height: 10 }} />
          <PurpleOutline
            onClick={() => {
              setImportDialogOpen(true);
              setMobileMenuOpen(false);
            }}
            fullWidth
            size="small"
          >
            Import Holiday
          </PurpleOutline>
        </Box>
      )}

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

      {/* ✅ Pass only holidayId */}
      <AddHoliday
        open={dialogData.open}
        holidayId={dialogData.holidayId} // ✅ Only ID
        onClose={handleCloseDialog}
        onSuccess={handleDialogSuccess}
      />

      <ImportHolidayDialog
        open={importDialogOpen}
        defaultYear={new Date().getFullYear()}
        onClose={() => setImportDialogOpen(false)}
        onSuccess={() => reset()}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this holiday?"
      />
    </Box>
  );
}

import React, { useState, useRef } from "react";
import { Box, Grid, IconButton, InputLabel, MenuItem, Stack, Typography, useMediaQuery, Select } from "@mui/material";
import { Link } from "react-router-dom";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ExportPdfButton,
  PrimaryButton,
  PurpleOutline,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import MenuIcon from "@mui/icons-material/Menu";
import payrollService from "../../api/services/payroll.service";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import { toastAPI } from "../../services/toastBridge";
import PreviewModal from "../../components/ui/components/dialog/PreviewModal";
import PayslipDetails from "../../components/ui/components/payslip/PayslipDetails";
import dayjs from "dayjs";
import useSearchFormControls from "../../hooks/useSearchFormControls";
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function PayrollManagementPage() {
  const isMobile = useMediaQuery("(max-width:800px)");
  const [orderBy, setOrderBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [tableError, setTableError] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [payslipToDelete, setPayslipToDelete] = useState(null);
  const [openMenu, setOpenMenu] = useState(false);
  const [payslipPreviewOpen, setPayslipPreviewOpen] = useState(false);
  const [payslipPreviewLoading, setPayslipPreviewLoading] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [searchKeyValue, setSearchKeyValue] = useState("");

  // Filters
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    month: "",
    year: "",
  });
  const searchActionRef = useRef(false);

  const { canSearch, canCancel, markSearchSuccess, resetSearchLock } =
    useSearchFormControls({
      requiredValues: [selectedMonth, selectedYear],
      watchValues: [selectedMonth, selectedYear],
    });

  const {
    items: payrolls,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset,
  } = useInfinitePagination({
    enabled: true,
    pageSize: 10,
    resetDeps: [
      appliedFilters.month,
      appliedFilters.year,
      orderBy,
      order,
      searchKeyValue,
    ],
    onError: (e) => {
      const msg =
        e?.response?.data?.message || e?.message || "Failed to load payrolls";
      setTableError(msg);
      if (searchActionRef.current) searchActionRef.current = false;
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const params = {
        page,
        limit: pageSize,
        sortBy: orderBy,
        sortOrder: order,
        search: searchKeyValue?.trim() || undefined,
      };
      if (appliedFilters.month) params.month = appliedFilters.month;
      if (appliedFilters.year) params.year = appliedFilters.year;

      const res = await payrollService.getPayrollsPaginated(params, { signal });

      if (res?.success === false) {
        const msg = res?.message || "Failed to load payrolls";
        setTableError(msg);
        if (searchActionRef.current) searchActionRef.current = false;
        return { items: [], hasMore: false };
      }

      setTableError(null);
      if (searchActionRef.current && page === 1) {
        markSearchSuccess();
        searchActionRef.current = false;
      }

      return { items: res?.data || [], total: res?.total ?? res?.count ?? null };
    },
  });

  // Reset filters and fetch all
  const handleCancel = () => {
    setSelectedMonth("");
    setSelectedYear("");
    setAppliedFilters({ month: "", year: "" });
    reset();
    searchActionRef.current = false;
    resetSearchLock();
  };

  // Search (manual refresh with filters)
  const handleSearch = () => {
    if (!canSearch) return;
    searchActionRef.current = true;
    setAppliedFilters({ month: selectedMonth, year: selectedYear });
  };

  const handleDeleteClick = (row) => {
    setPayslipToDelete(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!payslipToDelete?.payrollId) return;

    try {
      const res = await payrollService.deletePayslip(payslipToDelete.payrollId);
      if (res.success) {
        reset();
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setDeleteDialogOpen(false);
      setPayslipToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setPayslipToDelete(null);
  };

  const handleViewPayslip = async (row) => {
    if (!row?.payrollId) return;
    setPayslipPreviewOpen(true);
    setPayslipPreviewLoading(true);
    try {
      const res = await payrollService.getPayslipById(row.payrollId);
      if (res?.success && res?.data) {
        setSelectedPayslip(res.data);
      } else {
        toastAPI.error("No payslip data found");
        setSelectedPayslip(null);
      }
    } catch (err) {
      toastAPI.error(err.response?.data?.message || "Failed to load payslip");
      setSelectedPayslip(null);
    } finally {
      setPayslipPreviewLoading(false);
    }
  };

  const getPayslipFileName = (payslip) => {
    const employeeName =
      payslip?.employee?.name || payslip?.employee?.employeeId || "Employee";
    const safeName = String(employeeName)
      .trim()
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_-]/g, "");
    const stamp = dayjs().format("YYYY-MM-DD");
    return `Payslip_${safeName}_${stamp}.pdf`;
  };

  const columns = [
    {
      id: "srNo",
      label: "Sr No.",
      renderCell: (_, index) => index + 1,
    },
    { id: "employeeName", label: "Employee Name" },
    { id: "month", label: "Month", render: (row) => row.month },
    { id: "year", label: "Year", render: (row) => row.year },
    {
      id: "basicSalary",
      label: "Basic Salary",
      renderCell: (row) => `₹ ${row.basicSalary?.toLocaleString() || 0}`,
    },
    {
      id: "totalEarnings",
      label: "Total Earnings",
      renderCell: (row) => `₹ ${row.totalEarnings?.toLocaleString() || 0}`,
    },
    {
      id: "totalDeductions",
      label: "Total Deductions",
      renderCell: (row) => `₹ ${row.totalDeductions?.toLocaleString() || 0}`,
    },
    {
      id: "netSalary",
      label: "Net Salary",
      renderCell: (row) => `₹ ${row.netSalary?.toLocaleString() || 0}`,
    },
    {
      id: "payslip",
      label: "Payslip",
      renderCell: (row) => (
        <PurpleOutline
          className="payslipBtn"
          onClick={() => handleViewPayslip(row)}
        >
          <img
            src="/assets/icons/Payslip.svg"
            alt="Payslip"
            style={{ width: 18, height: 18 }}
          />
          <Typography variant="body" ml={1}>
            View
          </Typography>
        </PurpleOutline>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1} justifyContent='center'>
          {/* <IconButton
            size="small"
            component={Link}
            to={`/payroll-management/update-payslip/${row.payrollId}`}
          >
            <img
              src="/assets/icons/editIcon.svg"
              alt="edit"
              style={{ width: 18, height: 18 }}
            />
          </IconButton> */}
          <IconButton size="small" onClick={() => handleDeleteClick(row)}>
            <img
              src="/assets/icons/deleteIcon.svg"
              alt="delete"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>
        </Stack>
      ),
    },
  ];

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
            Payroll Management
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5}>
            <PrimaryButton
              component={Link}
              to="/payroll-management/payroll/generate-payslip"
              startIcon={<AddIcon />}
            >
              Generate Payslip
            </PrimaryButton>
          </Stack>
        ) : (
          <IconButton onClick={() => setOpenMenu(!openMenu)}>
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {/* Mobile menu */}
      {isMobile && openMenu && (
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
            component={Link}
            to="/payroll-management/add"
            startIcon={<AddIcon />}
            fullWidth
          >
            Generate Payslip
          </PrimaryButton>
        </Box>
      )}

      {/* Filters - Month & Year with Search/Cancel */}
      <Box mb={4}>
        <Grid container spacing={3} justifyContent="center">
          {/* Month */}
          <Grid size={{ xs: 12, sm: 5, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Month</InputLabel>
            <Select
              fullWidth
              size="small"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              displayEmpty
              renderValue={(selected) => {
                if (!selected) {
                  return <span style={{ color: "var(--color-text-disabled)" }}>-- Select Month --</span>;
                }
                return selected;
              }}
            >
              <MenuItem value="" disabled>-- Select Month --</MenuItem>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                <MenuItem key={m} value={m}>
                  {new Date(0, m - 1).toLocaleString("default", { month: "long" })}
                </MenuItem>
              ))}
            </Select>
          </Grid>

          {/* Year */}
          <Grid size={{ xs: 12, sm: 5, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Year</InputLabel>
            <Select
              fullWidth
              size="small"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              displayEmpty
              renderValue={(selected) => {
                if (!selected) {
                  return <span style={{ color: "var(--color-text-disabled)" }}>-- Select Year --</span>;
                }
                return selected;
              }}
            >
              <MenuItem value="" disabled>-- Select Year --</MenuItem>
              {[2023, 2024, 2025, 2026, 2027].map((y) => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </Grid>

          {/* Buttons */}
          <Grid
            size={{ xs: 12 }}
            sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 3 }}
          >
            <PrimaryButton
              onClick={handleSearch}
              disabled={!canSearch}
              sx={{ minWidth: 120 }}
            >
              Search
            </PrimaryButton>

            <ExportPdfButton
              onClick={handleCancel}
              disabled={!canCancel}
              sx={{ minWidth: 120 }}
            >
              Cancel
            </ExportPdfButton>
          </Grid>
        </Grid>
      </Box>

      {/* Table */}
      {tableError ? (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{tableError}</Typography>
        </Box>
      ) : null}

      {!loading && payrolls.length === 0 && !searchKeyValue?.trim() ? (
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
            alt="No payroll data"
            style={{ maxWidth: "320px", height: "auto" }}
          />
          <Typography color="text.secondary">
            No payroll records found. {canSearch ? "Try different month/year." : "Please select month and year then click Search."}
          </Typography>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={payrolls}
          loading={loading}
          infiniteScroll={{
            enabled: true,
            hasMore,
            loading: loadingMore,
            onLoadMore: loadMore,
          }}
          onSort={(col, dir) => {
            setOrderBy(col);
            setOrder(dir);
          }}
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

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this payslip?"
      />

      <PreviewModal
        open={payslipPreviewOpen}
        onClose={() => {
          setPayslipPreviewOpen(false);
          setSelectedPayslip(null);
          setPayslipPreviewLoading(false);
        }}
        title="Payslip Preview"
        loading={payslipPreviewLoading}
        showDownload={!!selectedPayslip}
        downloadFileName={getPayslipFileName(selectedPayslip)}
      >
        {selectedPayslip ? (
          <PayslipDetails payslip={selectedPayslip} />
        ) : (
          <Typography color="text.secondary" sx={{ p: 4, textAlign: "center" }}>
            Loading payslip preview...
          </Typography>
        )}
      </PreviewModal>
    </Box>
  );
}

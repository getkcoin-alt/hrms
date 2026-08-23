import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import { PurpleOutline } from "../../components/ui/base/buttons";
import payrollService from "../../api/services/payroll.service"; // adjust path if needed
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import { toastAPI } from "../../services/toastBridge";
import PreviewModal from "../../components/ui/components/dialog/PreviewModal";
import PayslipDetails from "../../components/ui/components/payslip/PayslipDetails";
import dayjs from "dayjs";
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function PayrollManagementPage() {
  const [orderBy, setOrderBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [tableError, setTableError] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [payslipToDelete, setPayslipToDelete] = useState(null);
  const [payslipPreviewOpen, setPayslipPreviewOpen] = useState(false);
  const [payslipPreviewLoading, setPayslipPreviewLoading] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const {
    items: payrolls,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [orderBy, order, searchKeyValue],
    onError: (e) => {
      const msg =
        e?.response?.data?.message || e?.message || "Failed to load payrolls";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const params = {
        page,
        limit: pageSize,
        sortBy: orderBy,
        sortOrder: order,
        search: searchKeyValue?.trim() || undefined,
      };
      const res = await payrollService.getUserPayrollsPaginated(params, {
        signal,
      });
      if (res?.success === false) {
        const msg = res?.message || "Failed to load payrolls";
        setTableError(msg);
        return { items: [], hasMore: false };
      }
      setTableError(null);
      const payrollData = res?.payrollsWithMonthName || res?.data || [];
      const mapped = payrollData.map((item, index) => ({
        ...item,
        __cacheId:
          item.payrollId || item._id || `${item.month || "row"}-${index}`,
      }));
      return { items: mapped, total: res?.total ?? res?.count ?? null };
    },
  });

  const handleDeleteConfirm = async () => {
    if (!payslipToDelete?._id) return;

    try {
      reset();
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
    const payslipId = row?.payrollId || row?._id;
    if (!payslipId) return;
    setPayslipPreviewOpen(true);
    setPayslipPreviewLoading(true);
    try {
      const res = await payrollService.getUserPayslipById(payslipId);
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
      label: "Sr.No.",
      minWidth: 80,
      renderCell: (_, index) => index + 1,
    },
    {
      id: "month",
      label: "Month",
      minWidth: 130,
      render: (row) => row.month || "—",
    },
    {
      id: "payslipType",
      label: "Payslip",
      minWidth: 140,
      renderCell: () => "Net Salary", // static as per your screenshot
    },
    {
      id: "grossSalary",
      label: "Gross Salary",
      minWidth: 140,
      renderCell: (row) =>
        `₹ ${Number(row.grossSalary || 0).toLocaleString("en-IN")}`,
    },
    {
      id: "basicSalary",
      label: "Basic Salary",
      minWidth: 140,
      renderCell: (row) =>
        `₹ ${Number(row.basicSalary || 0).toLocaleString("en-IN")}`,
    },
    {
      id: "deduction",
      label: "Deduction",
      minWidth: 130,
      renderCell: (row) =>
        `₹ ${Number(row.totalDeductions || 0).toLocaleString("en-IN")}`,
    },
    {
      id: "netSalary",
      label: "Net Salary",
      minWidth: 140,
      renderCell: (row) =>
        `₹ ${Number(row.netSalary || 0).toLocaleString("en-IN")}`,
    },
    {
      id: "netSalaryAgain",
      label: "Net Salary", // duplicate as per screenshot
      minWidth: 140,
      renderCell: (row) =>
        `₹ ${Number(row.netSalary || 0).toLocaleString("en-IN")}`,
    },
    {
      id: "payslip",
      label: "Payslip",
      minWidth: 160,
      renderCell: (row) => (
        <PurpleOutline
          className="payslipBtn"
          onClick={() => handleViewPayslip(row)}
        >
          <img
            src="assets/icons/Payslip.svg"
            alt="Payslip"
            style={{ width: 18, height: 18 }}
          />
          <Typography variant="body2" ml={1}>
            Payslip
          </Typography>
        </PurpleOutline>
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
            Payroll Details
          </Typography>
        </Box>
      </Box>

      {tableError ? (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{tableError}</Typography>
        </Box>
      ) : null}

      {!loading && payrolls?.length === 0 && !searchKeyValue?.trim() ? (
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

// src/pages/leave/LeavePage.jsx
import React, { useState, useEffect, useCallback } from "react";
import { Box, IconButton, Stack, Typography, useMediaQuery, Chip, Grid, Card, CardContent } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import MenuIcon from "@mui/icons-material/Menu";
import DeleteIcon from "@mui/icons-material/Delete";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import DeleteConfirmDialog from "../../components/ui/components/dialog/DeleteConfirmDialog";
import leaveService from "../../api/services/leave.service";
import ApplyLeaveDrawer from "../../components/ui/components/offcanvas/ApplyLeaveDrawer";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY } from "../../utils/dateFormat";

const statusColors = {
  pending: { bg: "var(--color-warning)", label: "Pending" },
  approved: { bg: "var(--color-green-500-alt4)", label: "Approved" },
  rejected: { bg: "var(--color-red-300)", label: "Rejected" },
  cancelled: { bg: "var(--color-text-tertiary)", label: "Cancelled" },
};

export default function LeavePage() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [leaveToDelete, setLeaveToDelete] = useState(null);
  const [applyDrawerOpen, setApplyDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isMobile = useMediaQuery("(max-width:800px)");

  const extractLeaveBalances = (res) => {
    if (!res) return [];
    const direct = res?.data || res?.leaveBalances || res?.balances;
    if (Array.isArray(direct)) return direct;
    if (Array.isArray(direct?.data)) return direct.data;
    if (Array.isArray(res?.data?.data)) return res.data.data;
    return [];
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Leave Requests
      const reqRes = await leaveService.getUserLeaveRequest({
        search: searchKeyValue?.trim() || undefined,
      });
      if (reqRes?.success) {
        setLeaveRequests(reqRes?.data || [] || reqRes.leaveRequests || reqRes.requests || []);
      } else {
        setLeaveRequests([]);
      }

      // 2. Leave Balances
      const balRes = await leaveService.getUserLeaveBalance();
      if (balRes?.success) {
        setLeaveBalances(extractLeaveBalances(balRes));
      } else {
        setLeaveBalances([]);
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  }, [searchKeyValue]);

  useEffect(() => {
    fetchData();
  }, [searchKeyValue, applyDrawerOpen, fetchData]);

  const handleCancelLeave = async () => {
    if (!leaveToDelete?.leaveRequestId) return;
    try {
      // Adjust method name according to your service
      await leaveService.cancelLeaveRequest(leaveToDelete.leaveRequestId);
      fetchData();
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
    setDeleteDialogOpen(false);
    setLeaveToDelete(null);
  };

  const columns = [
    {
      id: "srNo",
      label: "Sr No",
      minWidth: 80,
      renderCell: (_, index) => index + 1,
    },
    {
      id: "leaveType",
      label: "Leave Type",
      minWidth: 160,
      renderCell: (row) =>
        row.leaveType ||
        row.leaveTypeName ||
        row.type ||
        row.leaveCategory ||
        "-",
    },
    {
      id: "leaveDate",
      label: "Leave Date",
      minWidth: 180,
      render: (row) => row.leaveDate
    },
    {
      id: "totalDays",
      label: "Days",
      minWidth: 80,
      align: "center",
      render: (row) =>
        row.totalDays ??
        row.days ??
        row.numberOfDays ??
        row.leaveDays ??
        "-",
    },
    {
      id: "appliedAt",
      label: "Apply Date",
      minWidth: 140,
      render: (row) => {
        const appliedAt = row.appliedAt || row.createdAt || row.applyDate;
        return formatDateDMY(appliedAt, "-");
      },
    },
    {
      id: "rejectionReason",
      label: "Rejection Reason",
      render: (row) =>
        row.rejectionReason || row.rejectReason || row.rejectRemark || "-",
    },
    {
      id: "reason",
      label: "Reason For Leave",
      render: (row) => row.reason || row.leaveReason || "-",
    },
    {
      id: "status",
      label: "Status",
      minWidth: 140,
      renderCell: (row) => {
        const statusKey = row?.status;
        const config = statusColors[statusKey] || {
          bg: "var(--color-neutral-400-alt6)",
          label: statusKey || "Unknown",
        };
        return (
          <Chip
            label={config.label}
            size="small"
            sx={{
              bgcolor: config.bg,
              color: "var(--color-surface)",
              py: 2,
              fontWeight: 900,
              minWidth: 100,
            }}
          />
        );
      },
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => {
        const isPending = row.status?.toLowerCase() === "pending";

        return (
          <Stack direction="row" justifyContent="center" spacing={1}>
            <IconButton
              size="small"
              color="error"
              disabled={!isPending}
              onClick={() => {
                if (isPending) {
                  setLeaveToDelete(row);
                  setDeleteDialogOpen(true);
                }
              }}
              sx={{
                cursor: isPending ? "pointer" : "not-allowed !important",
                opacity: isPending ? 1 : 0.7,
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        );
      },
    },
  ];

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600}>
            Leave Details
          </Typography>
        </Box>

        {!isMobile ? (
          <PrimaryButton
            startIcon={<AddIcon />}
            onClick={() => setApplyDrawerOpen(true)}
          >
            Apply Leave
          </PrimaryButton>
        ) : (
          <IconButton onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {/* Mobile Menu */}
      {isMobile && mobileMenuOpen && (
        <Box sx={{ mb: 2 }}>
          <PrimaryButton
            fullWidth
            startIcon={<AddIcon />}
            onClick={() => {
              setApplyDrawerOpen(true);
              setMobileMenuOpen(false);
            }}
          >
            Apply Leave
          </PrimaryButton>
        </Box>
      )}

      {/* Leave Requests Table */}
      {leaveRequests?.length <= 0 && !searchKeyValue?.trim() ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            gap: 3,
            py: 9,
            textAlign: "center",
          }}
        >
          <img
            src="/assets/images/NoData.svg"
            alt="No leave requests"
            style={{ maxWidth: "320px", height: "auto" }}
          />
          <Typography variant="body1" color="text.secondary">
            No leave requests found.
          </Typography>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={leaveRequests ?? []}
          rowIdKey="id"
          pagination
          totalCount={leaveRequests?.length}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={setPage}
          onRowsPerPageChange={setRowsPerPage}
          loading={loading}
          onSearch={(value) => {
            setSearchKeyValue(value);
            setPage(0);
          }}
          searchValue={searchKeyValue}
          searchDebounceMs={700}
        />
      )}
      {/* Leave Balance Cards */}
      <Box sx={{ mt: 5 }}>
        {leaveBalances.length > 0 && (
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Leave Balance
          </Typography>
        )}
        <Grid container spacing={2}>
          {leaveBalances.map((balance) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={balance.leaveTypeId}>
              <Card
                variant="outlined"
                display="flex"
                justifyContent="center"
                sx={{
                  height: "100%",
                  px: 6,
                  background:
                    "linear-gradient(to bottom, var(--color-surface), var(--color-blue-50-alt12))",
                }}
              >
                <CardContent sx={{ textAlign: "center" }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    {balance.leaveType}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    color="var(--color-neutral-400)"
                    display="flex"
                    justifyContent="center"
                  >
                    Available -{" "}
                    <Typography variant="body" fontWeight={700}>
                      {" "}
                      {balance.remaining}{" "}
                    </Typography>
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Apply Leave Drawer */}
      <ApplyLeaveDrawer
        open={applyDrawerOpen}
        onClose={() => setApplyDrawerOpen(false)}
        leaveBalances={leaveBalances}
        onSuccess={fetchData}
      />

      {/* Cancel Confirmation */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setLeaveToDelete(null);
        }}
        onConfirm={handleCancelLeave}
        message="Are you sure you want to cancel this leave request?"
        title="Cancel Leave Request"
      />
    </Box>
  );
}

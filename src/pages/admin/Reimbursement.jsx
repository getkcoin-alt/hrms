import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  FormControl,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  useMediaQuery,
} from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  PrimaryButton,
  PurpleOutline,
  ApprovedButton,
  ExportPdfButton,
  RejectedButton,
} from "../../components/ui/base/buttons"; // adjust imports
import MenuIcon from "@mui/icons-material/Menu";
import AddIcon from "@mui/icons-material/Add";
import reimbursementService from "../../api/services/reimbursement.service"; // adjust path
import departmentService from "../../api/services/department.service"; // assuming you have this
import leaveService from "../../api/services/leave.service"; // or wherever you get employees
import ViewBillDialog from "../../components/ui/components/dialog/ViewBill";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import { filterActiveDepartments, filterActiveEmployees } from "../../utils/statusFilters";
import { Link } from "react-router-dom";

export default function AdminReimbursement() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState("date");
  const [order, setOrder] = useState("desc");
  const [open, setOpen] = useState(false);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [reimbursements, setReimbursements] = useState([]);
  const [selectedReimbursementId, setSelectedReimbursementId] = useState();

  // Reject Dialog States
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const isPending = (status) => String(status || "").toLowerCase() === "pending";

  const [viewBillOpen, setViewBillOpen] = useState(false);
  const [selectedReimbursement, setSelectedReimbursement] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);

  // Filters
  const [department, setDepartment] = useState("");
  const [employeeName, setEmployeeName] = useState("");
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const isMobile = useMediaQuery("(max-width:800px)");

  // Fetch departments on mount
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await departmentService.getAllDepartments();
        if (res?.success) {
          setDepartments(filterActiveDepartments(res.data || []));
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
      }
    };
    fetchDepartments();
  }, []);

  // Fetch employees when department changes
  useEffect(() => {
    const fetchEmployees = async () => {
      if (!department) {
        setEmployees([]);
        return;
      }

      try {
        // You can use employeeService or any service that supports get by department
        // If you don't have it, replace with your actual API call
        const res = await leaveService.getEmployeesByDepartment(department);
        if (res?.success) {
          const empList = res?.employees || res.data || [];
          setEmployees(filterActiveEmployees(empList));
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
        setEmployees([]);
      }
    };

    fetchEmployees();
  }, [department]);

  // Fetch reimbursements (with filters)
  const fetchReimbursements = useCallback(async () => {
    try {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        sortBy: orderBy,
        sortOrder: order,
        departmentId: department || undefined,
        employeeName: employeeName || undefined,
        search: searchKeyValue?.trim() || undefined,
        // Add more filters if backend supports (status, date range, etc.)
      };

      const response =
        await reimbursementService.getReimbursementsForAdmin(params);

      const data = response?.data || [];
      setReimbursements(data);
    } catch (error) {
      console.error("Failed to fetch admin reimbursements:", error);
    }
  }, [
    page,
    rowsPerPage,
    department,
    employeeName,
    orderBy,
    order,
    searchKeyValue,
  ]);

  useEffect(() => {
    fetchReimbursements();
  }, [fetchReimbursements]);

  const handleSearch = () => {
    setPage(0); // reset to first page
    fetchReimbursements();
  };

  const handleReset = () => {
    setDepartment("");
    setEmployeeName("");
    setPage(0);
  };

  const openInNewTab = (url) => {
    if (!url || typeof url !== "string") return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const getFileUrlFromRow = (row) =>
    row?.fileUrl ||
    row?.billUrl ||
    row?.bill ||
    row?.receiptUrl ||
    row?.documentUrl ||
    row?.url ||
    null;

  const columns = [
    { id: "employeeId", label: "Employee Id", minWidth: 150 },
    { id: "employeeName", label: "Name", minWidth: 180 },
    { id: "department", label: "Department", minWidth: 180 },
    {
      id: "date",
      label: "Date",
      minWidth: 130,
      renderCell: (row) => (
        <span>
          {formatDateReadable(row.date, "-")}
        </span>
      ),
    },
    {
      id: "amount",
      label: "Amount",
      minWidth: 140,
      format: (value) => `₹ ${Number(value || 0).toLocaleString("en-IN")}`,
    },
    {
      id: "bills",
      label: "Bills",
      minWidth: 160,
      renderCell: (row) => (
        <PurpleOutline
          onClick={async () => {
            const id = row.reimbursementId || row.id; // dono mein se jo sahi ho
            if (!id) {
              toastAPI.error("Reimbursement ID not found");
              return;
            }

            try {
              const directUrl = getFileUrlFromRow(row);
              if (directUrl && /^https?:\/\//i.test(directUrl)) {
                openInNewTab(directUrl);
                return;
              }

              const response = await reimbursementService.ViewBillAdmin(id);
              const blob =
                response instanceof Blob ? response : new Blob([response]);
              if (!blob || (blob.size !== undefined && blob.size === 0)) {
                toastAPI.error("Bill file not available");
                return;
              }
              const url = URL.createObjectURL(blob);
              openInNewTab(url);
              setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
            } catch (err) {
              toastAPI.error(err?.response?.data?.message || "Failed to open bill");
            }
          }}
        >
          View Bills
        </PurpleOutline>
      ),
    },
    {
      id: "status",
      label: "Status",
      minWidth: 140,
      renderCell: (row) => (
        <Box
          sx={{
            px: 2,
            py: 0.5,
            borderRadius: 12,
            bgcolor:
              row.status === "Approved"
                ? "var(--color-green-50-alt2)"
                : row.status === "Rejected"
                  ? "var(--color-red-50-alt5)"
                  : "var(--color-amber-50-alt2)",
            color:
              row.status === "Approved"
                ? "var(--color-green-600-alt2)"
                : row.status === "Rejected"
                  ? "var(--color-red-500-alt5)"
                  : "var(--color-secondary-dark)",
            fontWeight: 500,
            fontSize: "0.875rem",
          }}
        >
          {row.status || "Pending"}
        </Box>
      ),
    },
    {
      id: "rejectionReason",
      label: "Rejection Reason",
      minWidth: 220,
      render: (row) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <span>{row.rejectionReason || "—"}</span>
        </Box>
      ),
    },
    {
      id: "remark",
      label: "Remark",
      minWidth: 220,
      render: (row) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <span>{row.remark || "—"}</span>
          {/* <img src="/assets/images/InfoIcon" width={16} alt="info" /> */}
        </Box>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" justifyContent="center" spacing={1}>
          <ApprovedButton
            size="small"
            onClick={() => handleApprove(row.reimbursementId)}
            disabled={!isPending(row.status)}
          >
            Approve
          </ApprovedButton>
          <RejectedButton
            size="small"
            color="error"
            variant="outlined"
            onClick={() => handleRejectClick(row.reimbursementId)}
            disabled={!isPending(row.status)}
          >
            Reject
          </RejectedButton>
        </Stack>
      ),
    },
  ];

  const handleApprove = async (id) => {
    // if (!window.confirm("Approve this reimbursement?")) return;
    try {
      await reimbursementService.approveReimbursement(id, {
        status: "Approved",
      });
      fetchReimbursements();
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  const handleRejectSubmit = async () => {
    // Handle Reject with Reason
    if (!selectedReimbursementId) return;

    try {
      const trimmedReason = rejectionReason.trim();
      const payload = {
        status: "Rejected",
        ...(trimmedReason ? { rejectionReason: trimmedReason } : {}),
      };

      const response = await reimbursementService.approveReimbursement(
        selectedReimbursementId,
        payload,
      );

      if (response?.success) {
        toastAPI.success("Reimbursement rejected successfully!");
        fetchReimbursements();
      } else {
        toastAPI.error(response?.message || "Failed to reject Reimbursement");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setRejectDialogOpen(false);
      setSelectedReimbursementId(null);
      setRejectionReason("");
    }
  };

  // Open Reject Dialog
  const handleRejectClick = (reimbursementId) => {
    setSelectedReimbursementId(reimbursementId);
    setRejectionReason(""); // reset reason
    setRejectDialogOpen(true);
  };

  return (
    <Box>
      {/* Header */}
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
            Reimbursement Details
          </Typography>
        </Box>
        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              component={Link}
              to="/reimbursement/add"
              startIcon={<AddIcon />}
            >
              Add Reimbursement
            </PrimaryButton>
          </Stack>
        ) : (
          <IconButton
            onClick={() => setOpen(!open)}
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

      {/* Mobile menu */}
      {isMobile && (
        <Box
          sx={{
            position: "absolute",
            right: 0,
            top: "20px",
            width: "220px",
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
            sx={{ p: open ? 2 : 0, opacity: open ? 1 : 0, transition: "0.3s" }}
          >
            <PrimaryButton
              component={Link}
              to="/reimbursement/add"
              startIcon={<AddIcon />}
            >
              Add Reimbursement
            </PrimaryButton>
          </Stack>
        </Box>
      )}

      {/* Filters */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3} alignItems="flex-end">
          <Grid size={{ xs: 12, sm: 6 }}>
            <InputLabel sx={{ mb: 1 }}>Department</InputLabel>
            <FormControl fullWidth size="small">
              <Select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                displayEmpty
              >
                <MenuItem value="" selected disabled>
                  --Select--
                </MenuItem>
                {departments.map((dept) => (
                  <MenuItem key={dept.id} value={dept.departmentId}>
                    {dept.department}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <InputLabel sx={{ mb: 1 }}>Name</InputLabel>
            <FormControl fullWidth size="small">
              <Select
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                displayEmpty
                disabled={!department}
              >
                <MenuItem value="" selected disabled>
                  --Select--
                </MenuItem>
                {employees.map((emp) => (
                  <MenuItem key={emp.id} value={emp.name || emp.employeeName}>
                    {emp.name || emp.employeeName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Stack direction="row" spacing={2} justifyContent="center">
              <PrimaryButton onClick={handleSearch}>Search</PrimaryButton>
              <ExportPdfButton onClick={handleReset}>Cancel</ExportPdfButton>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {reimbursements.length === 0 && !searchKeyValue?.trim() ? (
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
          data={reimbursements}
          pagination={true}
          totalCount={reimbursements.length} // replace with real total from API if available
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={setPage}
          onRowsPerPageChange={setRowsPerPage}
          onSort={(col, dir) => {
            setOrderBy(col);
            setOrder(dir);
            // fetch again if backend sorting supported
          }}
          orderBy={orderBy}
          order={order}
          onSearch={(value) => {
            setSearchKeyValue(value);
            setPage(0);
          }}
          searchValue={searchKeyValue}
          searchDebounceMs={700}
          disableLocalSort={true}
        />
      )}

      <ViewBillDialog
        open={viewBillOpen}
        onClose={() => {
          setViewBillOpen(false);
          setTimeout(() => {
            setPdfUrl(null);
            setSelectedReimbursement(null);
          }, 400);
        }}
        pdfUrl={pdfUrl}
        billName={
          selectedReimbursement?.billName ||
          selectedReimbursement?.fileName ||
          "Reimbursement Bill"
        }
      />

      {/* Reject Reason Dialog */}
      <Dialog
        open={rejectDialogOpen}
        onClose={() => setRejectDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Reject Reimbursement Application</DialogTitle>
        <DialogContent>
          <Typography
            variant="body2"
            color="text.secondary"
            gutterBottom
            sx={{ mb: 2 }}
          >
            Please provide a reason for rejection. You can submit
            directly without reason.
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Rejection Reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Enter reason here... "
            variant="outlined"

          />
        </DialogContent>
        <DialogActions>
          <ExportPdfButton onClick={() => setRejectDialogOpen(false)}>
            Cancel
          </ExportPdfButton>
          <RejectedButton onClick={handleRejectSubmit} autoFocus>
            Reject
          </RejectedButton>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

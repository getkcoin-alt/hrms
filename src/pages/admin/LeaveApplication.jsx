// // pages/leave/LeaveApplication.jsx
// import { useState, useEffect, useRef } from "react"; import { Box, Grid, Typography, InputLabel, Select, MenuItem, Stack, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from "@mui/material";
// import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
// import GlobalTable from "../../components/common/GlobalTable";
// import {
//   ApproveButton,
//   ExportPdfButton,
//   PrimaryButton,
//   RejectedButton,
// } from "../../components/ui/base/buttons";
// import AssignLeaveDialog from "../../components/ui/components/dialog/AssignLeaveDialog";
// import leaveService from "../../api/services/leave.service";
// import { departmentService } from "../../api";
// import { toastAPI } from "../../services/toastBridge";
// import { formatDateDMY } from "../../utils/dateFormat";
// import useSmartFetch from "../../hooks/useSmartFetch";
// import { filterActiveDepartments } from "../../utils/statusFilters";
// import useSearchFormControls from "../../hooks/useSearchFormControls";
// import useInfinitePagination from "../../hooks/useInfinitePagination";

// export default function LeaveApplication() {
//   const [orderBy, setOrderBy] = useState("name");
//   const [order, setOrder] = useState("asc");
//   const [openAdd, setOpenAdd] = useState(false);

//   const [selectedDepartment, setSelectedDepartment] = useState("");
//   const [appliedDepartment, setAppliedDepartment] = useState("");
//   const [departments, setDepartments] = useState([]);
//   const [searchKeyValue, setSearchKeyValue] = useState("");
//   const searchActionRef = useRef(false);

//   // Reject Dialog States
//   const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
//   const [selectedLeaveId, setSelectedLeaveId] = useState(null);
//   const [rejectionReason, setRejectionReason] = useState("");

//   const isPending = (status) => String(status || "").toLowerCase() === "pending";

//   const { canSearch, canCancel, markSearchSuccess, resetSearchLock } =
//     useSearchFormControls({
//       requiredValues: [selectedDepartment],
//       watchValues: [selectedDepartment],
//     });

//   // Columns
//   const columns = [
//     {
//       id: "srNo",
//       label: "Sr. No",
//       renderCell: (_, index) => index + 1,
//     },
//     {
//       id: "employeeName",
//       label: "Name",
//       render: (row) => row.employeeName || "-",
//     },
//     {
//       id: "department",
//       label: "Department",
//       render: (row) => row.department || "-",
//     },
//     {
//       id: "leaveType",
//       label: "Leave Type",
//       render: (row) => row.leaveType || "-",
//     },
//     {
//       id: "leaveDate",
//       label: "Leave Date",
//       renderCell: (row) => {
//         if (!row.fromDate || !row.toDate) return "-";
//         const from = formatDateDMY(row.fromDate);
//         const to = formatDateDMY(row.toDate);
//         return `${from} – ${to}`;
//       },
//     },
//     {
//       id: "days",
//       label: "Days",
//       renderCell: (row) => row.totalDays || 0,
//     },
//     {
//       id: "rejectionReason",
//       label: "Rejection Reason",
//       minWidth: 220,
//       render: (row) => (
//         <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
//           <span>{row.rejectionReason || "—"}</span>
//           {/* <img src="/assets/images/InfoIcon" width={16} alt="info" /> */}
//         </Box>
//       ),
//     },
//     {
//       id: "reason",
//       label: "Reason For Leave",
//       render: (row) => (
//         <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
//           <span>{row.reason || "—"}</span>
//           {/* <img src="/assets/images/InfoIcon" width={16} alt="info" /> */}
//         </Box>
//       ),
//     },
//     {
//       id: "status",
//       label: "Status",
//       renderCell: (row) => (
//         <Box
//           sx={{
//             color:
//               row.status === "approved"
//                 ? "success.main"
//                 : row.status === "rejected"
//                   ? "error.main"
//                   : "warning.main",
//             fontWeight: 700,
//           }}
//         >
//           {row.status?.toUpperCase() || "PENDING"}
//         </Box>
//       ),
//     },
//     {
//       id: "action",
//       label: "Action",
//       renderCell: (row) => (
//         <Stack direction="row" spacing={1}>
//           <ApproveButton
//             onClick={() => handleApprove(row.leaveRequestId)}
//             disabled={!isPending(row.status)}
//           />
//           <RejectedButton
//             onClick={() => handleRejectClick(row.leaveRequestId)}
//             disabled={!isPending(row.status)}
//           />
//         </Stack>
//       ),
//     },
//   ];

//   const { data: departmentsData = [], loading: departmentsLoading } =
//     useSmartFetch(
//       "admin-departments",
//       () => departmentService.getAllDepartments(),
//       {
//         select: (res) => filterActiveDepartments(res?.data || []),
//       },
//     );

//   const {
//     items: appliedLeaves,
//     loadingInitial: tableLoading,
//     loadingMore,
//     hasMore,
//     loadMore,
//     reset: resetAppliedLeaves,
//   } = useInfinitePagination({
//     pageSize: 10,
//     resetDeps: [orderBy, order, appliedDepartment, searchKeyValue],
//     fetchPage: async ({ page, pageSize, signal }) => {
//       const res = await leaveService.getAppliedLeavesPaginated(
//         {
//           page,
//           limit: pageSize,
//           sortBy: orderBy,
//           sortOrder: order,
//           search: searchKeyValue?.trim() || undefined,
//           ...(appliedDepartment ? { departmentId: appliedDepartment } : {}),
//         },
//         { signal },
//       );

//       if (searchActionRef.current && page === 1) {
//         markSearchSuccess();
//         searchActionRef.current = false;
//       }

//       return { items: res?.leaves || res?.data || [], total: res?.total ?? null };
//     },
//   });

//   useEffect(() => {
//     setDepartments(departmentsData);
//   }, [departmentsData]);

//   // Handle Approve
//   const handleApprove = async (leaveRequestId) => {
//     if (!leaveRequestId) return;

//     try {
//       const response = await leaveService.approveLeave(leaveRequestId, {
//         status: "approved",
//       });

//       if (response?.success) {
//         toastAPI.success("Leave approved successfully!");
//         resetAppliedLeaves();
//       } else {
//         toastAPI.error(response?.message || "Failed to approve leave");
//       }
//     } catch (err) {
//       toastAPI.error(err.response.data.message);
//     }
//   };

//   // Open Reject Dialog
//   const handleRejectClick = (leaveRequestId) => {
//     setSelectedLeaveId(leaveRequestId);
//     setRejectionReason(""); // reset reason
//     setRejectDialogOpen(true);
//   };

//   // Handle Reject with Reason
//   const handleRejectSubmit = async () => {
//     if (!selectedLeaveId) return;

//     try {
//       const trimmedReason = rejectionReason.trim();
//       const payload = {
//         status: "rejected",
//         ...(trimmedReason ? { rejectionReason: trimmedReason } : {}),
//       };

//       const response = await leaveService.approveLeave(
//         selectedLeaveId,
//         payload,
//       );

//       if (response?.success) {
//         toastAPI.success("Leave rejected successfully!");
//         resetAppliedLeaves();
//       } else {
//         toastAPI.error(response?.message || "Failed to reject leave");
//       }
//     } catch (err) {
//       toastAPI.error(err.response.data.message);
//     } finally {
//       setRejectDialogOpen(false);
//       setSelectedLeaveId(null);
//       setRejectionReason("");
//     }
//   };

//   // Search handler
//   const handleSearch = () => {
//     if (!canSearch) return;
//     searchActionRef.current = true;
//     setAppliedDepartment(selectedDepartment);
//     resetAppliedLeaves();
//   };

//   // Cancel / Reset
//   const handleCancel = () => {
//     setSelectedDepartment("");
//     setAppliedDepartment("");
//     resetAppliedLeaves();
//     searchActionRef.current = false;
//     resetSearchLock();
//   };

//   return (
//     <Box sx={{ position: "relative" }}>
//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "end",
//           mb: 3,
//         }}
//       >
//         <Box>
//           {/* <GlobalBreadcrumb /> */}
//           <Typography variant="h6" fontWeight={600} color="text.primary">
//             Leave Application Details
//           </Typography>
//         </Box>
//       </Box>

//       {/* Filter Section */}
//       <Box mb={4}>
//         <Grid container spacing={3} justifyContent="center">
//           <Grid size={{ xs: 12, md: 5 }}>
//             <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Department</InputLabel>
//             <Select
//               fullWidth
//               size="small"
//               value={selectedDepartment}
//               onChange={(e) => setSelectedDepartment(e.target.value)}
//               displayEmpty
//               renderValue={(selected) => {
//                 if (!selected) {
//                   return (
//                     <span style={{ color: "var(--color-text-disabled)" }}>
//                       -- Select Department --
//                     </span>
//                   );
//                 }
//                 const dept = departments.find(
//                   (d) => d.departmentId === selected,
//                 );
//                 return dept
//                   ? `${dept.department} (${dept.code || "-"} )`
//                   : selected;
//               }}
//             >
//               <MenuItem value="">-- All Departments --</MenuItem>
//               {departments?.map((dept) => (
//                 <MenuItem key={dept.departmentId} value={dept.departmentId}>
//                   {dept.department} ({dept.code || "-"})
//                 </MenuItem>
//               ))}
//             </Select>
//           </Grid>
//         </Grid>

//         <Box sx={{ textAlign: "center", mt: 3 }}>
//           <PrimaryButton
//             onClick={handleSearch}
//             disabled={!canSearch || tableLoading || departmentsLoading}
//             sx={{ minWidth: 140 }}
//           >
//             Search
//           </PrimaryButton>

//           <ExportPdfButton
//             sx={{ ml: 2, minWidth: 140 }}
//             onClick={handleCancel}
//             disabled={!canCancel}
//           >
//             Cancel
//           </ExportPdfButton>
//         </Box>
//       </Box>

//       {/* Table */}
//       <Box overflow="scroll">
//         {!tableLoading && appliedLeaves.length === 0 && !searchKeyValue?.trim() ? (
//           <Box
//             sx={{
//               display: "flex",
//               flexDirection: "column",
//               alignItems: "center",
//               justifyContent: "center",
//               minHeight: "400px",
//               gap: 3,
//               py: 8,
//               textAlign: "center",
//             }}
//           >
//             <img
//               src="/assets/images/NoData.svg"
//               alt="No leave applications"
//               style={{ maxWidth: "320px", height: "auto" }}
//             />
//             <Typography color="text.secondary">
//               No leave applications found.{" "}
//               {selectedDepartment
//                 ? "Try changing department filter."
//                 : "Please select a department and click Search."}
//             </Typography>
//           </Box>
//         ) : (
//           <GlobalTable
//             columns={columns}
//             data={appliedLeaves}
//             onSort={(col, newOrder) => {
//               setOrderBy(col);
//               setOrder(newOrder);
//             }}
//             orderBy={orderBy}
//             order={order}
//             loading={tableLoading}
//             infiniteScroll={{
//               enabled: true,
//               hasMore,
//               loading: loadingMore,
//               onLoadMore: loadMore,
//             }}
//             onSearch={(value) => {
//               setSearchKeyValue(value);
//             }}
//             searchValue={searchKeyValue}
//             searchDebounceMs={700}
//             disableLocalSort={true}
//           />
//         )}
//       </Box>

//       {/* Assign Leave Dialog */}
//       <AssignLeaveDialog
//         open={openAdd}
//         onClose={() => setOpenAdd(false)}
//         onSuccess={resetAppliedLeaves}
//       />

//       {/* Reject Reason Dialog */}
//       <Dialog
//         open={rejectDialogOpen}
//         onClose={() => setRejectDialogOpen(false)}
//         maxWidth="sm"
//         fullWidth
//       >
//         <DialogTitle>Reject Leave Application</DialogTitle>
//         <DialogContent>
//           <Typography
//             variant="body2"
//             color="text.secondary"
//             gutterBottom
//             sx={{ mb: 2 }}
//           >
//             Please provide a reason for rejection.
//           </Typography>
//           <TextField
//             fullWidth
//             multiline
//             rows={4}
//             label="Rejection Reason"
//             value={rejectionReason}
//             onChange={(e) => setRejectionReason(e.target.value)}
//             placeholder="Enter reason here... (not mandatory)"
//             variant="outlined"
//           />
//         </DialogContent>
//         <DialogActions>
//           <ExportPdfButton onClick={() => setRejectDialogOpen(false)}>
//             Cancel
//           </ExportPdfButton>
//           <RejectedButton onClick={handleRejectSubmit} autoFocus>
//             Reject
//           </RejectedButton>
//         </DialogActions>
//       </Dialog>
//     </Box>
//   );
// }

// pages/leave/LeaveApplication.jsx
import { useState, useEffect, useRef } from "react"; import { Box, Grid, Typography, InputLabel, Select, MenuItem, Stack, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ApproveButton,
  ExportPdfButton,
  PrimaryButton,
  RejectedButton,
} from "../../components/ui/base/buttons";
import AssignLeaveDialog from "../../components/ui/components/dialog/AssignLeaveDialog";
import leaveService from "../../api/services/leave.service";
import { departmentService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY } from "../../utils/dateFormat";
import useSmartFetch from "../../hooks/useSmartFetch";
import { filterActiveDepartments } from "../../utils/statusFilters";
import useSearchFormControls from "../../hooks/useSearchFormControls";
import useInfinitePagination from "../../hooks/useInfinitePagination";

export default function LeaveApplication() {
  const [orderBy, setOrderBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [openAdd, setOpenAdd] = useState(false);

  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [appliedDepartment, setAppliedDepartment] = useState("");
  const [departments, setDepartments] = useState([]);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const searchActionRef = useRef(false);

  // Reject Dialog States
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const isPending = (status) => String(status || "").toLowerCase() === "pending";

  const { canSearch, canCancel, markSearchSuccess, resetSearchLock } =
    useSearchFormControls({
      requiredValues: [selectedDepartment],
      watchValues: [selectedDepartment],
    });

  // Columns
  const columns = [
    {
      id: "srNo",
      label: "Sr. No",
      renderCell: (_, index) => index + 1,
    },
    {
      id: "employeeName",
      label: "Name",
      render: (row) => row.employeeName || "-",
    },
    {
      id: "department",
      label: "Department",
      render: (row) => row.department || "-",
    },
    {
      id: "leaveType",
      label: "Leave Type",
      render: (row) => row.leaveType || "-",
    },
    {
      id: "leaveDate",
      label: "Leave Date",
      renderCell: (row) => {
        if (!row.fromDate || !row.toDate) return "-";
        const from = formatDateDMY(row.fromDate);
        const to = formatDateDMY(row.toDate);
        return `${from} – ${to}`;
      },
    },
    {
      id: "days",
      label: "Days",
      renderCell: (row) => row.totalDays || 0,
    },
    {
      id: "rejectionReason",
      label: "Rejection Reason",
      minWidth: 220,
      render: (row) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <span>{row.rejectionReason || "—"}</span>
          {/* <img src="/assets/images/InfoIcon" width={16} alt="info" /> */}
        </Box>
      ),
    },
    {
      id: "reason",
      label: "Reason For Leave",
      render: (row) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <span>{row.reason || "—"}</span>
          {/* <img src="/assets/images/InfoIcon" width={16} alt="info" /> */}
        </Box>
      ),
    },
    {
      id: "status",
      label: "Status",
      renderCell: (row) => (
        <Box
          sx={{
            color:
              row.status === "approved"
                ? "success.main"
                : row.status === "rejected"
                  ? "error.main"
                  : "warning.main",
            fontWeight: 700,
          }}
        >
          {row.status?.toUpperCase() || "PENDING"}
        </Box>
      ),
    },
    {
      id: "managerApproval",
      label: "Manager Status",
      renderCell: (row) => {
        if (!row.reportingManagerId) return "—";
        const status = row.managerApprovalStatus;
        const color =
          status === "approved"
            ? "success.main"
            : status === "rejected"
              ? "error.main"
              : "warning.main";
        return (
          <Box sx={{ color, fontWeight: 600 }}>
            {status?.toUpperCase() || "PENDING"}
          </Box>
        );
      },
    },
    {
      id: "managerName",
      label: "Manager",
      renderCell: (row) => row.reportingManagerName || "—",
    },
    {
      id: "action",
      label: "Action",
      renderCell: (row) => (
        <Stack direction="row" spacing={1}>
          <ApproveButton
            onClick={() => handleApprove(row.leaveRequestId)}
            disabled={!isPending(row.status)}
          />
          <RejectedButton
            onClick={() => handleRejectClick(row.leaveRequestId)}
            disabled={!isPending(row.status)}
          />
        </Stack>
      ),
    },
  ];

  const { data: departmentsData = [], loading: departmentsLoading } =
    useSmartFetch(
      "admin-departments",
      () => departmentService.getAllDepartments(),
      {
        select: (res) => filterActiveDepartments(res?.data || []),
      },
    );

  const {
    items: appliedLeaves,
    loadingInitial: tableLoading,
    loadingMore,
    hasMore,
    loadMore,
    reset: resetAppliedLeaves,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [orderBy, order, appliedDepartment, searchKeyValue],
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await leaveService.getAppliedLeavesPaginated(
        {
          page,
          limit: pageSize,
          sortBy: orderBy,
          sortOrder: order,
          search: searchKeyValue?.trim() || undefined,
          ...(appliedDepartment ? { departmentId: appliedDepartment } : {}),
        },
        { signal },
      );

      if (searchActionRef.current && page === 1) {
        markSearchSuccess();
        searchActionRef.current = false;
      }

      return { items: res?.leaves || res?.data || [], total: res?.total ?? null };
    },
  });

  useEffect(() => {
    setDepartments(departmentsData);
  }, [departmentsData]);

  // Handle Approve
  const handleApprove = async (leaveRequestId) => {
    if (!leaveRequestId) return;

    try {
      const response = await leaveService.approveLeave(leaveRequestId, {
        status: "approved",
      });

      if (response?.success) {
        toastAPI.success("Leave approved successfully!");
        resetAppliedLeaves();
      } else {
        toastAPI.error(response?.message || "Failed to approve leave");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  // Open Reject Dialog
  const handleRejectClick = (leaveRequestId) => {
    setSelectedLeaveId(leaveRequestId);
    setRejectionReason(""); // reset reason
    setRejectDialogOpen(true);
  };

  // Handle Reject with Reason
  const handleRejectSubmit = async () => {
    if (!selectedLeaveId) return;

    try {
      const trimmedReason = rejectionReason.trim();
      const payload = {
        status: "rejected",
        ...(trimmedReason ? { rejectionReason: trimmedReason } : {}),
      };

      const response = await leaveService.approveLeave(
        selectedLeaveId,
        payload,
      );

      if (response?.success) {
        toastAPI.success("Leave rejected successfully!");
        resetAppliedLeaves();
      } else {
        toastAPI.error(response?.message || "Failed to reject leave");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setRejectDialogOpen(false);
      setSelectedLeaveId(null);
      setRejectionReason("");
    }
  };

  // Search handler
  const handleSearch = () => {
    if (!canSearch) return;
    searchActionRef.current = true;
    setAppliedDepartment(selectedDepartment);
    resetAppliedLeaves();
  };

  // Cancel / Reset
  const handleCancel = () => {
    setSelectedDepartment("");
    setAppliedDepartment("");
    resetAppliedLeaves();
    searchActionRef.current = false;
    resetSearchLock();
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
            Leave Application Details
          </Typography>
        </Box>
      </Box>

      {/* Filter Section */}
      <Box mb={4}>
        <Grid container spacing={3} justifyContent="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Department</InputLabel>
            <Select
              fullWidth
              size="small"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              displayEmpty
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <span style={{ color: "var(--color-text-disabled)" }}>
                      -- Select Department --
                    </span>
                  );
                }
                const dept = departments.find(
                  (d) => d.departmentId === selected,
                );
                return dept
                  ? `${dept.department} (${dept.code || "-"} )`
                  : selected;
              }}
            >
              <MenuItem value="">-- All Departments --</MenuItem>
              {departments?.map((dept) => (
                <MenuItem key={dept.departmentId} value={dept.departmentId}>
                  {dept.department} ({dept.code || "-"})
                </MenuItem>
              ))}
            </Select>
          </Grid>
        </Grid>

        <Box sx={{ textAlign: "center", mt: 3 }}>
          <PrimaryButton
            onClick={handleSearch}
            disabled={!canSearch || tableLoading || departmentsLoading}
            sx={{ minWidth: 140 }}
          >
            Search
          </PrimaryButton>

          <ExportPdfButton
            sx={{ ml: 2, minWidth: 140 }}
            onClick={handleCancel}
            disabled={!canCancel}
          >
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>

      {/* Table */}
      <Box overflow="scroll">
        {!tableLoading && appliedLeaves.length === 0 && !searchKeyValue?.trim() ? (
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
              alt="No leave applications"
              style={{ maxWidth: "320px", height: "auto" }}
            />
            <Typography color="text.secondary">
              No leave applications found.{" "}
              {selectedDepartment
                ? "Try changing department filter."
                : "Please select a department and click Search."}
            </Typography>
          </Box>
        ) : (
          <GlobalTable
            columns={columns}
            data={appliedLeaves}
            onSort={(col, newOrder) => {
              setOrderBy(col);
              setOrder(newOrder);
            }}
            orderBy={orderBy}
            order={order}
            loading={tableLoading}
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
            disableLocalSort={true}
          />
        )}
      </Box>

      {/* Assign Leave Dialog */}
      <AssignLeaveDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSuccess={resetAppliedLeaves}
      />

      {/* Reject Reason Dialog */}
      <Dialog
        open={rejectDialogOpen}
        onClose={() => setRejectDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Reject Leave Application</DialogTitle>
        <DialogContent>
          <Typography
            variant="body2"
            color="text.secondary"
            gutterBottom
            sx={{ mb: 2 }}
          >
            Please provide a reason for rejection.
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Rejection Reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Enter reason here... (not mandatory)"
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

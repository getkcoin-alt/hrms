// import React, { useState, useEffect, useCallback } from "react";
// import {
//   Alert,
//   Box,
//   Drawer,
//   IconButton,
//   Stack,
//   Typography,
//   useMediaQuery,
// } from "@mui/material";
// import { Close } from "@mui/icons-material";
// import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
// import GlobalTable from "../../components/common/GlobalTable";
// import {
//   ActiveButton,
//   DeActiveButton,
//   ExportPdfButton,
//   PrimaryButton,
// } from "../../components/ui/base/buttons";
// import Employee1 from "/assets/images/dummy-user.png";
// import AddIcon from "@mui/icons-material/Add";
// import { Link } from "react-router-dom";
// import MenuIcon from "@mui/icons-material/Menu";
// import ViewEmployeeDialog from "../../components/ui/components/dialog/ViewEmployeeDialog";
// import { employeeService } from "../../api";
// import { toastAPI } from "../../services/toastBridge";
// import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
// import UpdateContract from "./UpdateContract";
// import AntSwitch from "../../components/ui/base/AntSwitch";
// import useInfinitePagination from "../../hooks/useInfinitePagination";
// import TableShimmer from "../../components/common/shimmer/TableShimmer";

// export default function EmployeesPage() {
//   const [open, setOpen] = useState(false);
//   const [searchKeyValue, setSearchKeyValue] = useState("");

//   const [viewEmployeeOpen, setViewEmployeeOpen] = useState(false);
//   const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);

//   const isMobile = useMediaQuery("(max-width:800px)");

//   const [contractOffcanvasOpen, setContractOffcanvasOpen] = useState(false);
//   const [selectedContractEmployeeId, setSelectedContractEmployeeId] =
//     useState(null);
//   const [existingContractData, setExistingContractData] = useState(null);
//   const [isUpdatingContract, setIsUpdatingContract] = useState(false);

//   const normalizeEmployee = (employee) => {
//     const fullName =
//       employee?.name ||
//       employee?.fullName ||
//       employee?.employeeName ||
//       [employee?.firstName, employee?.lastName].filter(Boolean).join(" ");

//     return {
//       ...employee,
//       userId:
//         employee?.userId ||
//         employee?.id ||
//         employee?._id ||
//         employee?.employeeId,
//       employeeId:
//         employee?.employeeId ||
//         employee?.empId ||
//         employee?.employeeID ||
//         employee?.id,
//       name: fullName || "--",
//       designation:
//         employee?.designation ||
//         employee?.designationName ||
//         employee?.role ||
//         "--",
//       email:
//         employee?.email ||
//         employee?.workEmail ||
//         employee?.officeEmail ||
//         "--",
//       department:
//         employee?.department ||
//         employee?.departmentName ||
//         employee?.dept ||
//         "--",
//       status: employee?.status ?? employee?.isActive ?? employee?.active,
//       dateOfHiring:
//         employee?.dateOfHiring ||
//         employee?.dateOfHire ||
//         employee?.joiningDate,
//       image: employee?.image || employee?.avatar || employee?.profileImage,
//     };
//   };

//   const [tableError, setTableError] = useState(null);

//   const {
//     items: employees,
//     setItems: setEmployees,
//     loadingInitial: loading,
//     loadingMore,
//     hasMore,
//     loadMore,
//     reset,
//   } = useInfinitePagination({
//     pageSize: 10,
//     resetDeps: [searchKeyValue],
//     onError: (e) => {
//       const msg =
//         e?.response?.data?.message || e?.message || "Failed to load employees";
//       setTableError(msg);
//     },
//     fetchPage: async ({ page, pageSize, signal }) => {
//       const response = await employeeService.getEmployeesPaginated(
//         {
//           page,
//           limit: pageSize,
//           search: searchKeyValue?.trim() || undefined,
//         },
//         { signal },
//       );

//       const isExplicitFailure = response?.success === false;
//       if (isExplicitFailure) {
//         const msg = response?.message || "Failed to load employees";
//         setTableError(msg);
//         return { items: [], hasMore: false };
//       }

//       setTableError(null);

//       const employeeData =
//         response?.employeeData ||
//         response?.data?.employeeData ||
//         response?.data?.employees ||
//         response?.data?.data ||
//         response?.employees ||
//         response?.data ||
//         [];
//       const normalizedEmployees = Array.isArray(employeeData)
//         ? employeeData
//         : [];

//       const mappedEmployees = normalizedEmployees.map(normalizeEmployee);
//       const total =
//         response?.totalEmployees ||
//         response?.data?.totalEmployees ||
//         response?.data?.total ||
//         response?.total ||
//         null;

//       return { items: mappedEmployees, total };
//     },
//   });

//   // Toggle Active/Inactive locally (UI only)
//   const isActiveStatus = (status) => {
//     if (typeof status === "boolean") return status;
//     const value = String(status || "").toLowerCase();
//     return value === "active" || value === "1" || value === "true";
//   };

//   const updateEmployeeStatus = async (employeeId, nextStatus) => {
//     const payload = new FormData();
//     payload.append("status", nextStatus);
//     return employeeService.updateEmployee(employeeId, payload);
//   };

//   const handleToggleStatus = async (row) => {
//     const rowKey = row?.userId ?? row?.id ?? row?.employeeId;
//     if (!rowKey) return;

//     const nextStatus = isActiveStatus(row.status) ? "Inactive" : "Active";

//     // Optimistic UI update
//     setEmployees((prev) =>
//       prev.map((emp) => {
//         const empKey = emp?.userId ?? emp?.id ?? emp?.employeeId;
//         if (empKey !== rowKey) return emp;
//         return { ...emp, status: nextStatus };
//       }),
//     );

//     try {
//       await updateEmployeeStatus(rowKey, nextStatus);
//       toastAPI.success(`Employee set to ${nextStatus}`);
//     } catch (err) {
//       // Revert on error
//       setEmployees((prev) =>
//         prev.map((emp) => {
//           const empKey = emp?.userId ?? emp?.id ?? emp?.employeeId;
//           if (empKey !== rowKey) return emp;
//           return { ...emp, status: row.status };
//         }),
//       );
//       toastAPI.error(
//         err?.response?.data?.message || "Failed to update employee status",
//       );
//     }
//   };

//   const columns = [
//     {
//       id: "index",
//       label: "#",
//       renderCell: (row, index) => `${index + 1}.`,
//     },
//     {
//       id: "employeeId",
//       label: "Employee ID",
//       render: (row) => row.employeeId || "—",
//     },
//     {
//       id: "fullName",
//       label: "Full Name",
//       renderCell: (row) => (
//         <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
//           <img
//             src={row.image ? row.image : Employee1}
//             alt="avatar"
//             style={{
//               width: 32,
//               height: 32,
//               borderRadius: "50%",
//               objectFit: "contain",
//             }}
//             onError={(e) => (e.target.src = Employee1)}
//           />
//           {row.name || "—"}
//         </Box>
//       ),
//     },
//     {
//       id: "designation",
//       label: "Designation",
//       render: (row) => row.designation || "—",
//     },
//     {
//       id: "email",
//       label: "Work Email",
//       render: (row) => row.email || "—",
//     },
//     {
//       id: "department",
//       label: "Department",
//       render: (row) => row.department || "—",
//     },
//     {
//       id: "status",
//       label: "Status",
//       align: "center",
//       renderCell: (row) =>
//         isActiveStatus(row.status) ? (
//           <ActiveButton>Active</ActiveButton>
//         ) : (
//           <DeActiveButton>Inactive</DeActiveButton>
//         ),
//     },
//     {
//       id: "dateOfHire",
//       label: "Date of Hire",
//       renderCell: (row) =>
//         formatDateReadable(row.dateOfHiring),
//     },
//     {
//       id: "statusToggle",
//       label: "Active / Inactive",
//       align: "center",
//       renderCell: (row) => (
//         <Box
//           sx={{
//             display: "flex",
//             alignItems: "center",
//             gap: 1,
//             justifyContent: "center",
//           }}
//         >
//           <AntSwitch
//             checked={isActiveStatus(row.status)}
//             onChange={() => handleToggleStatus(row)}
//             inputProps={{ "aria-label": "toggle employee status" }}
//           />
//           {/* <Typography variant="caption">
//             {isActiveStatus(row.status) ? "Active" : "Inactive"}
//           </Typography> */}
//         </Box>
//       ),
//     },
//     {
//       id: "actions",
//       label: "Actions",
//       align: "center",
//       renderCell: (row) => (
//         <Stack direction="row" spacing={1.5} justifyContent="center" alignItems="center">
//           {/* 1. Update Employee (Redirect) */}
//           <IconButton
//             size="small"
//             component={Link}
//             to={`/employees/update/${row.userId}`}
//           >
//             <img
//               src="/assets/icons/editIcon.svg"
//               alt="edit"
//               style={{ width: 18, height: 18 }}
//             />
//           </IconButton>

//           {/* 2. NEW - Update Contract Icon */}
//           <IconButton
//             size="small"
//             onClick={() => handleOpenContractUpdate(row.salaryId)}
//           >
//             <img
//               src="/assets/icons/Payslip.svg" // Ya koi contract icon
//               alt="contract"
//               style={{ width: 18, height: 18 }}
//             />
//           </IconButton>

//           {/* 3. View */}
//           <IconButton
//             size="small"
//             onClick={() => {
//               setSelectedEmployeeId(row.userId);
//               setViewEmployeeOpen(true);
//             }}
//           >
//             <img
//               src="/assets/icons/eye.svg"
//               alt="view"
//               style={{ width: 18, height: 18 }}
//             />
//           </IconButton>

//           {/* Toggle moved to its own column */}
//         </Stack>
//       ),
//     },
//   ];
//   const hasNoData =
//     !loading && !tableError && employees.length === 0 && !searchKeyValue?.trim();
//   const showLoading = loading && employees.length === 0;

//   // 2. Contract fetch function
//   const fetchContractByUserId = useCallback(async (userId) => {
//     try {
//       const res =
//         (await employeeService.getContractByUserId?.(userId)) ||
//         employeeService.getEmployeeContracts?.({ userId, limit: 1 });
//       if (res?.success && res.data?.[0]) {
//         setExistingContractData(res.data[0]);
//         setIsUpdatingContract(true);
//       } else {
//         setExistingContractData(null);
//         setIsUpdatingContract(false);
//       }
//     } catch (err) {
//       toastAPI.error(err.response.data.message);
//       setExistingContractData(null);
//       setIsUpdatingContract(false);
//     }
//   }, []);

//   // 3. Contract handlers
//   const handleOpenContractUpdate = useCallback(
//     async (employeeId) => {
//       setSelectedContractEmployeeId(employeeId);
//       await fetchContractByUserId(employeeId);
//       setContractOffcanvasOpen(true);
//     },
//     [fetchContractByUserId],
//   );

//   // // 4. Contract submit handler (parent level)
//   // // 1. First, fix handleContractSubmit - PROPER SEQUENCE
//   // const handleContractSubmit = async (contractData) => {
//   //   setLoading(true);
//   //   try {
//   //     const payload = contractData;
//   //     const res = await employeeService.createContract(payload);
//   //           if (res?.success) {
//   //       toastAPI.success(
//   //         "Contract created!",
//   //       );

//   //       // ✅ CRITICAL: Close modal FIRST
//   //       setContractOffcanvasOpen(false);

//   //       // ✅ Reset states AFTER modal closes
//   //       setTimeout(() => {
//   //         handleCloseContractUpdate();
//   //         fetchEmployees(); // Refresh table
//   //       }, 100); // Small delay to ensure modal closes properly
//   //     }
//   //   } catch (err) {
//   //     toastAPI.error(err.response.data.message);
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };

//   const handleContractUpdate = async (contractData) => {
//     setIsUpdatingContract(true);
//     try {
//       const payload = { ...contractData, userId: selectedContractEmployeeId };
//       const res = await employeeService.updateContract(
//         selectedContractEmployeeId,
//         payload,
//       )
//       if (res?.success) {
//         toastAPI.success(
//           "Contract updated!",
//         );

//         // ✅ CRITICAL: Close modal FIRST
//         setContractOffcanvasOpen(false);

//         // ✅ Reset states AFTER modal closes
//         setTimeout(() => {
//           handleCloseContractUpdate();
//           reset(); // Refresh table
//         }, 100); // Small delay to ensure modal closes properly
//       }
//     } catch (err) {
//       toastAPI.error(err.response.data.message);
//     } finally {
//       setIsUpdatingContract(false);
//     }
//   };

//   // 2. Fix handleCloseContractUpdate - BETTER CLEANUP
//   const handleCloseContractUpdate = useCallback(() => {
//     setContractOffcanvasOpen(false);
//     setSelectedContractEmployeeId(null);
//     setExistingContractData(null);
//     setIsUpdatingContract(false);
//   }, []);

//   // 3. Add useEffect to handle modal close properly
//   useEffect(() => {
//     if (!contractOffcanvasOpen) {
//       // Reset states when modal closes
//       setSelectedContractEmployeeId(null);
//       setExistingContractData(null);
//       setIsUpdatingContract(false);
//     }
//   }, [contractOffcanvasOpen]);

//   return (
//     <Box sx={{ position: "relative" }}>
//       {/* Header */}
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
//             Employees Details
//           </Typography>
//         </Box>

//         {!isMobile ? (
//           <Stack direction="row" spacing={1.5} alignItems="center">
//             <PrimaryButton
//               component={Link}
//               to="/employees/add"
//               startIcon={<AddIcon />}
//             >
//               Add New Employee
//             </PrimaryButton>

//             {/* <ExportPdfButton startIcon={<img src='/assets/icons/PDF.svg' alt="PDF" />}>
//               Export to PDF
//             </ExportPdfButton> */}
//           </Stack>
//         ) : (
//           <IconButton
//             onClick={() => setOpen(!open)}
//             sx={{ border: "1px solid var(--color-neutral-200-alt7)", borderRadius: 2 }}
//           >
//             <MenuIcon />
//           </IconButton>
//         )}
//       </Box>

//       {isMobile && (
//         <Box
//           sx={{
//             position: "absolute",
//             right: 0,
//             top: "10",
//             width: "fit-content",
//             overflow: "hidden",
//             borderRadius: "10px",
//             boxShadow: "0 4px 12px var(--color-black-alpha-30)",
//             background: "var(--color-surface)",
//             transition: "max-height 0.3s ease",
//             maxHeight: open ? "300px" : "0px",
//             zIndex: 30,
//           }}
//         >
//           <Stack
//             spacing={1.5}
//             sx={{ p: open ? 1 : 0, opacity: open ? 1 : 0, transition: "0.3s" }}
//           >
//             <PrimaryButton
//               component={Link}
//               to="/employees/add"
//               startIcon={<AddIcon />}
//             >
//               Add New Employee
//             </PrimaryButton>
//           </Stack>
//         </Box>
//       )}

//       {/* Error state */}
//       {tableError && (
//         <Alert
//           severity="error"
//           sx={{ mb: 2 }}
//           action={
//             <PrimaryButton onClick={reset} size="small">
//               Retry
//             </PrimaryButton>
//           }
//         >
//           {tableError}
//         </Alert>
//       )}

//       {/* Table */}
//       {showLoading ? (
//         <TableShimmer rows={6} columns={8} />
//       ) : hasNoData ? (
//         <Box
//           sx={{
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//             justifyContent: "center",
//             minHeight: "400px",
//             gap: 3,
//             py: 6,
//             textAlign: "center",
//           }}
//         >
//           <img
//             src="/assets/images/NoData.svg" // ← correct path (assuming public/assets or src/assets is properly set up)
//             alt="No data found"
//             style={{ width: "auto", maxWidth: "320px", height: "auto" }}
//           />
//           <Typography variant="body2" color="text.secondary">
//             Get started by adding a new Employee
//           </Typography>

//           {/* Optional: Add button here too for better UX */}
//           <PrimaryButton
//             component={Link}
//             to="/employees/add"
//             startIcon={<AddIcon />}
//           >
//             Add New Employee
//           </PrimaryButton>
//         </Box>
//       ) : (
//         <GlobalTable
//           columns={columns}
//           data={employees}
//           loading={loading}
//           rowIdKey="userId"
//           infiniteScroll={{
//             enabled: true,
//             hasMore,
//             loading: loadingMore,
//             onLoadMore: loadMore,
//             thresholdPx: 220,
//           }}
//           onSearch={(value) => setSearchKeyValue(value)}
//           searchValue={searchKeyValue}
//           searchDebounceMs={700}
//         />
//       )}

//       {/* View Employee Dialog */}
//       <ViewEmployeeDialog
//         open={viewEmployeeOpen}
//         onClose={() => {
//           setViewEmployeeOpen(false);
//           setSelectedEmployeeId(null); // ✅ Reset ID
//         }}
//         employeeId={selectedEmployeeId} // ✅ Pass ID (not full employee)
//       />

//       {/* ✅ Contract Update Drawer */}
//       <Drawer
//         anchor="right"
//         open={contractOffcanvasOpen}
//         onClose={handleCloseContractUpdate} // ✅ Single source of truth
//         sx={{
//           "& .MuiDrawer-paper": {
//             width: { xs: "100%", sm: 1000 },
//             height: "100vh",
//           },
//         }}
//         ModalProps={{
//           keepMounted: true,
//           onClose: handleCloseContractUpdate, // ✅ Double protection
//         }}
//       >
//         <Box
//           sx={{
//             p: 3,
//             height: "100%",
//             display: "flex",
//             flexDirection: "column",
//           }}
//         >
//           <Stack
//             direction="row"
//             justifyContent="space-between"
//             alignItems="center"
//             mb={2}
//             sx={{ borderBottom: "1px solid var(--color-surface-soft)", pb: 2 }}
//           >
//             <Typography variant="h6" fontWeight={600}>
//               Update Contract
//             </Typography>
//             <IconButton
//               onClick={handleCloseContractUpdate}
//               disabled={isUpdatingContract} // ✅ Disable during update
//             >
//               <Close />
//             </IconButton>
//           </Stack>

//           <Box sx={{ flex: 1, overflow: "auto", pb: 2 }}>
//             <UpdateContract
//               userId={selectedContractEmployeeId}
//               onContractSubmit={handleContractUpdate}
//               onClose={handleCloseContractUpdate}
//               existingData={existingContractData}
//               isUpdating={isUpdatingContract}
//               loading={loading}
//               isEmbedded={true}
//             />
//           </Box>
//         </Box>
//       </Drawer>
//     </Box>
//   );
// }

// // anchor="bottom"
// // PaperProps={{
// //   sx: { height: '90vh', borderTopLeftRadius: 16, borderTopRightRadius: 16 },
// // }}
// // open={contractOffcanvasOpen}
// // onClose={handleCloseContractUpdate}
// // ModalProps={{ keepMounted: true }}

// // anchor="right"
// // open={contractOffcanvasOpen}
// // onClose={handleCloseContractUpdate}
// // sx={{
// //   "& .MuiDrawer-paper": {
// //     width: { xs: "100%", sm: 1000 },
// //     height: "100vh",
// //   },
// // }}
// // ModalProps={{ keepMounted: true }}


import React, { useState, useEffect, useCallback } from "react";
import {
  Alert,
  Box,
  Drawer,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ActiveButton,
  DeActiveButton,
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import Employee1 from "/assets/images/dummy-user.png";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import ViewEmployeeDialog from "../../components/ui/components/dialog/ViewEmployeeDialog";
import { employeeService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import UpdateContract from "./UpdateContract";
import AntSwitch from "../../components/ui/base/AntSwitch";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import PersonSearchRoundedIcon from "@mui/icons-material/PersonSearchRounded";

export default function EmployeesPage() {
  const [open, setOpen] = useState(false);
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [viewEmployeeOpen, setViewEmployeeOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);

  const isMobile = useMediaQuery("(max-width:800px)");

  const [contractOffcanvasOpen, setContractOffcanvasOpen] = useState(false);
  const [selectedContractEmployeeId, setSelectedContractEmployeeId] =
    useState(null);
  const [existingContractData, setExistingContractData] = useState(null);
  const [isUpdatingContract, setIsUpdatingContract] = useState(false);

  const normalizeEmployee = (employee) => {
    const fullName =
      employee?.name ||
      employee?.fullName ||
      employee?.employeeName ||
      [employee?.firstName, employee?.lastName].filter(Boolean).join(" ");

    return {
      ...employee,
      userId:
        employee?.userId ||
        employee?.id ||
        employee?._id ||
        employee?.employeeId,
      employeeId:
        employee?.employeeId ||
        employee?.empId ||
        employee?.employeeID ||
        employee?.id,
      name: fullName || "--",
      designation:
        employee?.designation ||
        employee?.designationName ||
        employee?.role ||
        "--",
      email:
        employee?.email ||
        employee?.workEmail ||
        employee?.officeEmail ||
        "--",
      department:
        employee?.department ||
        employee?.departmentName ||
        employee?.dept ||
        "--",
      status: employee?.status ?? employee?.isActive ?? employee?.active,
      dateOfHiring:
        employee?.dateOfHiring ||
        employee?.dateOfHire ||
        employee?.joiningDate,
      image: employee?.image || employee?.avatar || employee?.profileImage,
      reportingManagerName: employee?.reportingManagerName || null,
    };
  };

  const [tableError, setTableError] = useState(null);

  const {
    items: employees,
    setItems: setEmployees,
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
        e?.response?.data?.message || e?.message || "Failed to load employees";
      setTableError(msg);
    },
    fetchPage: async ({ page, pageSize, signal }) => {
      const response = await employeeService.getEmployeesPaginated(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      const isExplicitFailure = response?.success === false;
      if (isExplicitFailure) {
        const msg = response?.message || "Failed to load employees";
        setTableError(msg);
        return { items: [], hasMore: false };
      }

      setTableError(null);

      const employeeData =
        response?.employeeData ||
        response?.data?.employeeData ||
        response?.data?.employees ||
        response?.data?.data ||
        response?.employees ||
        response?.data ||
        [];
      const normalizedEmployees = Array.isArray(employeeData)
        ? employeeData
        : [];

      const mappedEmployees = normalizedEmployees.map(normalizeEmployee);
      const total =
        response?.totalEmployees ||
        response?.data?.totalEmployees ||
        response?.data?.total ||
        response?.total ||
        null;

      return { items: mappedEmployees, total };
    },
  });

  // Toggle Active/Inactive locally (UI only)
  const isActiveStatus = (status) => {
    if (typeof status === "boolean") return status;
    const value = String(status || "").toLowerCase();
    return value === "active" || value === "1" || value === "true";
  };

  const updateEmployeeStatus = async (employeeId, nextStatus) => {
    const payload = new FormData();
    payload.append("status", nextStatus);
    return employeeService.updateEmployee(employeeId, payload);
  };

  const handleToggleStatus = async (row) => {
    const rowKey = row?.userId ?? row?.id ?? row?.employeeId;
    if (!rowKey) return;

    const nextStatus = isActiveStatus(row.status) ? "Inactive" : "Active";

    // Optimistic UI update
    setEmployees((prev) =>
      prev.map((emp) => {
        const empKey = emp?.userId ?? emp?.id ?? emp?.employeeId;
        if (empKey !== rowKey) return emp;
        return { ...emp, status: nextStatus };
      }),
    );

    try {
      await updateEmployeeStatus(rowKey, nextStatus);
      toastAPI.success(`Employee set to ${nextStatus}`);
    } catch (err) {
      // Revert on error
      setEmployees((prev) =>
        prev.map((emp) => {
          const empKey = emp?.userId ?? emp?.id ?? emp?.employeeId;
          if (empKey !== rowKey) return emp;
          return { ...emp, status: row.status };
        }),
      );
      toastAPI.error(
        err?.response?.data?.message || "Failed to update employee status",
      );
    }
  };

  const columns = [
    {
      id: "index",
      label: "#",
      renderCell: (row, index) => `${index + 1}.`,
    },
    {
      id: "employeeId",
      label: "Employee ID",
      render: (row) => row.employeeId || "—",
    },
    {
      id: "fullName",
      label: "Full Name",
      renderCell: (row) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <img
            src={row.image ? row.image : Employee1}
            alt="avatar"
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              objectFit: "contain",
            }}
            onError={(e) => (e.target.src = Employee1)}
          />
          {row.name || "—"}
        </Box>
      ),
    },
    {
      id: "designation",
      label: "Designation",
      render: (row) => row.designation || "—",
    },
    {
      id: "email",
      label: "Work Email",
      render: (row) => row.email || "—",
    },
    {
      id: "department",
      label: "Department",
      render: (row) => row.department || "—",
    },
    {
      id: "reportingManager",
      label: "Reporting Manager",
      renderCell: (row) => row.reportingManagerName || "—",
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
      id: "dateOfHire",
      label: "Date of Hire",
      renderCell: (row) =>
        formatDateReadable(row.dateOfHiring),
    },
    {
      id: "statusToggle",
      label: "Active / Inactive",
      align: "center",
      renderCell: (row) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            justifyContent: "center",
          }}
        >
          <AntSwitch
            checked={isActiveStatus(row.status)}
            onChange={() => handleToggleStatus(row)}
            inputProps={{ "aria-label": "toggle employee status" }}
          />
          {/* <Typography variant="caption">
            {isActiveStatus(row.status) ? "Active" : "Inactive"}
          </Typography> */}
        </Box>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1.5} justifyContent="center" alignItems="center">
          <IconButton
            size="small"
            component={Link}
            to={`/people/employees/${row.userId}`}
            aria-label={`Open ${row.name} employee 360`}
            title="Employee 360"
            color="primary"
          >
            <PersonSearchRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
          {/* 1. Update Employee (Redirect) */}
          <IconButton
            size="small"
            component={Link}
            to={`/employees/update/${row.userId}`}
          >
            <img
              src="/assets/icons/editIcon.svg"
              alt="edit"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>

          {/* 2. NEW - Update Contract Icon */}
          <IconButton
            size="small"
            onClick={() => handleOpenContractUpdate(row.salaryId)}
          >
            <img
              src="/assets/icons/Payslip.svg" // Ya koi contract icon
              alt="contract"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>

          {/* 3. View */}
          <IconButton
            size="small"
            onClick={() => {
              setSelectedEmployeeId(row.userId);
              setViewEmployeeOpen(true);
            }}
          >
            <img
              src="/assets/icons/eye.svg"
              alt="view"
              style={{ width: 18, height: 18 }}
            />
          </IconButton>

          {/* Toggle moved to its own column */}
        </Stack>
      ),
    },
  ];
  const hasNoData =
    !loading && !tableError && employees.length === 0 && !searchKeyValue?.trim();
  const showLoading = loading && employees.length === 0;

  // 2. Contract fetch function
  const fetchContractByUserId = useCallback(async (userId) => {
    try {
      const res =
        (await employeeService.getContractByUserId?.(userId)) ||
        employeeService.getEmployeeContracts?.({ userId, limit: 1 });
      if (res?.success && res.data?.[0]) {
        setExistingContractData(res.data[0]);
        setIsUpdatingContract(true);
      } else {
        setExistingContractData(null);
        setIsUpdatingContract(false);
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
      setExistingContractData(null);
      setIsUpdatingContract(false);
    }
  }, []);

  // 3. Contract handlers
  const handleOpenContractUpdate = useCallback(
    async (employeeId) => {
      setSelectedContractEmployeeId(employeeId);
      await fetchContractByUserId(employeeId);
      setContractOffcanvasOpen(true);
    },
    [fetchContractByUserId],
  );

  // // 4. Contract submit handler (parent level)
  // // 1. First, fix handleContractSubmit - PROPER SEQUENCE
  // const handleContractSubmit = async (contractData) => {
  //   setLoading(true);
  //   try {
  //     const payload = contractData;
  //     const res = await employeeService.createContract(payload);
  //           if (res?.success) {
  //       toastAPI.success(
  //         "Contract created!",
  //       );

  //       // ✅ CRITICAL: Close modal FIRST
  //       setContractOffcanvasOpen(false);

  //       // ✅ Reset states AFTER modal closes
  //       setTimeout(() => {
  //         handleCloseContractUpdate();
  //         fetchEmployees(); // Refresh table
  //       }, 100); // Small delay to ensure modal closes properly
  //     }
  //   } catch (err) {
  //     toastAPI.error(err.response.data.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleContractUpdate = async (contractData) => {
    setIsUpdatingContract(true);
    try {
      const payload = { ...contractData, userId: selectedContractEmployeeId };
      const res = await employeeService.updateContract(
        selectedContractEmployeeId,
        payload,
      )
      if (res?.success) {
        toastAPI.success(
          "Contract updated!",
        );

        // ✅ CRITICAL: Close modal FIRST
        setContractOffcanvasOpen(false);

        // ✅ Reset states AFTER modal closes
        setTimeout(() => {
          handleCloseContractUpdate();
          reset(); // Refresh table
        }, 100); // Small delay to ensure modal closes properly
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setIsUpdatingContract(false);
    }
  };

  // 2. Fix handleCloseContractUpdate - BETTER CLEANUP
  const handleCloseContractUpdate = useCallback(() => {
    setContractOffcanvasOpen(false);
    setSelectedContractEmployeeId(null);
    setExistingContractData(null);
    setIsUpdatingContract(false);
  }, []);

  // 3. Add useEffect to handle modal close properly
  useEffect(() => {
    if (!contractOffcanvasOpen) {
      // Reset states when modal closes
      setSelectedContractEmployeeId(null);
      setExistingContractData(null);
      setIsUpdatingContract(false);
    }
  }, [contractOffcanvasOpen]);

  return (
    <Box sx={{ position: "relative" }}>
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
            Employees Details
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              component={Link}
              to="/employees/add"
              startIcon={<AddIcon />}
            >
              Add New Employee
            </PrimaryButton>

            {/* <ExportPdfButton startIcon={<img src='/assets/icons/PDF.svg' alt="PDF" />}>
              Export to PDF
            </ExportPdfButton> */}
          </Stack>
        ) : (
          <IconButton
            onClick={() => setOpen(!open)}
            sx={{ border: "1px solid var(--color-neutral-200-alt7)", borderRadius: 2 }}
          >
            <MenuIcon />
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
              component={Link}
              to="/employees/add"
              startIcon={<AddIcon />}
            >
              Add New Employee
            </PrimaryButton>
          </Stack>
        </Box>
      )}

      {/* Error state */}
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
      {showLoading ? (
        <TableShimmer rows={6} columns={8} />
      ) : hasNoData ? (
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
            Get started by adding a new Employee
          </Typography>

          {/* Optional: Add button here too for better UX */}
          <PrimaryButton
            component={Link}
            to="/employees/add"
            startIcon={<AddIcon />}
          >
            Add New Employee
          </PrimaryButton>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={employees}
          loading={loading}
          rowIdKey="userId"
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

      {/* View Employee Dialog */}
      <ViewEmployeeDialog
        open={viewEmployeeOpen}
        onClose={() => {
          setViewEmployeeOpen(false);
          setSelectedEmployeeId(null); // ✅ Reset ID
        }}
        employeeId={selectedEmployeeId} // ✅ Pass ID (not full employee)
      />

      {/* ✅ Contract Update Drawer */}
      <Drawer
        anchor="right"
        open={contractOffcanvasOpen}
        onClose={handleCloseContractUpdate} // ✅ Single source of truth
        sx={{
          "& .MuiDrawer-paper": {
            width: { xs: "100%", sm: 1000 },
            height: "100vh",
          },
        }}
        ModalProps={{
          keepMounted: true,
          onClose: handleCloseContractUpdate, // ✅ Double protection
        }}
      >
        <Box
          sx={{
            p: 3,
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
            sx={{ borderBottom: "1px solid var(--color-surface-soft)", pb: 2 }}
          >
            <Typography variant="h6" fontWeight={600}>
              Update Contract
            </Typography>
            <IconButton
              onClick={handleCloseContractUpdate}
              disabled={isUpdatingContract} // ✅ Disable during update
            >
              <Close />
            </IconButton>
          </Stack>

          <Box sx={{ flex: 1, overflow: "auto", pb: 2 }}>
            <UpdateContract
              userId={selectedContractEmployeeId}
              onContractSubmit={handleContractUpdate}
              onClose={handleCloseContractUpdate}
              existingData={existingContractData}
              isUpdating={isUpdatingContract}
              loading={loading}
              isEmbedded={true}
            />
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
}

// anchor="bottom"
// PaperProps={{
//   sx: { height: '90vh', borderTopLeftRadius: 16, borderTopRightRadius: 16 },
// }}
// open={contractOffcanvasOpen}
// onClose={handleCloseContractUpdate}
// ModalProps={{ keepMounted: true }}

// anchor="right"
// open={contractOffcanvasOpen}
// onClose={handleCloseContractUpdate}
// sx={{
//   "& .MuiDrawer-paper": {
//     width: { xs: "100%", sm: 1000 },
//     height: "100vh",
//   },
// }}
// ModalProps={{ keepMounted: true }}

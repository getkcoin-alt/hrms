// // pages/attendance/ViewEmployeeAttendance.jsx
// import {
//   Box,
//   Typography,
//   InputLabel,
//   Select,
//   MenuItem,
//   Grid,
// } from "@mui/material";
// import { DatePicker } from "@mui/x-date-pickers/DatePicker";
// import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
// import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
// import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
// import dayjs from "dayjs";
// import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
// import {
//   ExportPdfButton,
//   PrimaryButton,
// } from "../../components/ui/base/buttons";
// import { useState, useEffect, useRef, useCallback, useMemo } from "react";
// import GlobalTable from "../../components/common/GlobalTable";
// import attendanceService from "../../api/services/attendance.service";
// import { departmentService } from "../../api";
// // import { toastAPI } from "../../services/toastBridge";
// import presentTick from "/assets/icons/presentTick.svg";
// import absentTick from "/assets/icons/absentTick.svg";
// import { toastAPI } from "../../services/toastBridge";
// import { filterActiveDepartments } from "../../utils/statusFilters";
// import useSearchFormControls from "../../hooks/useSearchFormControls";
// import { useProfile } from "../../context/useProfile";
// import { getErrorMessage, safeArray } from "../../utils/apiGuards";

// const commonInputStyle = {
//   height: 56,
//   borderRadius: "1",
//   backgroundColor: "var(--color-surface)",
//   "& .MuiOutlinedInput-root": {
//     "& fieldset": { borderColor: "var(--color-blue-50-alt3)" },
//     "&:hover fieldset": { borderColor: "var(--color-blue-50-alt3)" },
//     "&.Mui-focused fieldset": { borderColor: "var(--color-primary)" },
//   },
//   "& .MuiInputBase-input": {
//     padding: "16px 14px",
//     fontSize: "1rem",
//     color: "var(--color-black)",
//   },
//   "& .MuiSelect-select": {
//     padding: "16px 14px !important",
//   },
//   "& .Mui-disabled": {
//     color: "#bcbcbc !important",
//     WebkitTextFillColor: "#bcbcbc !important",
//   },
// };

// export default function ViewEmployeeAttendance() {
//   const { profile } = useProfile();
//   // Filter States
//   const [selectedMonth, setSelectedMonth] = useState(null); // dayjs object for month/year
//   const [selectedDepartment, setSelectedDepartment] = useState("");
//   const [selectedDay, setSelectedDay] = useState(""); // optional day within selected month (1..31)
//   const [appliedFilters, setAppliedFilters] = useState({
//     month: null,
//     departmentId: "",
//     day: "",
//   });
//   const searchActionRef = useRef(false);
//   const [departments, setDepartments] = useState([]);

//   // Table States
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [orderBy, setOrderBy] = useState("name");
//   const [order, setOrder] = useState("asc");
//   const [tableData, setTableData] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [totalCount, setTotalCount] = useState(0);
//   const [searchKeyValue, setSearchKeyValue] = useState("");
//   const [dateHeader, setDateHeader] = useState([]);
//   const today = useMemo(() => dayjs().startOf("day"), []);
//   const companyStartDateCandidates = [
//     profile?.companyCreatedAt,
//     profile?.createdAt,
//     profile?.company?.createdAt,
//     profile?.companyDetails?.createdAt,
//     profile?.startDate,
//   ];
//   const derivedCompanyStartDate =
//     companyStartDateCandidates
//       .map((value) => (value ? dayjs(value) : null))
//       .find((value) => value?.isValid?.()) || today;
//   const minMonthDate = derivedCompanyStartDate.startOf("year");
//   const maxMonthDate = today.startOf("month");

//   const { canSearch, canCancel, markSearchSuccess, resetSearchLock } =
//     useSearchFormControls({
//       requiredValues: [selectedMonth, selectedDepartment],
//       // Date is optional, but changing it should also enable Search.
//       watchValues: [selectedMonth, selectedDepartment, selectedDay],
//     });
//   const markSearchSuccessRef = useRef(markSearchSuccess);

//   useEffect(() => {
//     markSearchSuccessRef.current = markSearchSuccess;
//   }, [markSearchSuccess]);

//   // Load departments on mount
//   useEffect(() => {
//     loadDepartments();
//   }, []);

//   const loadDepartments = async () => {
//     try {
//       const res = await departmentService.getAllDepartments();
//       if (res?.success) {
//         setDepartments(filterActiveDepartments(safeArray(res.data)));
//       } else {
//         setDepartments([]);
//       }
//     } catch (err) {
//       setDepartments([]);
//       toastAPI.error(getErrorMessage(err, "Failed to load departments"));
//     }
//   };

//   // NO initial API call — table empty until search

//   const fetchAttendanceData = useCallback(async () => {
//     if (!appliedFilters.month || !appliedFilters.departmentId) return;

//     setLoading(true);
//     try {
//       const departmentParam =
//         appliedFilters.departmentId === "__ALL__"
//           ? ""
//           : appliedFilters.departmentId;

//       const params = {
//         month: appliedFilters.month.format("MM"), // "01"
//         year: appliedFilters.month.format("YYYY"), // "2026"
//         department: departmentParam,
//         day: appliedFilters.day ? String(appliedFilters.day) : undefined,
//         sortBy: orderBy,
//         sortOrder: order,
//         search: searchKeyValue?.trim() || undefined,
//       };

//       // console.log("Calling monthly attendance API with:", params);

//       const response = await attendanceService.getMonthlyAttendance(params);

//       if (response?.success && Array.isArray(response.data)) {
//         const apiHeader = Array.isArray(response.dateHeader)
//           ? response.dateHeader
//           : [];
//         const header =
//           apiHeader.length > 0
//             ? apiHeader
//             : appliedFilters.day
//               ? [
//                   appliedFilters.month
//                     .startOf("month")
//                     .add(Number(appliedFilters.day) - 1, "day")
//                     .format("YYYY-MM-DD"),
//                 ]
//               : Array.from(
//                   { length: appliedFilters.month.daysInMonth() },
//                   (_, i) =>
//                     appliedFilters.month
//                       .startOf("month")
//                       .add(i, "day")
//                       .format("YYYY-MM-DD"),
//                 );
//         setDateHeader(header);

//         // Transform nested attendance data
//         const employeeMap = {};

//         response.data.forEach((employee) => {
//           const empId = employee.userId || employee.employeeId || "unknown";
//           if (!employeeMap[empId]) {
//             employeeMap[empId] = {
//               id: empId,
//               name: employee.name || "Unknown",
//               employeeId: employee.employeeId || "-",
//               days: {},
//             };
//           }

//           // Loop through each day's record in attendance array
//           (employee.attendance || []).forEach((record) => {
//             const recordKey = record?.date
//               ? dayjs(record.date).format("YYYY-MM-DD")
//               : null;
//             if (!recordKey) return;
//             employeeMap[empId].days[recordKey] = {
//               status: record.status,
//               checkIn: record.checkIn ?? null,
//               checkOut: record.checkOut ?? null,
//             };
//           });
//         });

//         // Fill missing header dates as Absent ("A")
//         Object.values(employeeMap).forEach((emp) => {
//           header.forEach((d) => {
//             if (!emp.days[d]) {
//               emp.days[d] = dayjs(d).isAfter(today, "day")
//                 ? { status: "upcoming", checkIn: null, checkOut: null }
//                 : { status: "absent", checkIn: null, checkOut: null };
//             }
//           });
//         });

//         const finalData = Object.values(employeeMap);

//         setTableData(finalData);
//         setTotalCount(finalData.length);
//         if (searchActionRef.current) {
//           markSearchSuccessRef.current?.();
//           searchActionRef.current = false;
//         }
//       } else {
//         setTableData([]);
//         setTotalCount(0);
//         setDateHeader([]);
//         if (searchActionRef.current) {
//           searchActionRef.current = false;
//         }
//         // toastAPI.info("No attendance data for this month");
//       }
//     } catch (error) {
//       console.error("Monthly attendance error:", error);
//       // toastAPI.error("Failed to load monthly attendance");
//       setTableData([]);
//       setTotalCount(0);
//       setDateHeader([]);
//       if (searchActionRef.current) {
//         searchActionRef.current = false;
//       }
//     } finally {
//       setLoading(false);
//     }
//   }, [appliedFilters, orderBy, order, searchKeyValue, today]);

//   const handleSearch = () => {
//     if (!canSearch) return;
//     searchActionRef.current = true;
//     setAppliedFilters({
//       month: selectedMonth,
//       departmentId: selectedDepartment,
//       day: selectedDay,
//     });
//   };

//   const handleCancel = () => {
//     setSelectedMonth(null);
//     setSelectedDepartment("");
//     setSelectedDay("");
//     setAppliedFilters({ month: null, departmentId: "", day: "" });
//     searchActionRef.current = false;
//     resetSearchLock();
//     setTableData([]); // Clear table
//     setTotalCount(0);
//     setDateHeader([]);
//   };

//   const handleSort = (column, newOrder) => {
//     setOrderBy(column);
//     setOrder(newOrder);
//   };

//   // API should only hit on Search click (not on selection change)
//   useEffect(() => {
//     fetchAttendanceData();
//   }, [fetchAttendanceData]);

//   // Dynamic columns: serial + name + dates (from API)
//   const columns = [
//     {
//       id: "serial",
//       label: "#",
//       renderCell: (row, index) => index + 1 + ".",
//     },
//     {
//       id: "name",
//       label: "Name",
//       render: (row) => row.name,
//     },
//     ...(dateHeader || []).map((dateStr) => {
//       const label =
//         dateHeader.length === 1
//           ? dayjs(dateStr).format("DD/MM/YYYY")
//           : dayjs(dateStr).format("DD/MM");
//       return {
//         id: `date_${dateStr}`,
//         label,
//         minWidth: 40,
//           align: "center",
//           renderCell: (row) => {
//             const record = row.days?.[dateStr];
//             const status = record?.status;
//             const isUpcoming = status === "upcoming";
//             const isPresent = status === "present";
//             const checkIn = record?.checkIn || "—";
//             const checkOut = record?.checkOut || "—";
//             return (
//             <Box
//               sx={{
//                 minWidth: 60,
//                 display: "flex",
//                 flexDirection: "column",
//                 alignItems: "center",
//                 gap: 0.25,
//               }}
//             >
//               {isPresent ? (
//                 <>
//                   <img
//                     src={presentTick}
//                     alt="P"
//                     style={{ width: 18, height: 18 }}
//                   />
//                   <Typography variant="caption" sx={{ fontSize: "0.65rem" }}>
//                     Check In - {checkIn}
//                   </Typography>
//                   <Typography variant="caption" sx={{ fontSize: "0.65rem" }}>
//                     Check Out - {checkOut}
//                   </Typography>
//                 </>
//               ) : isUpcoming ? (
//                 <Box
//                   sx={{
//                     display: "flex",
//                     flexDirection: "column",
//                     alignItems: "center",
//                     gap: 0.25,
//                     py: 1.2,
//                   }}
//                 >
//                   <Box
//                     sx={{
//                       width: 10,
//                       height: 10,
//                       borderRadius: "50%",
//                       bgcolor: "#bcbcbc",
//                     }}
//                   />
//                   <Typography
//                     variant="caption"
//                     sx={{ fontSize: "0.65rem", color: "#bcbcbc" }}
//                   >
//                     --
//                   </Typography>
//                 </Box>
//               ) : (
//                 <Box
//                   sx={{
//                     display: "flex",
//                     flexDirection: "column",
//                     alignItems: "center",
//                     gap: 0.25,
//                     py: 1.2,
//                   }}
//                 >
//                   <img
//                     src={absentTick}
//                     alt="A"
//                     style={{ width: 18, height: 18 }}
//                   />
//                   <Typography variant="caption" sx={{ fontSize: "0.65rem" }}>
//                     --
//                   </Typography>
//                 </Box>
//               )}
//             </Box>
//           );
//         },
//       };
//     }),
//   ];

//   return (
//     <LocalizationProvider dateAdapter={AdapterDayjs}>
//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           mb: 4,
//         }}
//       >
//         <Box>
//           {/* <GlobalBreadcrumb /> */}
//           <Typography variant="h5" fontWeight={600} color="text.primary">
//             View Monthly Attendance
//           </Typography>
//         </Box>
//       </Box>

//       {/* Filter Form */}
//       <Box mb={4}>
//         <Grid container spacing={4}>
//           <Grid size={{ xs: 12, sm: 12, md: 4 }}>
//             <InputLabel
//               sx={{
//                 mb: 1,
//                 color: "var(--color-text-secondary)",
//                 fontWeight: 500,
//               }}
//             >
//               Month & Year
//             </InputLabel>
//             <DatePicker
//               value={selectedMonth}
//               disableFuture
//               onChange={(newValue) => {
//                 if (newValue) {
//                   setSelectedMonth(newValue.startOf("month"));
//                   setSelectedDay("");
//                 } else {
//                   setSelectedMonth(null);
//                   setSelectedDay("");
//                 }
//               }}
//               views={["year", "month"]}
//               format="MM/YYYY"
//               minDate={minMonthDate}
//               maxDate={maxMonthDate}
//               shouldDisableYear={(date) =>
//                 date.isBefore(minMonthDate, "year") ||
//                 date.isAfter(maxMonthDate, "year")
//               }
//               shouldDisableMonth={(date) =>
//                 date.isBefore(minMonthDate, "month") ||
//                 date.isAfter(maxMonthDate, "month")
//               }
//               slotProps={{
//                 yearButton: {
//                   sx: { "&.Mui-disabled": { color: "#bcbcbc !important" } },
//                 },
//                 monthButton: {
//                   sx: { "&.Mui-disabled": { color: "#bcbcbc !important" } },
//                 },
//                 textField: {
//                   fullWidth: true,
//                   placeholder: "Select Month & Year",
//                   sx: commonInputStyle,
//                 },
//               }}
//               slots={{
//                 openPickerIcon: () => (
//                   <CalendarTodayIcon
//                     sx={{ color: "var(--color-indigo-400-alt4)" }}
//                   />
//                 ),
//               }}
//             />
//           </Grid>

//           <Grid size={{ xs: 12, sm: 12, md: 4 }}>
//             <InputLabel
//               sx={{
//                 mb: 1,
//                 color: "var(--color-text-secondary)",
//                 fontWeight: 500,
//               }}
//             >
//               Department
//             </InputLabel>
//             <Select
//               fullWidth
//               value={selectedDepartment}
//               onChange={(e) => setSelectedDepartment(e.target.value)}
//               displayEmpty
//               sx={commonInputStyle}
//             >
//               <MenuItem value="" disabled>
//                 Select Department
//               </MenuItem>
//               {departments.length > 0 && (
//                 <MenuItem value="__ALL__">All Department</MenuItem>
//               )}
//               {departments.map((dept) => (
//                 <MenuItem key={dept.departmentId} value={dept.departmentId}>
//                   {dept.department} ({dept.code || "-"})
//                 </MenuItem>
//               ))}
//             </Select>
//           </Grid>

//           <Grid size={{ xs: 12, sm: 12, md: 4 }}>
//             <InputLabel
//               sx={{
//                 mb: 1,
//                 color: "var(--color-text-secondary)",
//                 fontWeight: 500,
//               }}
//             >
//               Date (Optional)
//             </InputLabel>
//             <Select
//               fullWidth
//               value={selectedDay}
//               onChange={(e) => setSelectedDay(e.target.value)}
//               disabled={!selectedMonth}
//               displayEmpty
//               sx={commonInputStyle}
//             >
//               <MenuItem value="">
//                 {selectedMonth ? "Select Date (optional)" : "Select month first"}
//               </MenuItem>
//               {selectedMonth &&
//                 Array.from(
//                   {
//                     length: selectedMonth.isSame(today, "month")
//                       ? today.date()
//                       : selectedMonth.daysInMonth(),
//                   },
//                   (_, i) => {
//                   const day = String(i + 1);
//                   return (
//                     <MenuItem key={day} value={day}>
//                       {day}
//                     </MenuItem>
//                   );
//                   },
//                 )}
//             </Select>
//           </Grid>
//         </Grid>

//         <Box sx={{ mt: 6, textAlign: "center" }}>
//           <PrimaryButton
//             onClick={handleSearch}
//             disabled={!canSearch || loading}
//           >
//             {loading ? "Searching..." : "Search"}
//           </PrimaryButton>
//           <ExportPdfButton
//             onClick={handleCancel}
//             disabled={!canCancel || loading}
//             sx={{ ml: 1 }}
//           >
//             Cancel
//           </ExportPdfButton>
//         </Box>
//       </Box>

//       {/* Table */}
//       <Box overflow="scroll" my={4}>
//         {tableData.length === 0 && !searchKeyValue?.trim() ? (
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
//               alt="No attendance data"
//               style={{ maxWidth: "320px", height: "auto" }}
//             />
//             <Typography variant="body1" color="text.secondary">
//               {selectedMonth && selectedDepartment
//                 ? "Try changing the Month and Department"
//                 : "Please select a Month and Department to view records"}
//             </Typography>
//           </Box>
//         ) : (
//           <GlobalTable
//             columns={columns}
//             data={tableData}
//             pagination={true}
//             totalCount={totalCount}
//             page={page}
//             rowsPerPage={rowsPerPage}
//             onPageChange={setPage}
//             onRowsPerPageChange={setRowsPerPage}
//             onSort={handleSort}
//             orderBy={orderBy}
//             order={order}
//             onSearch={(value) => {
//               setSearchKeyValue(value);
//               setPage(0);
//             }}
//             searchValue={searchKeyValue}
//             searchDebounceMs={700}
//             disableLocalSort={true}
//           />
//         )}
//       </Box>
//     </LocalizationProvider>
//   );
// }


// pages/attendance/ViewEmployeeAttendance.jsx
// pages/attendance/ViewEmployeeAttendance.jsx
import {
  Box,
  Typography,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import dayjs from "dayjs";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import GlobalTable from "../../components/common/GlobalTable";
import attendanceService from "../../api/services/attendance.service";
import { departmentService } from "../../api";
// import { toastAPI } from "../../services/toastBridge";
import presentTick from "/assets/icons/presentTick.svg";
import absentTick from "/assets/icons/absentTick.svg";
import { toastAPI } from "../../services/toastBridge";
import { filterActiveDepartments } from "../../utils/statusFilters";
import useSearchFormControls from "../../hooks/useSearchFormControls";
import { useProfile } from "../../context/useProfile";
import { getErrorMessage, safeArray } from "../../utils/apiGuards";

const commonInputStyle = {
  height: 56,
  borderRadius: "1",
  backgroundColor: "var(--color-surface)",
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "var(--color-blue-50-alt3)" },
    "&:hover fieldset": { borderColor: "var(--color-blue-50-alt3)" },
    "&.Mui-focused fieldset": { borderColor: "var(--color-primary)" },
  },
  "& .MuiInputBase-input": {
    padding: "16px 14px",
    fontSize: "1rem",
    color: "var(--color-black)",
  },
  "& .MuiSelect-select": {
    padding: "16px 14px !important",
  },
  "& .Mui-disabled": {
    color: "#bcbcbc !important",
    WebkitTextFillColor: "#bcbcbc !important",
  },
};

export default function ViewEmployeeAttendance() {
  const { profile } = useProfile();
  // Filter States
  const [selectedDate, setSelectedDate] = useState(null); // dayjs object — full date
  const [viewEntireMonth, setViewEntireMonth] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    month: null,
    departmentId: "",
    day: "",
  });
  const searchActionRef = useRef(false);
  const [departments, setDepartments] = useState([]);

  // Table States
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [dateHeader, setDateHeader] = useState([]);
  const today = useMemo(() => dayjs().startOf("day"), []);
  const companyStartDateCandidates = [
    profile?.companyCreatedAt,
    profile?.createdAt,
    profile?.company?.createdAt,
    profile?.companyDetails?.createdAt,
    profile?.startDate,
  ];
  const derivedCompanyStartDate =
    companyStartDateCandidates
      .map((value) => (value ? dayjs(value) : null))
      .find((value) => value?.isValid?.()) || today;
  const minMonthDate = derivedCompanyStartDate.startOf("year");
  const maxMonthDate = today.startOf("month");

  const { canSearch, canCancel, markSearchSuccess, resetSearchLock } =
    useSearchFormControls({
      requiredValues: [selectedDate, selectedDepartment],
      watchValues: [selectedDate, selectedDepartment, viewEntireMonth],
    });
  const markSearchSuccessRef = useRef(markSearchSuccess);

  useEffect(() => {
    markSearchSuccessRef.current = markSearchSuccess;
  }, [markSearchSuccess]);

  // Load departments on mount
  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const res = await departmentService.getAllDepartments();
      if (res?.success) {
        setDepartments(filterActiveDepartments(safeArray(res.data)));
      } else {
        setDepartments([]);
      }
    } catch (err) {
      setDepartments([]);
      toastAPI.error(getErrorMessage(err, "Failed to load departments"));
    }
  };

  // NO initial API call — table empty until search

  const fetchAttendanceData = useCallback(async () => {
    if (!appliedFilters.month || !appliedFilters.departmentId) return;

    setLoading(true);
    try {
      const departmentParam =
        appliedFilters.departmentId === "__ALL__"
          ? ""
          : appliedFilters.departmentId;

      const params = {
        month: appliedFilters.month.format("MM"), // "01"
        year: appliedFilters.month.format("YYYY"), // "2026"
        department: departmentParam,
        day: appliedFilters.day ? String(appliedFilters.day) : undefined,
        sortBy: orderBy,
        sortOrder: order,
        search: searchKeyValue?.trim() || undefined,
      };

      // console.log("Calling monthly attendance API with:", params);

      const response = await attendanceService.getMonthlyAttendance(params);

      if (response?.success && Array.isArray(response.data)) {
        const apiHeader = Array.isArray(response.dateHeader)
          ? response.dateHeader
          : [];
        const header =
          apiHeader.length > 0
            ? apiHeader
            : appliedFilters.day
              ? [
                appliedFilters.month
                  .startOf("month")
                  .add(Number(appliedFilters.day) - 1, "day")
                  .format("YYYY-MM-DD"),
              ]
              : Array.from(
                { length: appliedFilters.month.daysInMonth() },
                (_, i) =>
                  appliedFilters.month
                    .startOf("month")
                    .add(i, "day")
                    .format("YYYY-MM-DD"),
              );
        setDateHeader(header);

        // Transform nested attendance data
        const employeeMap = {};

        response.data.forEach((employee) => {
          const empId = employee.userId || employee.employeeId || "unknown";
          if (!employeeMap[empId]) {
            employeeMap[empId] = {
              id: empId,
              name: employee.name || "Unknown",
              employeeId: employee.employeeId || "-",
              days: {},
            };
          }

          // Loop through each day's record in attendance array
          (employee.attendance || []).forEach((record) => {
            const recordKey = record?.date
              ? dayjs(record.date).format("YYYY-MM-DD")
              : null;
            if (!recordKey) return;
            employeeMap[empId].days[recordKey] = {
              status: record.status,
              checkIn: record.checkIn ?? null,
              checkOut: record.checkOut ?? null,
            };
          });
        });

        // Fill missing header dates as Absent ("A")
        Object.values(employeeMap).forEach((emp) => {
          header.forEach((d) => {
            if (!emp.days[d]) {
              emp.days[d] = dayjs(d).isAfter(today, "day")
                ? { status: "upcoming", checkIn: null, checkOut: null }
                : { status: "absent", checkIn: null, checkOut: null };
            }
          });
        });

        const finalData = Object.values(employeeMap);

        setTableData(finalData);
        setTotalCount(finalData.length);
        if (searchActionRef.current) {
          markSearchSuccessRef.current?.();
          searchActionRef.current = false;
        }
      } else {
        setTableData([]);
        setTotalCount(0);
        setDateHeader([]);
        if (searchActionRef.current) {
          searchActionRef.current = false;
        }
        // toastAPI.info("No attendance data for this month");
      }
    } catch (error) {
      console.error("Monthly attendance error:", error);
      // toastAPI.error("Failed to load monthly attendance");
      setTableData([]);
      setTotalCount(0);
      setDateHeader([]);
      if (searchActionRef.current) {
        searchActionRef.current = false;
      }
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, orderBy, order, searchKeyValue, today]);

  const handleSearch = () => {
    if (!canSearch) return;
    searchActionRef.current = true;
    setAppliedFilters({
      month: selectedDate ? selectedDate.startOf("month") : null,
      departmentId: selectedDepartment,
      day: viewEntireMonth ? "" : selectedDate ? String(selectedDate.date()) : "",
    });
  };

  const handleCancel = () => {
    setSelectedDate(null);
    setViewEntireMonth(false);
    setSelectedDepartment("");
    setAppliedFilters({ month: null, departmentId: "", day: "" });
    searchActionRef.current = false;
    resetSearchLock();
    setTableData([]);
    setTotalCount(0);
    setDateHeader([]);
  };

  const handleSort = (column, newOrder) => {
    setOrderBy(column);
    setOrder(newOrder);
  };

  // API should only hit on Search click (not on selection change)
  useEffect(() => {
    fetchAttendanceData();
  }, [fetchAttendanceData]);

  // Dynamic columns: serial + name + dates (from API)
  const columns = [
    {
      id: "serial",
      label: "#",
      renderCell: (row, index) => index + 1 + ".",
    },
    {
      id: "name",
      label: "Name",
      render: (row) => row.name,
    },
    ...(dateHeader || []).map((dateStr) => {
      const label =
        dateHeader.length === 1
          ? dayjs(dateStr).format("DD/MM/YYYY")
          : dayjs(dateStr).format("DD/MM");
      return {
        id: `date_${dateStr}`,
        label,
        minWidth: 40,
        align: "center",
        renderCell: (row) => {
          const record = row.days?.[dateStr];
          const status = record?.status;
          const isUpcoming = status === "upcoming";
          const isPresent = status === "present";
          const checkIn = record?.checkIn || "—";
          const checkOut = record?.checkOut || "—";
          return (
            <Box
              sx={{
                minWidth: 60,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 0.25,
              }}
            >
              {isPresent ? (
                <>
                  <img
                    src={presentTick}
                    alt="P"
                    style={{ width: 18, height: 18 }}
                  />
                  <Typography variant="caption" sx={{ fontSize: "0.65rem" }}>
                    Check In - {checkIn}
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: "0.65rem" }}>
                    Check Out - {checkOut}
                  </Typography>
                </>
              ) : isUpcoming ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 0.25,
                    py: 1.2,
                  }}
                >
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      bgcolor: "#bcbcbc",
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{ fontSize: "0.65rem", color: "#bcbcbc" }}
                  >
                    --
                  </Typography>
                </Box>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 0.25,
                    py: 1.2,
                  }}
                >
                  <img
                    src={absentTick}
                    alt="A"
                    style={{ width: 18, height: 18 }}
                  />
                  <Typography variant="caption" sx={{ fontSize: "0.65rem" }}>
                    --
                  </Typography>
                </Box>
              )}
            </Box>
          );
        },
      };
    }),
  ];

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h5" fontWeight={600} color="text.primary">
            View Monthly Attendance
          </Typography>
        </Box>
      </Box>

      {/* Filter Form */}
      <Box mb={4}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <InputLabel
              sx={{
                mb: 1,
                color: "var(--color-text-secondary)",
                fontWeight: 500,
              }}
            >
              Select Date
            </InputLabel>
            <DatePicker
              value={selectedDate}
              disableFuture
              onChange={(newValue) => {
                setSelectedDate(newValue || null);
              }}
              format="DD/MM/YYYY"
              minDate={minMonthDate}
              maxDate={today}
              slotProps={{
                textField: {
                  fullWidth: true,
                  placeholder: "Pick a date",
                  sx: commonInputStyle,
                },
              }}
              slots={{
                openPickerIcon: () => (
                  <CalendarTodayIcon
                    sx={{ color: "var(--color-indigo-400-alt4)" }}
                  />
                ),
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <InputLabel
              sx={{
                mb: 1,
                color: "var(--color-text-secondary)",
                fontWeight: 500,
              }}
            >
              Department
            </InputLabel>
            <Select
              fullWidth
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              displayEmpty
              sx={commonInputStyle}
            >
              <MenuItem value="" disabled>
                Select Department
              </MenuItem>
              {departments.length > 0 && (
                <MenuItem value="__ALL__">All Department</MenuItem>
              )}
              {departments.map((dept) => (
                <MenuItem key={dept.departmentId} value={dept.departmentId}>
                  {dept.department} ({dept.code || "-"})
                </MenuItem>
              ))}
            </Select>
          </Grid>
        </Grid>

        <FormControlLabel
          control={
            <Checkbox
              checked={viewEntireMonth}
              onChange={(e) => setViewEntireMonth(e.target.checked)}
              disabled={!selectedDate}
              size="small"
              sx={{
                color: "var(--color-indigo-400-alt4)",
                "&.Mui-checked": { color: "var(--color-primary)" },
              }}
            />
          }
          label={
            <Typography variant="body2" sx={{ color: "var(--color-text-secondary)", fontSize: "0.82rem" }}>
              {selectedDate
                ? `View entire ${selectedDate.format("MMMM YYYY")}`
                : "View entire month"}
            </Typography>
          }
          sx={{ mt: 1.5, ml: 0 }}
        />

        <Box sx={{ mt: 3, textAlign: "center" }}>
          <PrimaryButton
            onClick={handleSearch}
            disabled={!canSearch || loading}
          >
            {loading ? "Searching..." : "Search"}
          </PrimaryButton>
          <ExportPdfButton
            onClick={handleCancel}
            disabled={!canCancel || loading}
            sx={{ ml: 1 }}
          >
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>

      {/* Table */}
      <Box overflow="scroll" my={4}>
        {tableData.length === 0 && !searchKeyValue?.trim() ? (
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
            <Typography variant="body1" color="text.secondary">
              {selectedDate && selectedDepartment
                ? "Try changing the Date and Department"
                : "Please select a Date and Department to view records"}
            </Typography>
          </Box>
        ) : (
          <GlobalTable
            columns={columns}
            data={tableData}
            pagination={true}
            totalCount={totalCount}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
            onSort={handleSort}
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
      </Box>
    </LocalizationProvider>
  );
}

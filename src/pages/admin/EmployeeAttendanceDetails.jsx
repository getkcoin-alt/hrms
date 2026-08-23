

// pages/attendance/EmployeeAttendanceDetails.jsx
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Button,
  Select,
  MenuItem,
  InputLabel,
  Grid,
  CircularProgress,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import SearchIcon from "@mui/icons-material/Search";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import SaveIcon from "@mui/icons-material/Save";
import dayjs from "dayjs";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import { useState, useEffect, useCallback, useRef } from "react";
import GlobalTable from "../../components/common/GlobalTable";
import PresentAbsentCheckbox from "../../components/ui/base/PresentAbsentCheckbox";
import attendanceService from "../../api/services/attendance.service";
import { departmentService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { filterActiveDepartments } from "../../utils/statusFilters";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import useSearchFormControls from "../../hooks/useSearchFormControls";
import { getErrorMessage, safeArray } from "../../utils/apiGuards";
import SaveAttendanceDialog from "../../components/ui/components/dialog/SaveAttendanceDialog";
import useInfinitePagination from "../../hooks/useInfinitePagination";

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

export default function EmployeeAttendanceDetails() {
  // Filter States
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    date: null,
    departmentId: "",
  });
  const searchActionRef = useRef(false);

  // Departments
  const [departments, setDepartments] = useState([]);

  // Table States

  const [orderBy, setOrderBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [originalData, setOriginalData] = useState([]); // backup for reset on errors
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errorCount, setErrorCount] = useState(0);

  const [openSaveConfirm, setOpenSaveConfirm] = useState(false);

  const { canSearch, canCancel, markSearchSuccess, resetSearchLock } =
    useSearchFormControls({
      requiredValues: [selectedDate, selectedDepartment],
      watchValues: [selectedDate, selectedDepartment],
    });

  // Load departments only once
  useEffect(() => {
    loadDepartments();
  }, []);

  const {
    items: tableData,
    setItems: setTableData,
    loadingInitial,
    loadingMore,
    hasMore,
    loadMore,
    reset,
  } = useInfinitePagination({
    enabled: !!appliedFilters.date && !!appliedFilters.departmentId,
    pageSize: 10,

    resetDeps: [
      appliedFilters,
      searchKeyValue,
      orderBy,
      order,
    ],

    fetchPage: async ({ page, pageSize, signal }) => {
      const deptParam =
        appliedFilters.departmentId === "__ALL__"
          ? ""
          : appliedFilters.departmentId;

      const response = await attendanceService.getAttendancePaginated(
        {
          page,
          limit: pageSize,
          date: appliedFilters.date.format("YYYY-MM-DD"),
          departmentId: deptParam,
          sortBy: orderBy,
          sortOrder: order,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      if (!response?.success) {
        return {
          items: [],
          hasMore: false,
        };
      }

      const mappedData = (response.data || []).map((item) => {
        const isPresent =
          item.status === "present" ||
          item.attendanceStatus === "Marked";

        return {
          id: item.userId || item.employeeId || item._id || "-",
          employeeId: item.employeeId || item._id || "-",
          userId: item.userId || "-",
          name: item.name || item.employeeName || "Unknown",
          email: item.email || "-",
          status: isPresent ? "P" : "A",
          workingFrom: item.workingFrom || "Office",
          place: item.place || "-",
          checkIn: isPresent
            ? formatTime(item.checkIn)
            : "00:00",
          checkOut: isPresent
            ? formatTime(item.checkOut)
            : "00:00",
          late: item.late || "00:00",
          attendanceStatus:
            item.attendanceStatus || item.status
              ? "Marked"
              : "Not Marked",
          hasChanges: false,
        };
      });

      return {
        items: mappedData,
        total: response.total,
        hasMore: response.page < response.totalPages,
      };
    },
  });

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

  // Fetch attendance (only when Search clicked and both filters are set)
  // const fetchAttendanceData = useCallback(async () => {
  //   setLoading(true);
  //   try {
  //     const { date, departmentId } = appliedFilters;
  //     let params = {};

  //     // Sirf tab fetch karo jab date aur department dono selected hon
  //     if (date && departmentId) {
  //       const deptParam = departmentId === "__ALL__" ? "" : departmentId;
  //       params = {
  //         page: page + 1,
  //         limit: rowsPerPage,
  //         date: date.format("YYYY-MM-DD"),
  //         departmentId: deptParam,
  //         sortBy: orderBy,
  //         sortOrder: order,
  //         search: searchKeyValue?.trim() || undefined,
  //       };
  //     } else {
  //       // No params → empty data
  //       setTableData([]);
  //       setOriginalData([]);
  //       setTotalCount(0);
  //       setLoading(false);
  //       return false;
  //     }

  //     const response = await attendanceService.getAttendance(params);

  //     if (response?.success && Array.isArray(response.data)) {
  //       const mappedData = response.data.map((item) => {
  //         const isPresent =
  //           item.status === "present" || item.attendanceStatus === "Marked";

  //         // const checkInValue = isPresent
  //         //   ? item.checkIn || "00:00:00"
  //         //   : "00:00:00";
  //         // const checkOutValue = isPresent
  //         //   ? item.checkOut || "00:00:00"
  //         //   : "00:00:00";
  //         const checkInValue = isPresent
  //           ? formatTime(item.checkIn)
  //           : "00:00";

  //         const checkOutValue = isPresent
  //           ? formatTime(item.checkOut)
  //           : "00:00";

  //         return {
  //           id: item.employeeId || item._id || "-",
  //           userId: item.userId || "-",
  //           name: item.name || item.employeeName || "Unknown",
  //           email: item.email || "-",
  //           status: isPresent ? "P" : "A",
  //           workingFrom: item.workingFrom || "Office",
  //           place: item.place || "-",
  //           checkIn: checkInValue,
  //           checkOut: checkOutValue,
  //           late: item.late || "--:--:--",
  //           attendanceStatus:
  //             item.attendanceStatus || item.status ? "Marked" : "Not Marked",
  //           originalCheckIn: checkInValue,
  //           originalCheckOut: checkOutValue,
  //           hasChanges: false,
  //         };
  //       });

  //       setTableData(mappedData);
  //       setOriginalData(mappedData);
  //       setTotalCount(response.count || response.data.length || 0);
  //       setErrorCount(0);
  //       if (searchActionRef.current) {
  //         markSearchSuccess();
  //         searchActionRef.current = false;
  //       }
  //       return true;
  //     } else {
  //       toastAPI.error(response.message)
  //       setTableData([]);
  //       setOriginalData([]);
  //       setTotalCount(0);
  //       if (searchActionRef.current) {
  //         searchActionRef.current = false;
  //       }
  //       return false;
  //     }
  //   } catch (error) {
  //     console.error("Fetch error:", error);
  //     setTableData([]);
  //     setOriginalData([]);
  //     setTotalCount(0);
  //     if (searchActionRef.current) {
  //       searchActionRef.current = false;
  //     }
  //     return false;
  //   } finally {
  //     setLoading(false);
  //   }
  // }, [
  //   appliedFilters,
  //   orderBy,
  //   order,
  //   searchKeyValue,
  //   markSearchSuccess,
  //   page,
  //   rowsPerPage,
  // ]);

  // Search button click → fetch data
  const handleSearch = () => {
    if (!canSearch) return;

    searchActionRef.current = true;
    // setAppliedFilters({
    //   date: selectedDate,
    //   departmentId: selectedDepartment,
    // });
    setAppliedFilters({
      date: selectedDate,
      departmentId: selectedDepartment,
    });

    reset();
  };



  // Cancel button click → reset everything
  const handleCancel = () => {
    setSelectedDate(null);
    setSelectedDepartment("");
    setAppliedFilters({ date: null, departmentId: "" });
    searchActionRef.current = false;
    resetSearchLock();
    setTableData([]); // table empty
    setOriginalData([]);
    setTotalCount(0);
    // Optional: toastAPI.info("Filters reset");
  };

  // Toggle status → only local change + enable/disable inputs
  const handleStatusToggle = (row, newStatus) => {
    setTableData((prev) =>
      prev.map((item) => {
        if (item.id === row.id) {
          const isNowPresent = newStatus === "P";
          return {
            ...item,
            status: newStatus,
            checkIn: isNowPresent ? item.checkIn || "00:00:00" : "00:00:00",
            checkOut: isNowPresent ? item.checkOut || "00:00:00" : "00:00:00",
            hasChanges: true,
          };
        }
        return item;
      }),
    );
  };

  // On time change → mark as changed
  const handleTimeChange = (rowId, field, value) => {
    setTableData((prev) =>
      prev.map((item) =>
        item.id === rowId
          ? { ...item, [field]: value, hasChanges: true }
          : item,
      ),
    );
  };

  // Save → hit API only for rows with changes
  const confirmSaveAttendance = async () => {
    setSaving(true);
    let failedAttempts = errorCount;

    try {
      const changedRows = tableData.filter((row) => row.hasChanges);

      if (changedRows.length === 0) {
        // toastAPI.info("No changes to save");
        setSaving(false);
        return;
      }

      const promises = changedRows.map(async (row) => {
        const payload = {
          checkIn:
            row.status === "P"
              ? row.checkIn !== "00:00:00"
                ? row.checkIn
                : "09:00"
              : undefined,
          checkOut:
            row.status === "P"
              ? row.checkOut !== "00:00:00"
                ? row.checkOut
                : "18:00"
              : undefined,
          status: row.status === "P" ? "present" : "absent",
        };

        return attendanceService.markAttendance(
          row.userId,
          selectedDate
            ? selectedDate.format("YYYY-MM-DD")
            : dayjs().format("YYYY-MM-DD"),
          payload,
        );
      });

      const results = await Promise.allSettled(promises);

      const failed = results.filter(
        (r) => r.status === "rejected" || !r.value?.success,
      );
      if (failed.length > 0) {
        failedAttempts += failed.length;
        setErrorCount(failedAttempts);
        toastAPI.error(`${failed.length} update(s) failed`);

        if (failedAttempts >= 3) {
          setTableData(originalData);
          setOriginalData(originalData);
          toastAPI.warning("Multiple failures - values reset to original");
          setErrorCount(0);
        }
      } else {
        toastAPI.success("Attendance saved successfully!");
        reset();// Refresh
        setErrorCount(0);
      }
    } catch (error) {
      console.error("Save error:", error);
      failedAttempts += 1;
      setErrorCount(failedAttempts);

      if (failedAttempts >= 3) {
        setTableData(originalData);
        setOriginalData(originalData);
        toastAPI.warning("Multiple failures - values reset to original");
        setErrorCount(0);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    const changedRows = tableData.filter((row) => row.hasChanges);

    if (changedRows.length === 0) {
      toastAPI.success("No changes to save");
      return;
    }

    setOpenSaveConfirm(true);
  };

  const columns = [
    { id: "employeeId", label: "ID" },
    { id: "name", label: "Name" },
    {
      id: "status",
      label: "Status",
      renderCell: (row) => (
        <PresentAbsentCheckbox
          value={row.status}
          onChange={(newStatus) => handleStatusToggle(row, newStatus)}
          disabled={saving || loadingInitial}
        />
      ),
    },
    {
      id: "attendance",
      label: "Attendance",
      renderCell: (row) => (
        <Box sx={{ display: "flex", flexDirection: "column" }}>
          <Typography
            sx={{
              color:
                row.status === "P"
                  ? "var(--color-green-500-alt2)"
                  : "var(--color-red-600-alt4)",
              fontWeight: 600,
            }}
          >
            {row.status === "P" ? "Marked" : "Not Marked"}
          </Typography>
          <Typography sx={{ fontSize: 13 }}>
            Working From: {row.workingFrom || "Office"}
          </Typography>
          <Typography sx={{ fontSize: 13 }}>
            Place: {row.place.slice(0, 30) + "..." || "-"}
          </Typography>
        </Box>
      ),
    },
    {
      id: "checkin_checkout",
      label: "Check-in & Check-out",
      renderCell: (row) => {
        const isPresent = row.status === "P";
        const disabled = !isPresent || saving;

        return (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography color="var(--color-neutral-400-alt5)">
                Check-in
              </Typography>
              <input
                type="time"
                value={row.checkIn || "00:00:00"}
                disabled={disabled}
                onChange={(e) =>
                  handleTimeChange(row.id, "checkIn", e.target.value)
                }
                style={{
                  padding: "6px",
                  width: "100%",
                  border: "1px solid var(--color-border-strong)",
                  borderRadius: "4px",
                  color: disabled
                    ? "var(--color-neutral-400-alt5)"
                    : "var(--color-black)",
                  fontSize: "14px",
                  fontWeight: 500,
                  background: disabled
                    ? "var(--color-surface-muted)"
                    : "var(--color-surface)",
                }}
              />
            </Box>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography color="var(--color-neutral-400-alt5)">
                Check-out
              </Typography>
              <input
                type="time"
                value={row.checkOut || "00:00:00"}
                disabled={disabled}
                onChange={(e) =>
                  handleTimeChange(row.id, "checkOut", e.target.value)
                }
                style={{
                  padding: "6px",
                  width: "100%",
                  border: "1px solid var(--color-border-strong)",
                  borderRadius: "4px",
                  color: disabled
                    ? "var(--color-neutral-400-alt5)"
                    : "var(--color-black)",
                  fontSize: "14px",
                  fontWeight: 500,
                  background: disabled
                    ? "var(--color-surface-muted)"
                    : "var(--color-surface)",
                }}
              />
            </Box>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography color="var(--color-neutral-400-alt5)">
                Late
              </Typography>
              <Typography
                sx={{
                  fontWeight: 500,
                  color:
                    row.late && row.late !== "--:--:--"
                      ? "var(--color-orange-300-alt4)"
                      : "var(--color-green-500-alt2)",
                  minWidth: "70px",
                }}
              >
                {row.late || "00:00:00"}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      id: "action",
      label: "Action",
      align: "center",
      renderCell: () => (
        <PrimaryButton
          startIcon={
            saving ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <SaveIcon />
            )
          }
          disabled={saving || loadingInitial}
          // onClick={handleSave}
          onClick={handleSaveClick}
          sx={{ minWidth: 100 }}
        >
          {saving ? "Saving..." : "Save"}
        </PrimaryButton>
      ),
    },
  ];

  const formatTime = (time) => {
    if (!time) return "00:00";
    return time.slice(0, 5);
  };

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
            Mark Attendances
          </Typography>
        </Box>
      </Box>

      {/* Filter Form */}
      <Box mb={4}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel
              sx={{
                mb: 1,
                color: "var(--color-text-secondary)",
                fontWeight: 500,
              }}
            >
              Date
            </InputLabel>
            <DatePicker
              value={selectedDate}
              disableFuture
              onChange={(newValue) => setSelectedDate(newValue)}
              format="DD/MM/YYYY"
              slots={{
                openPickerIcon: () => (
                  <CalendarTodayIcon
                    sx={{ color: "var(--color-indigo-400-alt4)" }}
                  />
                ),
              }}
              slotProps={{
                day: {
                  sx: { "&.Mui-disabled": { color: "#bcbcbc !important" } },
                },
                textField: {
                  fullWidth: true,
                  placeholder: "Select Date",
                  sx: commonInputStyle,
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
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

        <Box sx={{ mt: 6, textAlign: "center" }}>
          <PrimaryButton
            onClick={handleSearch}
            disabled={!canSearch || loadingInitial}

            startIcon={
              loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <SearchIcon />
              )
            }
          >
            Search
          </PrimaryButton>

          <ExportPdfButton
            onClick={handleCancel}
            disabled={!canCancel || loadingInitial}
            sx={{ ml: 1 }}
          >
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>

      {/* Table Section */}
      <Box overflow="scroll" my={4}>
        {loadingInitial && tableData.length === 0 ? (
          <TableShimmer rows={6} columns={5} />
        ) : tableData.length === 0 && !searchKeyValue?.trim() ? (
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
              {canSearch
                ? "Click Search to load attendance records"
                : "Please select Date and Department to search records"}
            </Typography>
          </Box>
        ) : (
          <GlobalTable
            columns={columns}
            data={tableData}
            loading={loadingInitial}
            onSearch={(value) => {
              setSearchKeyValue(value);
            }}
            searchValue={searchKeyValue}
            searchDebounceMs={700}
            disableLocalSort={true}
            infiniteScroll={{
              enabled: true,
              hasMore,
              loading: loadingMore,
              onLoadMore: loadMore,
            }}
          />
        )}
      </Box>
      <SaveAttendanceDialog
        open={openSaveConfirm}
        onClose={() => setOpenSaveConfirm(false)}
        onConfirm={() => {
          setOpenSaveConfirm(false);
          confirmSaveAttendance();
        }}
        loading={saving}
      />
    </LocalizationProvider>
  );
}

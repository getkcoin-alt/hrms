import {
  Box,
  Typography,
  Grid,
  Divider,
  styled,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  IconButton,
  Alert,
} from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import { Delete as DeleteIcon, Add as AddIcon } from "@mui/icons-material";
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import payrollService from "../../api/services/payroll.service";
import employeeService from "../../api/services/employee.service";
import { toastAPI } from "../../services/toastBridge";
import { filterActiveEmployees } from "../../utils/statusFilters";
import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";

const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    fontSize: "0.8rem",
    height: "1.3em !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "var(--color-border-strong)",
      borderRadius: "0px",
      borderWidth: "1px",
    },
    "&:hover fieldset": {
      borderColor: "var(--color-black)",
      borderRadius: "0px",
    },
    "&.Mui-focused fieldset": {
      borderColor: "var(--color-black)",
      borderRadius: "0px",
      boxShadow: "none",
    },
  },
});

export default function GeneratePayslipPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  const [employee, setEmployee] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [searching, setSearching] = useState(false);

  const loadPayslipData = useCallback(async () => {
    try {
      const res = await payrollService.getPayslipById(id);
      if (res.success && res.data) {
        const data = res.data;

        setEmployee(data.userId?.toString() || "");
        setMonth(data.month?.toString() || "");
        setYear(data.year?.toString() || "");
      }
    } catch (err) {
      toastAPI.error(err.response?.data?.message || "Error loading payslip");
    }
  }, [id]);

  // Fetch employees list
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await employeeService.getAllEmployees();
        if (res?.success && Array.isArray(res?.employeeData)) {
          setEmployees(filterActiveEmployees(res.employeeData));
        } else if (res?.data) {
          setEmployees(filterActiveEmployees(res.data));
        }
      } catch (err) {
        toastAPI.error(
          err.response?.data?.message || "Error fetching employees",
        );
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchEmployees();

    if (isEditMode) {
      loadPayslipData();
    }
  }, [isEditMode, loadPayslipData]);

  const handleSubmit = async () => {
    if (!employee || !month || !year) {
      toastAPI.error("Employee, Month and Year are required");
      return;
    }

    setSearching(true);

    const payload = {
      userId: employee.toString(),
      month: Number(month),
      year: Number(year),
    };

    try {
      let res;
      if (isEditMode) {
        res = await payrollService.updatePayslip(id, payload);
      } else {
        res = await payrollService.generatePayroll(payload);
      }

      if (res.success) {
        navigate("/payroll-management/payroll");
      } else {
        toastAPI.error(res.message || "Failed to save payslip");
      }
    } catch (err) {
      toastAPI.error(err.response?.data?.message || "Submit error");
    } finally {
      setSearching(false);
    }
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
            {isEditMode ? "Edit Payslip" : "Generate Payslip"}
          </Typography>
        </Box>
      </Box>

      {/* Search Section - same as before */}
      <Box mb={4}>
        <Grid container spacing={3}>
          {/* Employee Select */}
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Employee{" "}
              <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Select
              fullWidth
              size="small"
              disabled={isEditMode || loadingEmployees}
              value={employee || ""}
              onChange={(e) => setEmployee(e.target.value)}
              displayEmpty // ← This was missing
              renderValue={(selected) => {
                if (!selected || selected === "") {
                  return (
                    <span
                      style={{
                        color: "var(--color-text-disabled)",
                        opacity: 0.7,
                      }}
                    >
                      -- Select Employee --
                    </span>
                  );
                }
                const selectedEmp = employees.find(
                  (emp) => emp.userId?.toString() === selected,
                );
                return selectedEmp
                  ? `${selectedEmp.name} (${selectedEmp.employeeId || selectedEmp.email})`
                  : selected;
              }}
            >
              <MenuItem value="" disabled>
                -- Select Employee --
              </MenuItem>

              {loadingEmployees ? (
                <MenuItem disabled>
                  <ShimmerBlock width={160} height={14} radius={8} />
                </MenuItem>
              ) : (
                employees.map((emp) => (
                  <MenuItem
                    key={emp.userId}
                    value={emp.userId?.toString() || ""}
                  >
                    {emp.name} ({emp.employeeId || emp.email})
                  </MenuItem>
                ))
              )}
            </Select>
          </Grid>

          {/* Month Select */}
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Month{" "}
              <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Select
              fullWidth
              size="small"
              disabled={isEditMode}
              value={month || ""}
              onChange={(e) => setMonth(e.target.value)}
              displayEmpty // ← Add this
              renderValue={(selected) => {
                if (!selected || selected === "") {
                  return (
                    <span
                      style={{
                        color: "var(--color-text-disabled)",
                        opacity: 0.7,
                      }}
                    >
                      -- Select Month --
                    </span>
                  );
                }
                return new Date(0, parseInt(selected) - 1).toLocaleString(
                  "default",
                  {
                    month: "long",
                  },
                );
              }}
            >
              <MenuItem value="" disabled>
                -- Select Month --
              </MenuItem>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <MenuItem key={m} value={m.toString()}>
                  {new Date(0, m - 1).toLocaleString("default", {
                    month: "long",
                  })}
                </MenuItem>
              ))}
            </Select>
          </Grid>

          {/* Year Select */}
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Year <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Select
              fullWidth
              size="small"
              disabled={isEditMode}
              value={year || ""}
              onChange={(e) => setYear(e.target.value)}
              displayEmpty // ← Add this
              renderValue={(selected) => {
                if (!selected || selected === "") {
                  return (
                    <span
                      style={{
                        color: "var(--color-text-disabled)",
                        opacity: 0.7,
                      }}
                    >
                      -- Select Year --
                    </span>
                  );
                }
                return selected;
              }}
            >
              <MenuItem value="" disabled>
                -- Select Year --
              </MenuItem>
              {[2024, 2025, 2026, 2027, 2028].map((y) => (
                <MenuItem key={y} value={y.toString()}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </Grid>
        </Grid>

        {!isEditMode && (
          <Box sx={{ textAlign: "center", mt: 3 }}>
            <PrimaryButton
              onClick={handleSubmit}
              disabled={searching || !employee || !month || !year}
              startIcon={searching ? null : null}
            >
              {searching ? "Generating..." : "Generate Payslip"}
            </PrimaryButton>
            <ExportPdfButton
              sx={{ ml: 2 }}
              onClick={() => navigate("/payroll-management/payroll")}
            >
              Cancel
            </ExportPdfButton>
          </Box>
        )}
      </Box>
    </Box>
  );
}

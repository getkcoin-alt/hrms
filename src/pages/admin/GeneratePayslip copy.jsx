import { Box, Typography, Grid, Divider, styled, TextField, MenuItem, Select, InputLabel, IconButton, Alert } from "@mui/material";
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
import CardShimmer from "../../components/common/shimmer/CardShimmer";
import ButtonShimmer from "../../components/common/shimmer/ButtonShimmer";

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
    "&:hover fieldset": { borderColor: "var(--color-black)", borderRadius: "0px" },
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

  const [basicPay, setBasicPay] = useState("");
  const [allowances, setAllowances] = useState([]);
  const [deductions, setDeductions] = useState([]);

  const [employee, setEmployee] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searching, setSearching] = useState(false);

  const [showPayslipSection, setShowPayslipSection] = useState(false);
  const [searchResultMessage, setSearchResultMessage] = useState("");
  const [hasData, setHasData] = useState(false);

  const loadPayslipData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await payrollService.getPayslipById(id);
      if (res.success && res.data) {
        const data = res.data;

        setEmployee(data.userId?.toString() || "");
        setMonth(data.month?.toString() || "");
        setYear(data.year?.toString() || "");
        setBasicPay(data.basicSalary?.toString() || data.basicPay?.toString() || "0"); // ← API se load

        const loadedAllowances = [
          ...(data.allowances || []).map((a) => ({
            id: a._id || Date.now(),
            name: a.name || "Unnamed Allowance",
            amount: a.amount?.toString() || "0",
          })),
        ];

        const loadedDeductions = [
          ...(data.deductions || []).map((d) => ({
            id: d._id || Date.now(),
            name: d.name || "Unnamed Deduction",
            amount: d.amount?.toString() || "0",
          })),
        ];

        setAllowances(loadedAllowances);
        setDeductions(loadedDeductions);
      }
    } catch (err) {
      toastAPI.error(err.response?.data?.message || "Error loading payslip");
    } finally {
      setLoading(false);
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
        toastAPI.error(err.response?.data?.message || "Error fetching employees");
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchEmployees();

    if (isEditMode) {
      loadPayslipData();
    }
  }, [isEditMode, loadPayslipData]);

  const handleSearch = async () => {
    if (!employee || !month || !year) {
      toastAPI.error("Please select Employee, Month and Year");
      return;
    }

    setSearching(true);
    try {
      const res = await payrollService.searchPayRoll({
        userId: employee,
        month: Number(month),
        year: Number(year),
      });

      if (res?.success) {
        const data = res.data;

        // Check if payroll not generated
        if (
          !res.generated ||
          (!data.basicSalary && data.allowances?.length === 0 && data.deductions?.length === 0)
        ) {
          setSearchResultMessage(res.message || "Payroll not generated for this month");
          setShowPayslipSection(true);
          setHasData(false);
          setBasicPay("");
          setAllowances([]);
          setDeductions([]);
          toastAPI.error(res.message || "Payroll not generated for this month");
        } else {
          // Show proper payslip
          setBasicPay(data.basicSalary?.toString() || data.basicPay?.toString() || "0"); // ← NEW

          const apiAllowances = (data.allowances || []).map((a) => ({
            id: a.allowanceId || Date.now(),
            name: a.name || "Allowance",
            amount: a.amount?.toString() || "0",
          }));

          const apiDeductions = (data.deductions || []).map((d) => ({
            id: d.deductionId || Date.now(),
            name: d.name || "Deduction",
            amount: d.amount?.toString() || "0",
          }));

          setAllowances(apiAllowances);
          setDeductions(apiDeductions);
          setShowPayslipSection(true);
          setHasData(true);
          setSearchResultMessage("");

          toastAPI.success(res.message || "Fetched successfully!");
        }
      } else {
        setSearchResultMessage(res.message || "No data found");
        setShowPayslipSection(true);
        setHasData(false);
        setBasicPay("");
        setAllowances([]);
        setDeductions([]);
        toastAPI.error(res.message || "No data found");
      }
    } catch (err) {
      toastAPI.error(err.response?.data?.message || "Failed to fetch payroll data");
      setSearchResultMessage("Failed to fetch payroll data");
      setShowPayslipSection(true);
      setHasData(false);
    } finally {
      setSearching(false);
    }
  };

  // Add / Remove rows functions
  const addAllowanceRow = () => {
    setAllowances([
      ...allowances,
      { id: Date.now(), name: "", amount: "", isFixed: false },
    ]);
  };

  const addDeductionRow = () => {
    setDeductions([
      ...deductions,
      { id: Date.now(), name: "", amount: "", isFixed: false },
    ]);
  };

  const removeAllowanceRow = (id) => {
    setAllowances(allowances.filter((item) => item.id !== id));
  };

  const removeDeductionRow = (id) => {
    setDeductions(deductions.filter((item) => item.id !== id));
  };

  const updateAllowance = (id, field, value) => {
    setAllowances(
      allowances.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  };

  const updateDeduction = (id, field, value) => {
    setDeductions(
      deductions.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  };

  const calculateTotals = () => {
    const basic = Number(basicPay) || 0;
    const totalAllow = allowances.reduce(
      (sum, item) => sum + (Number(item.amount) || 0),
      0,
    );
    const totalDed = deductions.reduce(
      (sum, item) => sum + (Number(item.amount) || 0),
      0,
    );
    const grossSalary = basic + totalAllow;
    const netSalary = grossSalary - totalDed;

    return {
      grossSalary,
      totalDeductions: totalDed,
      netSalary,
    };
  };

  const { grossSalary, totalDeductions, netSalary } = calculateTotals();

  const handleSubmit = async () => {
    if (!employee || !month || !year) {
      toastAPI.error("Employee, Month and Year are required");
      return;
    }

    setSubmitting(true);

    const payload = {
      userId: employee.toString(),
      month: Number(month),
      year: Number(year),
      basicSalary: Number(basicPay), // ← NEW (backend ke hisaab se naam change kar sakte ho)
      allowances: allowances.map((a) => ({
        name: a.name,
        amount: Number(a.amount),
      })),
      deductions: deductions.map((d) => ({
        name: d.name,
        amount: Number(d.amount),
      })),
      grossSalary,
      netSalary,
    };

    try {
      let res;
      if (isEditMode) {
        res = await payrollService.updatePayslip(id, payload);
      } else {
        res = await payrollService.generatePayroll(payload);
      }

      if (res.success) {
        navigate("/payroll-management");
      } else {
        toastAPI.error(res.message || "Failed to save payslip");
      }
    } catch (err) {
      toastAPI.error(err.response?.data?.message || "Submit error");
    } finally {
      setSubmitting(false);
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
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Employee *</InputLabel>
            <Select
              disabled={isEditMode || loadingEmployees}
              fullWidth
              size="small"
              value={employee}
              onChange={(e) => setEmployee(e.target.value)}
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

          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Month *</InputLabel>
            <Select
              disabled={isEditMode}
              fullWidth
              size="small"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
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

          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Year *</InputLabel>
            <Select
              disabled={isEditMode}
              fullWidth
              size="small"
              value={year}
              onChange={(e) => setYear(e.target.value)}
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
              onClick={handleSearch}
              disabled={searching || !employee || !month || !year}
              startIcon={searching ? <ButtonShimmer width={64} height={14} radius={6} /> : null}
            >
              {searching ? "Searching..." : "Search & Load"}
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

      {showPayslipSection && (
        <>
          {loading ? (
            <Box sx={{ py: 4 }}>
              <CardShimmer height={180} lines={3} />
            </Box>
          ) : (
            <>
              {/* NO DATA MESSAGE - same */}
              {!hasData && searchResultMessage && (
                <Box sx={{ textAlign: "center", py: 8 }}>
                  <Alert severity="warning" sx={{ maxWidth: 600, mx: "auto" }}>
                    <Typography variant="body1" fontWeight={500}>
                      {searchResultMessage}
                    </Typography>
                  </Alert>
                  <PrimaryButton
                    onClick={handleSearch}
                    disabled={searching}
                    sx={{ mt: 3 }}
                  >
                    Try Different Search
                  </PrimaryButton>
                </Box>
              )}

              {/* HAS DATA - UPDATED UI with all your requirements */}
              {hasData && (
                <>
                  <Box textAlign="center" mb={3}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      PAYSLIP FOR{" "}
                      {month
                        ? new Date(0, month - 1).toLocaleString("default", {
                            month: "long",
                          })
                        : "—"}{" "}
                      {year || "—"}
                    </Typography>
                  </Box>

                  <Divider />

                  <Box mt={3}>
                    <Grid container spacing={3}>
                      {/* ==================== EARNINGS SECTION ==================== */}
                      <Grid size={{ xs: 12, md: 6 }}>
                        <Typography
                          variant="h6"
                          fontWeight={600}
                          mb={1}
                          color="var(--color-green-600-alt2)"
                        >
                          Earnings
                        </Typography>
                        <Box sx={{ border: "1px solid var(--color-border)", borderRadius: 1, overflow: "hidden" }}>
                          {/* 1. Basic Pay (top fixed row) */}
                          <Grid
                            container
                            alignItems="center"
                            sx={{
                              py: 1.5,
                              px: 2,
                              bgcolor: "var(--color-blue-50-alt10)",
                            }}
                          >
                            <Grid size={{ xs: 7, sm: 8 }}>
                              <Typography fontWeight={600}>Basic Pay</Typography>
                            </Grid>
                            <Grid size={{ xs: 4, sm: 3 }} sx={{ textAlign: "right", pr: 1 }}>
                              <CustomTextField
                                fullWidth
                                size="small"
                                type="number"
                                value={basicPay}
                                onChange={(e) => setBasicPay(e.target.value)}
                              />
                            </Grid>
                            <Grid size={1} />
                          </Grid>

                          {/* 2. Mapped Allowances (name + amount editable) */}
                          {allowances.map((item, index) => (
                            <Grid
                              container
                              key={item.id}
                              alignItems="center"
                              sx={{
                                py: 1.2,
                                px: 2,
                                bgcolor: index % 2 === 0 ? "var(--color-indigo-50-alt4)" : "var(--color-surface)",
                                borderTop: "1px solid var(--color-surface-soft)",
                              }}
                            >
                              <Grid size={{ xs: 7, sm: 8 }}>
                                <CustomTextField
                                  fullWidth
                                  size="small"
                                  placeholder="Allowance Name"
                                  value={item.name}
                                  onChange={(e) =>
                                    updateAllowance(item.id, "name", e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid
                                size={{ xs: 4, sm: 3 }}
                                sx={{ textAlign: "right", pr: 1 }}
                              >
                                <CustomTextField
                                  fullWidth
                                  size="small"
                                  type="number"
                                  value={item.amount}
                                  onChange={(e) =>
                                    updateAllowance(item.id, "amount", e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid size={1} sx={{ textAlign: "right" }}>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => removeAllowanceRow(item.id)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Grid>
                            </Grid>
                          ))}

                          {/* 3. Gross Salary (last row - calculated) */}
                          <Grid
                            container
                            alignItems="center"
                            sx={{
                              py: 1.8,
                              px: 2,
                              bgcolor: "var(--color-green-50-alt2)",
                              borderTop: "2px solid var(--color-green-600-alt2)",
                            }}
                          >
                            <Grid size={{ xs: 7, sm: 8 }}>
                              <Typography fontWeight={700} color="var(--color-green-600-alt2)">
                                Gross Salary
                              </Typography>
                            </Grid>
                            <Grid size={{ xs: 4, sm: 3 }} sx={{ textAlign: "right", pr: 1 }}>
                              <Typography fontWeight={700} color="var(--color-green-600-alt2)">
                                ₹{grossSalary.toFixed(2)}
                              </Typography>
                            </Grid>
                            <Grid size={1} />
                          </Grid>

                          {/* Add Allowance button - TOTAL ke niche (inside box) */}
                          <Box sx={{ p: 1.5, textAlign: "right", borderTop: "1px solid var(--color-border)" }}>
                            <PrimaryButton
                              variant="outlined"
                              size="small"
                              startIcon={<AddIcon />}
                              onClick={addAllowanceRow}
                            >
                              Add Allowance
                            </PrimaryButton>
                          </Box>
                        </Box>
                      </Grid>

                      {/* ==================== DEDUCTIONS SECTION ==================== */}
                      <Grid size={{ xs: 12, md: 6 }}>
                        <Typography
                          variant="h6"
                          fontWeight={600}
                          mb={1}
                          color="var(--color-red-400)"
                        >
                          Deductions
                        </Typography>
                        <Box sx={{ border: "1px solid var(--color-border)", borderRadius: 1, overflow: "hidden" }}>
                          {/* Mapped Deductions */}
                          {deductions.map((item, index) => (
                            <Grid
                              container
                              key={item.id}
                              alignItems="center"
                              sx={{
                                py: 1.2,
                                px: 2,
                                bgcolor: index % 2 === 0 ? "var(--color-indigo-50-alt4)" : "var(--color-surface)",
                                borderTop: "1px solid var(--color-surface-soft)",
                              }}
                            >
                              <Grid size={{ xs: 7, sm: 8 }}>
                                <CustomTextField
                                  fullWidth
                                  size="small"
                                  placeholder="Deduction Name"
                                  value={item.name}
                                  onChange={(e) =>
                                    updateDeduction(item.id, "name", e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid
                                size={{ xs: 4, sm: 3 }}
                                sx={{ textAlign: "right", pr: 1 }}
                              >
                                <CustomTextField
                                  fullWidth
                                  size="small"
                                  type="number"
                                  value={item.amount}
                                  onChange={(e) =>
                                    updateDeduction(item.id, "amount", e.target.value)
                                  }
                                />
                              </Grid>
                              <Grid size={1} sx={{ textAlign: "right" }}>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => removeDeductionRow(item.id)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Grid>
                            </Grid>
                          ))}

                          {/* Total Deductions row */}
                          <Grid
                            container
                            alignItems="center"
                            sx={{
                              py: 1.8,
                              px: 2,
                              bgcolor: "var(--color-red-50-alt5)",
                              borderTop: "2px solid var(--color-red-400)",
                            }}
                          >
                            <Grid size={{ xs: 7, sm: 8 }}>
                              <Typography fontWeight={700} color="var(--color-red-400)">
                                Total Deductions
                              </Typography>
                            </Grid>
                            <Grid size={{ xs: 4, sm: 3 }} sx={{ textAlign: "right", pr: 1 }}>
                              <Typography fontWeight={700} color="var(--color-red-400)">
                                ₹{totalDeductions.toFixed(2)}
                              </Typography>
                            </Grid>
                            <Grid size={1} />
                          </Grid>

                          {/* Add Deduction button - TOTAL ke niche */}
                          <Box sx={{ p: 1.5, textAlign: "right", borderTop: "1px solid var(--color-border)" }}>
                            <PrimaryButton
                              variant="outlined"
                              size="small"
                              startIcon={<AddIcon />}
                              onClick={addDeductionRow}
                            >
                              Add Deduction
                            </PrimaryButton>
                          </Box>
                        </Box>
                      </Grid>
                    </Grid>

                    {/* Net Salary - same design as upper rows (bordered + aligned) */}
                    <Box mt={4} sx={{ border: "1px solid var(--color-cyan-500-alt2)", borderRadius: 1, overflow: "hidden" }}>
                      <Grid
                        container
                        alignItems="center"
                        sx={{
                          py: 2,
                          px: 3,
                          bgcolor: "var(--color-cyan-50)",
                        }}
                      >
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="h5" fontWeight={700} color="var(--color-cyan-500-alt2)">
                            Net Salary
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }} sx={{ textAlign: "right" }}>
                          <Typography variant="h5" fontWeight={700} color="var(--color-cyan-500-alt2)">
                            ₹{netSalary.toFixed(2)}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>

                  <Box sx={{ mt: 5, textAlign: "center" }}>
                    <ExportPdfButton
                      onClick={() => navigate("/payroll-management/payroll")}
                    >
                      Cancel
                    </ExportPdfButton>
                    <PrimaryButton
                      onClick={handleSubmit}
                      disabled={
                        submitting || loading || !employee || !month || !year
                      }
                      sx={{ ml: 3, minWidth: 160 }}
                    >
                      {submitting
                        ? "Saving..."
                        : isEditMode
                        ? "Update Payslip"
                        : "Generate Payslip"}
                    </PrimaryButton>
                  </Box>
                </>
              )}
            </>
          )}
        </>
      )}
    </Box>
  );
}

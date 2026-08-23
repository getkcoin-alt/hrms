import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  Box,
  Grid,
  TextField,
  Typography,
  InputLabel,
  Select,
  MenuItem,
  FormControl,
  FormHelperText,
  styled,
} from "@mui/material";
import {
  PrimaryButton,
  ExportPdfButton,
} from "../../components/ui/base/buttons";
import { Link, useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import reimbursementService from "../../api/services/reimbursement.service"; // adjust path
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import leaveService from "../../api/services/leave.service";
import { departmentService } from "../../api";
import {
  STRICT_UPLOAD_ALLOWED_MIME_TYPES,
  STRICT_UPLOAD_MAX_BYTES,
} from "../../utils/fileValidation";
import {
  filterActiveDepartments,
  filterActiveEmployees,
} from "../../utils/statusFilters";

const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "var(--color-border-strong)",
      borderWidth: "1px",
    },
    "&:hover fieldset": { borderColor: "var(--color-black)" },
    "&.Mui-focused fieldset": {
      borderColor: "var(--color-primary)",
      borderWidth: "1px",
      boxShadow: "none",
    },
  },
});

const schema = yup.object({
  departmentId: yup.string().required("Department is required *"),
  userId: yup.string().required("Employee is required *"),
  date: yup.string().required("Date is required *"),
  amount: yup
    .string()
    .required("Amount is required *")
    .matches(
      /^\d{1,10}(\.\d{1,2})?$/,
      "Max 10 digits and up to 2 decimal places allowed *"
    ),
  // amount: yup
  //   .number()
  //   .typeError("Amount must be a number *")
  //   .positive("Amount must be positive *")
  //   .required("Amount is required *"),
  remark: yup.string().required("Remark is required *"),
  bill: yup
    .mixed()
    .required("Please upload a bill *")
    .test("fileRequired", "Please upload a bill *", (value) =>
      Boolean(value?.length),
    )
    .test("fileType", "Only JPG, PNG, or PDF files are allowed", (value) => {
      const file = value?.[0];
      if (!file) return false;
      return STRICT_UPLOAD_ALLOWED_MIME_TYPES.includes(file.type);
    })
    .test("fileSize", "Max file size is 1MB", (value) => {
      const file = value?.[0];
      if (!file) return false;
      return file.size <= STRICT_UPLOAD_MAX_BYTES;
    }),
});

export default function AddReimbursement() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(false);
  const [loadingEmps, setLoadingEmps] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onTouched",
  });

  const selectedDepartmentId = watch("departmentId");

  useEffect(() => {
    const fetchDepartments = async () => {
      setLoadingDepts(true);
      try {
        const res = await departmentService.getAllDepartments();
        if (res?.success) {
          setDepartments(filterActiveDepartments(res.data || []));
        } else {
          setDepartments([]);
        }
      } catch {
        setDepartments([]);
      } finally {
        setLoadingDepts(false);
      }
    };

    fetchDepartments();
  }, []);

  useEffect(() => {
    const fetchEmployees = async () => {
      if (!selectedDepartmentId) {
        setEmployees([]);
        setValue("userId", "");
        return;
      }

      setLoadingEmps(true);
      try {
        const res = await leaveService.getEmployeesByDepartment(selectedDepartmentId);
        if (res?.success) {
          const empList = res?.employees || res?.data || [];
          setEmployees(filterActiveEmployees(empList));
        } else {
          setEmployees([]);
        }
        setValue("userId", "");
      } catch {
        setEmployees([]);
        setValue("userId", "");
      } finally {
        setLoadingEmps(false);
      }
    };

    fetchEmployees();
  }, [selectedDepartmentId, setValue]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("departmentId", data.departmentId);
      formData.append("userId", data.userId);
      formData.append("employeeId", data.userId);
      formData.append("date", data.date);
      formData.append("amount", data.amount);
      formData.append("remark", data.remark);

      // Assuming single file input — adjust if multiple
      if (data.bill && data.bill[0]) {
        formData.append("bill", data.bill[0]);
      }

      const response = await reimbursementService.createReimbursementAdmin(formData);

      if (response?.success) {
        reset();
        navigate("/reimbursement");
      }
    } catch (error) {
      console.error("Error submitting reimbursement:", error);
      // alert("Failed to submit reimbursement. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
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
            Add Reimbursement
          </Typography>
        </Box>
      </Box>

      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1 }}>
                Department{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.departmentId}>
                <Controller
                  name="departmentId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      displayEmpty
                      disabled={loadingDepts}
                      renderValue={(selected) => {
                        if (!selected) {
                          return (
                            <span style={{ color: "var(--color-text-disabled)" }}>
                              {loadingDepts ? "Loading..." : "-- Select --"}
                            </span>
                          );
                        }
                        const dept = departments.find(
                          (d) => String(d.departmentId) === String(selected),
                        );
                        return dept ? dept.department : String(selected);
                      }}
                    >
                      <MenuItem value="" disabled>
                        -- Select --
                      </MenuItem>
                      {departments.map((dept) => (
                        <MenuItem
                          key={dept.departmentId}
                          value={dept.departmentId}
                        >
                          {dept.department} ({dept.code || "-"})
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
                <FormHelperText>{errors.departmentId?.message}</FormHelperText>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1 }}>
                Employee{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.userId}>
                <Controller
                  name="userId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      displayEmpty
                      disabled={!selectedDepartmentId || loadingEmps}
                      renderValue={(selected) => {
                        if (!selected) {
                          return (
                            <span style={{ color: "var(--color-text-disabled)" }}>
                              {!selectedDepartmentId
                                ? "Select department first"
                                : loadingEmps
                                  ? "Loading..."
                                  : "-- Select --"}
                            </span>
                          );
                        }
                        const emp = employees.find((e) => {
                          const id = e.userId || e.id || e.employeeId;
                          return String(id) === String(selected);
                        });
                        return (
                          emp?.name ||
                          emp?.employeeName ||
                          emp?.fullName ||
                          emp?.firstName ||
                          String(selected)
                        );
                      }}
                    >
                      <MenuItem value="" disabled>
                        -- Select --
                      </MenuItem>
                      {employees.map((emp, idx) => {
                        const id = emp.userId || emp.id || emp.employeeId || idx;
                        const label =
                          emp.name ||
                          emp.employeeName ||
                          emp.fullName ||
                          emp.firstName ||
                          String(id);
                        return (
                          <MenuItem key={String(id)} value={String(id)}>
                            {label}
                          </MenuItem>
                        );
                      })}
                    </Select>
                  )}
                />
                <FormHelperText>{errors.userId?.message}</FormHelperText>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1 }}>
                Date{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  *
                </span>{" "}
              </InputLabel>
              <Controller
                name="date"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <DatePicker
                    value={value}
                    onChange={onChange}
                    format="dd/MM/yyyy"
                    disableFuture
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: !!errors.date,
                        helperText: errors.date?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1 }}>
                Amount (₹){" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  *
                </span>{" "}
              </InputLabel>
              {/* <CustomTextField
                fullWidth
                type="number"
                size="small"
                placeholder="0.00"
                {...register("amount")}
                error={!!errors.amount}
                helperText={errors.amount?.message}
                inputProps={{ min: 1, step: 0.01 }}
              /> */}
              <CustomTextField
                fullWidth
                type="text"
                size="small"
                placeholder="Enter amount"
                {...register("amount")}
                error={!!errors.amount}
                helperText={errors.amount?.message}
                // onInput={(e) => {
                //   let value = e.target.value;

                //   // 1. Remove invalid characters (only numbers + dot)
                //   value = value.replace(/[^\d.]/g, "");

                //   // 2. Allow only ONE decimal point
                //   const parts = value.split(".");
                //   if (parts.length > 2) {
                //     value = parts[0] + "." + parts.slice(1).join("");
                //   }

                //   // 3. Limit digits BEFORE decimal (max 10)
                //   const [integer = "", decimal = ""] = value.split(".");
                //   const limitedInteger = integer.slice(0, 10);

                //   // 4. Limit digits AFTER decimal (max 2)
                //   const limitedDecimal = decimal.slice(0, 2);

                //   // 5. Rebuild value
                //   e.target.value =
                //     limitedDecimal.length > 0
                //       ? `${limitedInteger}.${limitedDecimal}`
                //       : limitedInteger;
                // }}
                onInput={(e) => {
                  let value = e.target.value;

                  // 1. Allow only digits and dot
                  value = value.replace(/[^\d.]/g, "");

                  // 2. Allow only ONE dot
                  const firstDotIndex = value.indexOf(".");
                  if (firstDotIndex !== -1) {
                    const beforeDot = value.slice(0, firstDotIndex);
                    const afterDot = value.slice(firstDotIndex + 1).replace(/\./g, "");
                    value = beforeDot + "." + afterDot;
                  }

                  // 3. Split integer & decimal
                  let [integer = "", decimal = ""] = value.split(".");

                  // 4. Limit integer to 10 digits
                  integer = integer.slice(0, 10);

                  // 5. Limit decimal to 2 digits
                  decimal = decimal.slice(0, 2);

                  // 6. Rebuild (IMPORTANT: allow trailing dot)
                  if (value.includes(".")) {
                    e.target.value = `${integer}.${decimal}`;
                  } else {
                    e.target.value = integer;
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1 }}>
                Remark{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  *
                </span>{" "}
              </InputLabel>
              <CustomTextField
                fullWidth
                multiline
                rows={4}
                placeholder="Enter remark / purpose..."
                size="small"
                {...register("remark")}
                error={!!errors.remark}
                helperText={errors.remark?.message}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1 }}>
                Upload Bill{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  *
                </span>{" "}
              </InputLabel>
              <CustomTextField
                fullWidth
                type="file"
                size="small"
                {...register("bill")}
                error={!!errors.bill}
                helperText={errors.bill?.message}
                inputProps={{
                  accept: "application/pdf,image/png,image/jpeg",
                }}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 5, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={submitting}
              startIcon={<AddIcon />}
            >
              {submitting ? "Submitting..." : "Add Reimbursement"}
            </PrimaryButton>

            <ExportPdfButton
              component={Link}
              to="/reimbursement"
              sx={{ ml: 2 }}
            >
              Cancel
            </ExportPdfButton>
          </Box>
        </Box>
      </LocalizationProvider>
    </Box>
  );
}

import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Box,
  Grid,
  TextField,
  Typography,
  InputLabel,
  Select,
  MenuItem,
  FormControl,
  styled,
  Tooltip,
  CircularProgress,
  FormHelperText,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import { Link, useNavigate, useParams } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import {
  appraisalService,
  departmentService,
  designationService,
} from "../../api";
import leaveService from "../../api/services/leave.service";
import { employeeService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import {
  filterActiveDepartments,
  filterActiveDesignations,
  filterActiveEmployees,
} from "../../utils/statusFilters";
import FormShimmer from "../../components/common/shimmer/FormShimmer";
import ButtonShimmer from "../../components/common/shimmer/ButtonShimmer";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { getErrorMessage, safeArray } from "../../utils/apiGuards";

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
      boxShadow: "none",
    },
  },
});

const schema = yup.object({
  employeeUserId: yup.string().required("Employee selection is required *"),
  departmentId: yup.string().required("Department is required *"),
  designationId: yup.string().required("Designation is required *"),
  // employeeSalary: yup
  //   .number()
  //   .required("Salary is required *")
  //   .positive("Salary must be positive *"),
  appraisalPercentage: yup
    .number()
    .transform((value, originalValue) =>
      originalValue === "" ? undefined : value
    )
    .required("Appraisal % is required *")
    .min(0)
    .max(100)
    .test(
      "two-decimals",
      "Appraisal % can have up to 2 decimal places *",
      (value) => {
        if (value == null || Number.isNaN(value)) return true;
        return /^\d+(\.\d{1,2})?$/.test(String(value));
      },
    ),
  appraisalDate: yup.string().required("Appraisal date is required *"),
  appraisalDescription: yup.string().required("Description is required *"),
});

export default function AddEditAppraisals() {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEditMode);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onTouched",
    defaultValues: {
      employeeUserId: "",
      departmentId: "",
      designationId: "",
      // employeeSalary: "",
      appraisalPercentage: "",
      appraisalDate: "",
      appraisalDescription: "",
    },
  });

  const selectedDepartment = watch("departmentId");
  const selectedDesignation = watch("designationId");
  // Fetch all departments once (both modes)
  useEffect(() => {
    const fetchDepartments = async () => {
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
    fetchDepartments();
  }, []);

  // Edit mode: Sequential fetch – first appraisal → then dept data
  useEffect(() => {
    if (!isEditMode) {
      setPageLoading(false);
      return;
    }

    const loadEditData = async () => {
      setPageLoading(true);
      try {
        // Step 1: Get appraisal by ID
        const appraisalRes = await appraisalService.getAppraisal(id);
        if (!appraisalRes?.success || !appraisalRes.data) {
          throw new Error("Appraisal not found");
        }

        const appraisal = appraisalRes.data;
        // console.log("Edit mode - Appraisal data:", appraisal);

        // Step 2: Pre-fill form values
        setValue(
          "employeeUserId",
          appraisal.employeeUserId || appraisal.userId || "",
        );
        setValue("departmentId", appraisal?.department?.departmentId || "");
        setValue("designationId", appraisal?.designation?.designationId || "");
        // setValue("employeeSalary", appraisal.employeeSalary?.toString() || "");
        setValue(
          "appraisalPercentage",
          appraisal.appraisalPercentage?.toString() || "",
        );
        setValue("appraisalDate", appraisal.appraisalDate?.split("T")[0] || "");
        setValue("appraisalDescription", appraisal.appraisalDescription || "");

        // Step 3: If departmentId exists → fetch employees & designations for that dept
        if (appraisal?.department?.departmentId) {
          // console.log("Fetching dept data for department:", appraisal.department.departmentId);
          await fetchDeptData(appraisal.department.departmentId);
        }
      } catch (err) {
        toastAPI.error(getErrorMessage(err, "Failed to load appraisal"));
      } finally {
        setPageLoading(false);
      }
    };

    loadEditData();
  }, [isEditMode, id, setValue]);

  // Normal mode: When user changes department → fetch employees & designations
  useEffect(() => {
    if (isEditMode || !selectedDepartment) return;
    fetchDeptData(selectedDepartment);
  }, [selectedDepartment, isEditMode]);

  // Shared function to fetch employees + designations by department
  const fetchDeptData = async (deptId) => {
    if (!deptId) return;

    setFetchingData(true);
    // console.log("Fetching employees & designations for dept:", deptId);

    try {

      // Designations by department
      const desigRes =
        await designationService.getDesignationsByDepartment(deptId);
      // console.log("Designations response:", desigRes);
      if (desigRes?.success) {
        const desigList = desigRes.data || [];
        setDesignations(filterActiveDesignations(desigList));
      } else {
        setDesignations([]);
      }
    } catch (err) {
      toastAPI.error(getErrorMessage(err, "Failed to load department data"));
      setEmployees([]);
      setDesignations([]);
    } finally {
      setFetchingData(false);
    }
  };


  // fetch employee by designation
  useEffect(() => {
    if (!selectedDesignation) {
      setEmployees([]);
      return;
    }

    const fetchEmployees = async () => {
      try {
        const res = await employeeService.getEmployeesByDesignation(
          selectedDesignation
        );

        console.log("Employees by designation:", res);

        setEmployees(filterActiveEmployees(res?.data || []));
      } catch (err) {
        console.error("Error fetching employees:", err);
        setEmployees([]);
      }
    };

    fetchEmployees();
  }, [selectedDesignation]);

  useEffect(() => {
    setValue("employeeUserId", "");
  }, [selectedDesignation]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        userId: data.employeeUserId,
        departmentId: data.departmentId,
        designationId: data.designationId,
        // employeeSalary: Number(data.employeeSalary),
        appraisalPercentage: Number(data.appraisalPercentage),
        appraisalDate: data.appraisalDate,
        appraisalDescription: data.appraisalDescription,
      };

      let response;
      if (isEditMode) {
        response = await appraisalService.updateAppraisal(id, payload);
      } else {
        response = await appraisalService.createAppraisal(payload);
      }

      if (response?.success) {
        reset();
        navigate("/appraisals");
      }
    } catch (error) {
      console.error("Error saving appraisal:", error);
      toastAPI.error(getErrorMessage(error, "Failed to save appraisal"));
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <Box>
        <Box mb={3}>
          <FormShimmer fields={6} columns={2} />
        </Box>
        <Box sx={{ mt: 5, textAlign: "center" }}>
          <ButtonShimmer width={150} height={40} radius={6} />
        </Box>
      </Box>
    );
  }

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
            {isEditMode ? "Update Appraisal" : "Add Appraisal"}
          </Typography>
        </Box>
      </Box>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Department */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Department{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.departmentId}>
                <Select
                  {...register("departmentId")}
                  value={watch("departmentId") || ""}
                  disabled={fetchingData || loading}
                  displayEmpty
                  renderValue={(selected) => {
                    if (loading || fetchingData)
                      return "Loading departments...";
                    if (!selected) return "Select Department";
                    const dept = departments.find(
                      (d) => d.departmentId === selected,
                    );
                    return dept
                      ? `${dept.department} (${dept.code || "-"})`
                      : selected;
                  }}
                >
                  <MenuItem value="" disabled>
                    -- Select Department --
                  </MenuItem>
                  {departments.map((dept) => (
                    <MenuItem key={dept.departmentId} value={dept.departmentId}>
                      {dept.department} ({dept.code || "-"})
                    </MenuItem>
                  ))}
                </Select>
                {errors.departmentId && (
                  <FormHelperText error>
                    {errors.departmentId.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>


            {/* Designation */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Designation{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl
                fullWidth
                size="small"
                error={!!errors.designationId}
              >
                <Select
                  {...register("designationId")}
                  value={watch("designationId") || ""}
                  disabled={fetchingData || !watch("departmentId")}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!watch("departmentId"))
                      return "Select Department first";
                    if (!selected) return "Select Designation";
                    const des = designations.find(
                      (d) => d.designationId === selected,
                    );
                    return des ? des.name || des.designation : selected;
                  }}
                >
                  <MenuItem value="" disabled>
                    {watch("departmentId")
                      ? "-- Select Designation --"
                      : "Select Department first"}
                  </MenuItem>
                  {designations.map((des) => (
                    <MenuItem key={des.designationId} value={des.designationId}>
                      {des.name || des.designation}
                    </MenuItem>
                  ))}
                </Select>

                {errors.designationId && (
                  <FormHelperText error>
                    {errors.designationId.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>

            {/* Employee */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Employee{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl
                fullWidth
                size="small"
                error={!!errors.employeeUserId}
              >
                <Select
                  {...register("employeeUserId")}
                  value={watch("employeeUserId") || ""}
                  disabled={fetchingData || !watch("departmentId")}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!watch("designationId"))
                      return "Select Designation first";
                    if (!selected) return "Select Employee";

                    const emp = employees.find((e) => e.userId === selected);

                    return emp
                      ? `${emp.firstName} ${emp.lastName || ""}`.trim()
                      : selected;
                  }}
                >
                  <MenuItem value="" disabled>
                    {watch("departmentId")
                      ? "-- Select Employee --"
                      : "Select Department first"}
                  </MenuItem>
                  {employees.map((emp) => (
                    <MenuItem key={emp.userId} value={emp.userId}>
                      {emp.firstName} {emp.lastName || ""}
                    </MenuItem>
                  ))}
                </Select>

                {errors.employeeUserId && (
                  <FormHelperText error>
                    {errors.employeeUserId.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>



            {/* Rest of the fields same */}
            {/* <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Employee Salary <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
            fullWidth
              type="number"
              size="small"
              placeholder="Enter Salary"
              {...register("employeeSalary")}
              error={!!errors.employeeSalary}
              helperText={errors.employeeSalary?.message}
            />
          </Grid> */}

            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Appraisal %{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                type="number"
                size="small"
                placeholder="Enter % (0-100)"
                inputProps={{ min: 0, max: 100, step: 0.01 }}
                {...register("appraisalPercentage")}
                error={!!errors.appraisalPercentage}
                helperText={errors.appraisalPercentage?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Appraisal Date{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Controller
                name="appraisalDate"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <DatePicker
                    value={value}
                    onChange={onChange}
                    format="dd/MM/yyyy"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: !!errors.appraisalDate,
                        helperText: errors.appraisalDate?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Description{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                multiline
                rows={4}
                size="small"
                placeholder="Enter appraisal description"
                {...register("appraisalDescription")}
                error={!!errors.appraisalDescription}
                helperText={errors.appraisalDescription?.message}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 5, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={loading || fetchingData || pageLoading}
              startIcon={
                loading ? (
                  <CircularProgress />
                ) : isEditMode ? (
                  <EditIcon />
                ) : (
                  <AddIcon />
                )
              }
            >
              {loading
                ? "Saving..."
                : isEditMode
                  ? "Update Appraisal"
                  : "Add Appraisal"}
            </PrimaryButton>
            <ExportPdfButton component={Link} to="/appraisals" sx={{ ml: 2 }}>
              Cancel
            </ExportPdfButton>
          </Box>
        </Box>
      </LocalizationProvider>
    </Box>
  );
}

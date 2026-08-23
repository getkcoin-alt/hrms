import { useState, useEffect, useCallback } from "react"; import { useParams, useNavigate, Link } from "react-router-dom"; import { Controller, useForm } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import {   Box, Grid, Typography, InputLabel, Stack, styled, Select, MenuItem } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import jobOpeningService from "../../api/services/jobOpening.service";
import { departmentService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { filterActiveDepartments } from "../../utils/statusFilters";

const CustomTextField = styled("input")({
  width: "100%",
  padding: "8px 12px",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "4px",
  fontSize: "0.9rem",
  "&:focus": {
    outline: "none",
    borderColor: "var(--color-black)",
  },
});

const schema = yup.object({
  position: yup.string().required("Position is required"),
  noOfPosition: yup
    .number()
    .positive()
    .integer()
    .required("Number of positions is required"),
  expectedSalary: yup
    .number()
    .positive()
    .required("Expected salary is required"),
  department: yup.string().required("Department is required"),
  requestedBy: yup.string().required("Requested by is required"),
  description: yup.string().required("Description is required"),
  lastDateToApply: yup.date().required("Last date to apply is required"),
  closeDate: yup.date().required("Close date is required"),
  status: yup.string().oneOf(["open", "closed"]).required("Status is required"),
});

export default function AddNewJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);

  // Load all departments for dropdown
  useEffect(() => {
    if (open) {
      const fetchDepartments = async () => {
        setLoadingDepts(true);
        try {
          const res = await departmentService.getAllDepartments();
          if (res?.success) {
            setDepartments(filterActiveDepartments(res.data || []));
          }
        } catch (err) {
          toastAPI.error(err.response.data.message);
        } finally {
          setLoadingDepts(false);
        }
      };

      fetchDepartments();
    }
  }, []);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onTouched",
  });

  useEffect(() => {
    if (isEditMode) {
      loadJobData();
    }
  }, [id, isEditMode, loadJobData]);

  const loadJobData = useCallback(async () => {
    try {
      const res = await jobOpeningService.getJobOpeningById(id);
      if (res.success && res.data) {
        const job = res.data;
        reset({
          position: job.position || "",
          noOfPosition: job.noOfPosition || "",
          expectedSalary: job.expectedSalary || "",
          requestedBy: job.requestedBy || "",
          department: job.department || "",
          description: job.description || "",
          lastDateToApply: job.lastDateToApply
            ? job.lastDateToApply.split("T")[0]
            : "",
          closeDate: job.closeDate ? job.closeDate.split("T")[0] : "",
          status: job.status || "open",
        });
      } else {
        // toastAPI.error("Job not found");
        navigate("/recruitment/job-opening");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  }, [id, navigate, reset]);

  const onSubmit = async (data) => {
    const payload = {
      position: data.position,
      noOfPosition: Number(data.noOfPosition),
      expectedSalary: Number(data.expectedSalary),
      requestedBy: data.requestedBy,
      department: data.department,
      description: data.description,
      lastDateToApply: data.lastDateToApply,
      closeDate: data.closeDate,
      status: data.status,
    };

    try {
      let res;
      if (isEditMode) {
        res = await jobOpeningService.updateJobOpening(id, payload);
      } else {
        res = await jobOpeningService.createJobOpening(payload);
      }

      if (res.success) {
        // toastAPI.success(isEditMode ? "Job updated successfully" : "Job created successfully");
        navigate("/recruitment/job-opening");
      } else {
        // toastAPI.error("Failed to save job");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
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
            {isEditMode ? "Edit Job" : "Add New Job"}
          </Typography>
        </Box>
      </Box>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Position: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              {...register("position")}
              error={!!errors.position}
              helperText={errors.position?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              No of Position <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              type="number"
              {...register("noOfPosition")}
              error={!!errors.noOfPosition}
              helperText={errors.noOfPosition?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Department <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Select
              fullWidth
              size="small"
              {...register("department")}
              error={!!errors.department}
              {...register("departmentId")}
              disabled={loadingDepts}
            >
              <MenuItem value="" disabled selected>
                {loadingDepts
                  ? "Loading departments..."
                  : "-- Select Department --"}
              </MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept.departmentId} value={dept.departmentId}>
                  {dept.department} ({dept.code})
                </MenuItem>
              ))}
            </Select>
            {errors.department && (
              <Typography color="error" fontSize="12px">
                {errors.department.message}
              </Typography>
            )}
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Requested By <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              {...register("requestedBy")}
              error={!!errors.requestedBy}
              helperText={errors.requestedBy?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Expected Salary <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              type="number"
              {...register("expectedSalary")}
              error={!!errors.expectedSalary}
              helperText={errors.expectedSalary?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Last Date to Apply <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              type="date"
              {...register("lastDateToApply")}
              error={!!errors.lastDateToApply}
              helperText={errors.lastDateToApply?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Close Date <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              type="date"
              {...register("closeDate")}
              error={!!errors.closeDate}
              helperText={errors.closeDate?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Status <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Select
              fullWidth
              size="small"
              {...register("status")}
              error={!!errors.status}
            >
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="closed">Closed</MenuItem>
            </Select>
            {errors.status && (
              <Typography color="error" fontSize="12px">
                {errors.status.message}
              </Typography>
            )}
          </Grid>

          <Grid size={{ xs: 12, md: 12 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Description <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <ReactQuill
                  theme="snow"
                  value={field.value || ""}
                  onChange={field.onChange}
                  placeholder="Write job description here..."
                  style={{
                    backgroundColor: "var(--color-surface)",
                    borderRadius: "8px",
                    height: "200px",
                  }}
                  modules={{
                    toolbar: [
                      [{ header: [1, 2, false] }],
                      ["bold", "italic", "underline", "strike"],
                      [{ list: "ordered" }, { list: "bullet" }],
                      ["link"],
                      ["clean"],
                    ],
                  }}
                />
              )}
            />
            {errors.description && (
              <Typography color="error" fontSize="12px" mt={5}>
                {errors.description.message}
              </Typography>
            )}
          </Grid>
        </Grid>
        <Box sx={{ mt: 8, textAlign: "center" }}>
          <PrimaryButton type="submit" startIcon={<AddIcon />}>
            {isEditMode ? "Update Job" : "Add New Job"}
          </PrimaryButton>
          <ExportPdfButton
            component={Link}
            to="/recruitment/job-opening"
            sx={{ ml: 1 }}
          >
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>
    </Box>
  );
}

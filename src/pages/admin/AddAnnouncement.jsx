import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Box,
  Checkbox,
  Grid,
  Typography,
  InputLabel,
  ListItemText,
  TextField,
  Select,
  MenuItem,
  FormHelperText,
  FormControl,
  styled,
} from "@mui/material";
import { departmentService, announcementService } from "../../api";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import {
  PrimaryButton,
  ExportPdfButton,
} from "../../components/ui/base/buttons";
import { Link, useNavigate, useParams } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import { format } from "date-fns";
import { toastAPI } from "../../services/toastBridge";
import { filterActiveDepartments } from "../../utils/statusFilters";
import OutlinedInput from "@mui/material/OutlinedInput";

// ────────────────────────────────────────────────
// Styled Components
// ────────────────────────────────────────────────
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
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus":
  {
    WebkitTextFillColor: "var(--color-black)",
    WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
    transition: "background-color 5000s ease-in-out 0s",
  },
});

const CustomSelect = styled(Select)({
  backgroundColor: "var(--color-surface)",
  "& .MuiSelect-select": { color: "var(--color-black)" },
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-border-strong)",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-border-strong)",
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-primary)",
  },
});

const schema = yup.object({
  announcementHeading: yup.string().required("Heading is required *"),
  startDate: yup
    .date()
    .nullable()
    .required("Start date is required *")
    .typeError("Invalid date *"),
  endDate: yup
    .date()
    .nullable()
    .required("End date is required *")
    .min(yup.ref("startDate"), "End date must be after start date *")
    .typeError("Invalid date *"),
  announcementDetails: yup.string().required("Details are required *"),
  status: yup.string().required("Status is required *"),
  department: yup
    .array()
    .required("Department Selection is required *")
    .test("dept-required", "At least one department is required *", (v) =>
      Array.isArray(v) ? v.length > 0 : false,
    ),
});

export default function AddAnnouncement() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const {
    control,
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      announcementHeading: "",
      startDate: null,
      endDate: null,
      announcementDetails: "",
      status: "Active",
      department: [],
    },
  });

  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [serverAllDepartments, setServerAllDepartments] = useState(false);

  // Load departments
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
      } catch (err) {
        toastAPI.error(
          err?.response?.data?.message || "Failed to load departments",
        );
        setDepartments([]);
      } finally {
        setLoadingDepts(false);
      }
    };

    fetchDepartments();
  }, []);

  // If edit data says "all", select all when departments load
  useEffect(() => {
    if (!serverAllDepartments) return;
    if (!Array.isArray(departments) || departments.length === 0) return;

    const allDeptIds = departments
      .map((d) => String(d.departmentId))
      .filter(Boolean);

    setValue("department", allDeptIds, { shouldValidate: true });
    setServerAllDepartments(false);
  }, [departments, serverAllDepartments, setValue]);

  // Load announcement in edit mode
  useEffect(() => {
    if (!isEdit || !id) return;

    const fetchAnnouncement = async () => {
      try {
        const res = await announcementService.getAnnouncementById(id);
        const ann = res?.data;

        if (!ann) return;

        const isAllDepartments =
          ann.targetDepartmentIds === "all" || ann.department === "all";

        const normalizedDepartments = isAllDepartments
          ? []
          : Array.isArray(ann.department)
            ? ann.department.map((deptId) => String(deptId))
            : Array.isArray(ann.targetDepartmentIds)
              ? ann.targetDepartmentIds.map((deptId) => String(deptId))
              : [];

        reset({
          announcementHeading: ann.announcementHeading || "",
          startDate: ann.dateRange?.startDate
            ? new Date(ann.dateRange.startDate)
            : null,
          endDate: ann.dateRange?.endDate
            ? new Date(ann.dateRange.endDate)
            : null,
          announcementDetails: ann.announcementDetails || "",
          department: normalizedDepartments,
          status:
            typeof ann.status === "string" && ann.status.trim()
              ? ann.status.trim().charAt(0).toUpperCase() +
              ann.status.trim().slice(1).toLowerCase()
              : "Active",
        });

        if (isAllDepartments) {
          setServerAllDepartments(true);
        }
      } catch (err) {
        toastAPI.error(
          err?.response?.data?.message || "Failed to load announcement",
        );
      }
    };

    fetchAnnouncement();
  }, [id, isEdit, reset]);

  const onSubmit = async (formData) => {
    const selectedDepartments = Array.isArray(formData.department)
      ? formData.department.map(String)
      : [];

    const payload = {
      announcementHeading: formData.announcementHeading,
      startDate: formData.startDate
        ? format(formData.startDate, "yyyy-MM-dd")
        : null,
      endDate: formData.endDate ? format(formData.endDate, "yyyy-MM-dd") : null,
      announcementDetails: formData.announcementDetails,
      targetDepartmentIds: selectedDepartments,
      status: formData.status,
    };

    try {
      if (isEdit) {
        await announcementService.updateAnnouncement(id, payload);
      } else {
        await announcementService.createAnnouncement(payload);
      }

      navigate("/announcement");
    } catch (err) {
      toastAPI.error(err?.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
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
            <Typography variant="h6" fontWeight={600}>
              {isEdit ? "Edit Announcement" : "Add Announcement"}
            </Typography>
          </Box>
        </Box>

        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Announcement Heading */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Announcement Heading{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter Announcement Heading"
                {...register("announcementHeading")}
                error={!!errors.announcementHeading}
                helperText={errors.announcementHeading?.message}
              />
            </Grid>

            {/* Announcement Details */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Announcement Details{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter Announcement Details"
                {...register("announcementDetails")}
                error={!!errors.announcementDetails}
                helperText={errors.announcementDetails?.message}
              />
            </Grid>

            {/* Start Date */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Start Date{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    value={field.value}
                    onChange={(newValue) => field.onChange(newValue)}
                    disablePast
                    format="dd/MM/yyyy"
                    slots={{ openPickerIcon: CalendarTodayIcon }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: !!errors.startDate,
                        helperText: errors.startDate?.message,
                        placeholder: "DD/MM/YYYY",
                      },
                    }}
                  />
                )}
              />
            </Grid>

            {/* End Date */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                End Date{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Controller
                name="endDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    value={field.value}
                    onChange={(newValue) => field.onChange(newValue)}
                    disablePast
                    format="dd/MM/yyyy"
                    minDate={watch("startDate") || undefined}
                    slots={{ openPickerIcon: CalendarTodayIcon }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: !!errors.endDate,
                        helperText: errors.endDate?.message,
                        placeholder: "DD/MM/YYYY",
                      },
                    }}
                  />
                )}
              />
            </Grid>

            {/* Status */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Status{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.status}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <CustomSelect {...field} value={field.value || ""}>
                      <MenuItem value="" disabled>
                        -Select-
                      </MenuItem>
                      <MenuItem value="Active">Active</MenuItem>
                      <MenuItem value="Inactive">Inactive</MenuItem>
                    </CustomSelect>
                  )}
                />
                <FormHelperText>{errors.status?.message}</FormHelperText>
              </FormControl>
            </Grid>

            {/* Departments */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel id="department-label" sx={{ mb: 1, fontWeight: 500 }}>
                Target Departments{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>

              <FormControl fullWidth size="small" error={!!errors.department}>
                <Controller
                  name="department"
                  control={control}
                  render={({ field }) => {
                    const allDeptIds = departments
                      .map((d) => String(d.departmentId))
                      .filter(Boolean);

                    const selectedValues = Array.isArray(field.value)
                      ? field.value.map(String)
                      : [];

                    const isAllSelected =
                      allDeptIds.length > 0 &&
                      selectedValues.length === allDeptIds.length &&
                      allDeptIds.every((id) => selectedValues.includes(id));

                    const handleChange = (event) => {
                      const value = event.target.value;
                      const nextValues =
                        typeof value === "string" ? value.split(",") : value;

                      if (nextValues.includes("__ALL__")) {
                        field.onChange(isAllSelected ? [] : allDeptIds);
                        return;
                      }

                      field.onChange(nextValues.map(String));
                    };

                    return (
                      <Select
                        labelId="department-label"
                        multiple
                        displayEmpty
                        value={selectedValues}
                        onChange={handleChange}
                        onBlur={field.onBlur}
                        inputRef={field.ref}
                        input={<OutlinedInput />}
                        renderValue={(selected) => {
                          const selectedIds = Array.isArray(selected)
                            ? selected.map(String)
                            : [];

                          if (selectedIds.length === 0) {
                            return (
                              <span
                                style={{
                                  color: "var(--color-text-disabled)",
                                  opacity: 0.7,
                                }}
                              >
                                -- Select Departments --
                              </span>
                            );
                          }

                          if (isAllSelected) return "All Department";

                          return selectedIds
                            .map((id) => {
                              const dept = departments.find(
                                (d) => String(d.departmentId) === id,
                              );
                              return dept?.department || id;
                            })
                            .join(", ");
                        }}
                        sx={{
                          backgroundColor: "var(--color-surface)",
                          "& .MuiSelect-select": {
                            color: "var(--color-black)",
                          },
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "var(--color-border-strong)",
                          },
                          "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "var(--color-border-strong)",
                          },
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: "var(--color-primary)",
                          },
                        }}
                      >
                        {loadingDepts ? (
                          <MenuItem disabled>Loading departments...</MenuItem>
                        ) : (
                          [
                            ...(departments.length > 0
                              ? [
                                <MenuItem key="all" value="__ALL__">
                                  <Checkbox
                                    size="small"
                                    checked={isAllSelected}
                                  />
                                  <ListItemText primary="All Department" />
                                </MenuItem>,
                              ]
                              : []),
                            ...departments.map((dept) => {
                              const deptId = String(dept.departmentId);

                              return (
                                <MenuItem key={deptId} value={deptId}>
                                  <Checkbox
                                    size="small"
                                    checked={selectedValues.includes(deptId)}
                                  />
                                  <ListItemText primary={dept.department} />
                                </MenuItem>
                              );
                            }),
                          ]
                        )}
                      </Select>
                    );
                  }}
                />
                <FormHelperText>{errors.department?.message}</FormHelperText>
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ mt: 5, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={isSubmitting}
              startIcon={<AddIcon />}
            >
              {isSubmitting
                ? "Saving..."
                : isEdit
                  ? "Update Announcement"
                  : "Add Announcement"}
            </PrimaryButton>

            <ExportPdfButton component={Link} to="/announcement" sx={{ ml: 2 }}>
              Cancel
            </ExportPdfButton>
          </Box>
        </Box>
      </Box>
    </LocalizationProvider>
  );
}

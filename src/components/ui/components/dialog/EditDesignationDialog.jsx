// components/ui/components/dialog/EditDesignationDialog.jsx
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Divider, InputLabel, FormControl, Select, MenuItem, FormHelperText } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Controller, useForm } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { styled } from "@mui/material/styles"; import { TextField } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import { designationService } from "../../../../api";
import { departmentService } from "../../../../api";
import { useEffect, useState } from "react";
import { toastAPI } from "../../../../services/toastBridge";
import { filterActiveDepartments } from "../../../../utils/statusFilters";


// Custom TextField styling
const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": {
      color: "var(--color-neutral-200)",
      opacity: 1,
    },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "var(--color-border-strong)",
      borderWidth: "1px",
    },
    "&:hover fieldset": {
      borderColor: "var(--color-black)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "var(--color-primary)",
      borderWidth: "1px",
      boxShadow: "none",
    },
  },
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus": {
    WebkitTextFillColor: "var(--color-black)",
    WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
    transition: "background-color 5000s ease-in-out 0s",
  },
});

const schema = yup.object({
  designation: yup.string().required("Designation Name is required").min(2, "Too short"),
  departmentId: yup.string().required("Department is required"),
  status: yup
    .string()
    .required("Status is required")
    .oneOf(["Active", "Inactive"]),
});

export default function EditDesignationDialog({
  open,
  onClose,
  designationId,         // ← changed: now expect ID only
  onSuccess,
}) {
  const [departments, setDepartments] = useState([]);
  const [fetchError, setFetchError] = useState(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      designation: "",
      departmentId: "",
      status: "Active",
    },
  });

  // Fetch departments + designation data when dialog opens
  useEffect(() => {
    if (!open || !designationId) return;

    let isMounted = true;
    setFetchError(null);

    const loadData = async () => {
      try {
        // 1. Get all departments
        const deptRes = await departmentService.getAllDepartments();
        if (deptRes?.success && isMounted) {
          setDepartments(filterActiveDepartments(deptRes.data || []));
        }

        // 2. Get current designation data
        const desRes = await designationService.getDesignation(designationId);
        // or: await designationService.getDesignationProfile({ id: designationId });
        // ↑ use whichever endpoint actually returns full designation object

        if (desRes?.success && isMounted) {
          const data = desRes.data;
          reset({
            designation: data.designation || "",
            departmentId: data.departmentId || "",
            status: data.status || "Active",
          });
        } else {
          throw new Error("Failed to load designation details");
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
        if (isMounted) {
          setFetchError("Could not load designation details. Please try again.");
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [open, designationId, reset]);

  const onSubmit = async (data) => {
    if (!designationId) return;

    try {
      const response = await designationService.updateDesignation(designationId, data);
      if (response?.success) {
        onSuccess?.();
        onClose();
      } else {
        // alert(response?.message || "Update failed");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Edit Designation
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 12, top: 12 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ pt: 3 }}>
        {fetchError ? (
          <Typography color="error" align="center" sx={{ py: 2 }}>
            {fetchError}
          </Typography>
        ) : (
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              {/* Designation Name */}
              <Grid size={{ xs: 12, md: 12 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Designation Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <Controller
                  name="designation"
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      size="small"
                      error={!!errors.designation}
                      helperText={errors.designation?.message}
                    />
                  )}
                />
              </Grid>

              {/* Department */}
              <Grid size={{ xs: 12, md: 12 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Department <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <Controller
                  name="departmentId"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth size="small" error={!!errors.departmentId}>
                      <Select {...field} disabled={departments.length === 0}>
                        <MenuItem value="" disabled>
                          -- Select Department --
                        </MenuItem>
                        {departments.map((dept) => (
                          <MenuItem key={dept.departmentId} value={dept.departmentId}>
                            {dept.department} ({dept.code})
                          </MenuItem>
                        ))}
                      </Select>
                      <FormHelperText>{errors.departmentId?.message}</FormHelperText>
                    </FormControl>
                  )}
                />
              </Grid>

              {/* Status */}
              <Grid size={{ xs: 12, md: 12 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Status <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth size="small" error={!!errors.status}>
                      <Select {...field}>
                        <MenuItem value="" disabled>
                          -- Select Status --
                        </MenuItem>
                        <MenuItem value="Active">Active</MenuItem>
                        <MenuItem value="Inactive">Inactive</MenuItem>
                      </Select>
                      <FormHelperText>{errors.status?.message}</FormHelperText>
                    </FormControl>
                  )}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 4, textAlign: "center" }}>
              <PrimaryButton type="submit" sx={{ minWidth: 120 }}>
                Update Designation
              </PrimaryButton>
              <ExportPdfButton onClick={onClose} sx={{ ml: 2 }}>
                Cancel
              </ExportPdfButton>
            </Box>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

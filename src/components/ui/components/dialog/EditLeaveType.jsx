import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Divider, InputLabel, Select, MenuItem, styled, TextField } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm, Controller } from "react-hook-form"; // ← Add Controller import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { styled } from "@mui/material/styles"; import { TextField } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import leaveService from "../../../../api/services/leave.service";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useCallback, useEffect } from "react";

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
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus":
    {
      WebkitTextFillColor: "var(--color-black)",
      WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
      transition: "background-color 5000s ease-in-out 0s",
    },
});

const schema = yup.object({
  name: yup
    .string()
    .required("Leave Type name is required")
    .min(2, "Too short"),
  status: yup
    .string()
    .required("Status is required")
    .oneOf(["Active", "Inactive"]),
});

export default function EditLeaveType({ open, onClose, leaveType, onSuccess }) {

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    control,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      status: "Active",
    },
  });

  const fetchLeaveTypeDetails = useCallback(async (leaveTypeId) => {
    try {
      const response = await leaveService.getLeaveTypeById(leaveTypeId);
      if (response?.success && response.data) {
        // Success: pre-fill from API
        reset({
          name: response.data.name || "",
          status: response.data.status || "Active",
        });
      } else {
        // Fallback to list data
        reset({
          name: leaveType?.name || leaveType?.leaveType || "",
          status: leaveType?.status || "Active",
        });
        // toastAPI.warning("Full details not loaded, using basic info");
      }
    } catch (error) {
      console.error("Get by ID failed:", error);
      // Fallback
      reset({
        name: leaveType?.name || leaveType?.leaveType || "",
        status: leaveType?.status || "Active",
      });
      // toastAPI.warning("Could not fetch full leave type details");
    }
  }, [leaveType, reset]);

  // Fetch + pre-fill
  useEffect(() => {
    if (!open) return; // only run when dialog opens

    if (leaveType?.leaveTypeId) {
      fetchLeaveTypeDetails(leaveType.leaveTypeId);
    } else if (leaveType) {
      // Immediate fallback if no ID
      reset({
        leaveType: leaveType.name || leaveType.leaveType || "",
        status: leaveType.status || "Active",
      });
    }
  }, [open, leaveType, reset, fetchLeaveTypeDetails]);

  const onSubmit = async (data) => {
    const leaveTypeId = leaveType?.leaveTypeId;

    if (!leaveTypeId) {
      // toastAPI.error("Leave Type ID is missing");
      return;
    }

    try {
      const response = await leaveService.updateLeaveType(leaveTypeId, data);
      if (response?.success) {
        // toastAPI.success("Leave Type updated successfully!");
        onSuccess(); // parent ko refresh + close ka signal
        onClose(); // ← yahan close karo
      } else {
        // toastAPI.error("Failed to update leave type");
      }
    } catch (error) {
      console.error("Update error:", error);
      // toastAPI.error("Error updating leave type");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Update Leave Type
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
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Leave Type: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter leave type name"
                {...register("name")}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Status: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              {/* Use Controller for Select to force re-render on setValue */}
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    fullWidth
                    size="small"
                    error={!!errors.status}
                  >
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
                  </Select>
                )}
              />
              {errors.status && (
                <Typography color="error" fontSize="0.75rem" mt={0.5}>
                  {errors.status.message}
                </Typography>
              )}
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={isSubmitting}
              sx={{ minWidth: 140 }}
            >
              {isSubmitting ? "Updating..." : "Update Leave Type"}
            </PrimaryButton>
            <ExportPdfButton onClick={onClose} sx={{ ml: 2 }}>
              Cancel
            </ExportPdfButton>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

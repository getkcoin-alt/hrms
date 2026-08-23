import React from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Divider, InputLabel, Select, MenuItem } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { styled } from "@mui/material/styles"; import { TextField, FormControl } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import leaveService from "../../../../api/services/leave.service";

const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "var(--color-border-strong)", borderWidth: "1px" },
    "&:hover fieldset": { borderColor: "var(--color-black)" },
    "&.Mui-focused fieldset": {
      borderColor: "var(--color-primary)",
      borderWidth: "1px",
      boxShadow: "none",
    },
  },
});

const schema = yup.object({
  leaveType: yup
    .string()
    .required("Leave Type is required")
    .min(2, "Too short"),
  status: yup.string().required("Status is required"),
});

export default function AddLeaveType({ open, onClose, onSuccess }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      const response = await leaveService.createLeaveType(data);
      if (response?.success) {
        if (onSuccess) {
          await onSuccess();
        }
        reset();
        onClose();
      }
    } catch (error) {
      console.error("Create failed:", error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Create Leave Type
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
                {...register("leaveType")}
                error={!!errors.leaveType}
                helperText={errors.leaveType?.message}
                placeholder="Enter leave type"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Status: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.status}>
                <Select
                  {...register("status")}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: "var(--color-text-disabled)" }}>-- Select --</span>
                      );
                    }
                    return selected;
                  }}
                >
                  <MenuItem value="">--Select--</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, textAlign: "center" }}>
            <PrimaryButton type="submit" sx={{ minWidth: 120 }}>
              Create Leave Type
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

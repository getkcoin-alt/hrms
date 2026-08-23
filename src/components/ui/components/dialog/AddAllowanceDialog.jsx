import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, InputLabel, Divider, TextField } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { styled } from "@mui/material/styles";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons"; // adjust path
import allowanceService from "../../../../api/services/allowanceService"; // adjust path
import { toastAPI } from "../../../../services/toastBridge";
import ButtonShimmer from "../../../common/shimmer/ButtonShimmer";

const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "var(--color-border-strong)", borderWidth: "1px" },
    "&:hover fieldset": { borderColor: "var(--color-black)" },
    "&.Mui-focused fieldset": { borderColor: "var(--color-primary)", boxShadow: "none" },
  },
});

const schema = yup.object({
  name: yup
    .string()
    .required("Allowance name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long")
    .trim(),
});

export default function AddAllowanceDialog({ open, onClose, allowanceId, onSuccess }) {
  const isEdit = !!allowanceId;
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
    },
  });

  // Edit mode → fetch single allowance
  useEffect(() => {
    if (!open || !isEdit || !allowanceId) {
      reset({ name: "" });
      return;
    }

    const fetchAllowance = async () => {
      try {
        const res = await allowanceService.getAllowanceById(allowanceId);
        setValue("name", res?.data?.name);
      } catch (err) {
        toastAPI.error(err.response.data.message);
      }
    };

    fetchAllowance();
  }, [open, isEdit, allowanceId, reset, setValue]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      let res;
      if (isEdit) {
        res = await allowanceService.updateAllowance(allowanceId, { name: data.name });
      } else {
        res = await allowanceService.createAllowance({ name: data.name });
      }

      if (res?.success) {
        reset({ name: "" });
        onClose();
        onSuccess?.();
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          {isEdit ? "Edit Allowance" : "Add New Allowance"}
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 16, top: 16 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 4 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid size={12}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Allowance Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter allowance name (e.g. Internet, Travel, Medical)"
                {...register("name")}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 5, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={loading}
              sx={{ minWidth: 140 }}
            >
              {loading ? <ButtonShimmer width={110} height={14} radius={6} /> : isEdit ? "Update" : "Add Allowance"}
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

import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, InputLabel, Divider, TextField } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { styled } from "@mui/material/styles";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import deductionService from "../../../../api/services/deductionService";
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
    .required("Deduction name is required *")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long")
    .trim(),
});

export default function AddDeductionDialog({ open, onClose, deductionId, onSuccess }) {
  const isEdit = !!deductionId;
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { name: "" },
  });

  useEffect(() => {
    if (!open || !isEdit || !deductionId) {
      reset({ name: "" });
      return;
    }

   
    const fetchDeduction = async () => {
      try {
        const res = await deductionService.getDeductionById(deductionId);
        setValue("name", res?.data?.name);
      } catch (err) {
        toastAPI.error(err);
      }
    };

    fetchDeduction();
    setValue("name", ""); // ← real mein API call se replace karna
  }, [open, isEdit, deductionId, reset, setValue]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      let res;
      if (isEdit) {
        res = await deductionService.updateDeduction(deductionId, { name: data.name });
      } else {
        res = await deductionService.createDeduction({ name: data.name });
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
          {isEdit ? "Edit Deduction" : "Add New Deduction"}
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
                Deduction Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="e.g. PF, ESI, TDS, Loans, Advance Salary"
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
              {loading ? <ButtonShimmer width={120} height={14} radius={6} /> : isEdit ? "Update Deduction" : "Add Deduction"}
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

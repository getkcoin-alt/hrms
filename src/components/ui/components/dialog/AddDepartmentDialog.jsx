import React, { useCallback, useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Divider, InputLabel, Select, MenuItem, FormControl, FormHelperText } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm } from "react-hook-form"; 
import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { styled } from "@mui/material/styles"; import { TextField } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import { departmentService } from "../../../../api";
import { toastAPI } from "../../../../services/toastBridge";
import SquareImagePickerDialog from "../../../common/SquareImagePickerDialog";


// Custom TextField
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
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus": {
    WebkitTextFillColor: "var(--color-black)",
    WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
    transition: "background-color 5000s ease-in-out 0s",
  },
});

// Yup schema with file validation
const schema = yup.object({
  department: yup
    .string()
    .required("Department Name is required")
    .min(2, "Too short"),
  code: yup
    .string()
    .required("Department Code is required")
    .min(2, "Too short"),
  status: yup
    .string()
    .required("Status is required")
    .oneOf(["Active", "Inactive"], "Invalid status"),
  image: yup
    .mixed()
    .required("Department Image is required")
    .test("fileType", "Only image files allowed (jpg, jpeg, png)", (file) => {
      if (!file) return false;
      return ["image/jpeg", "image/jpg", "image/png"].includes(file?.type);
    })
    .test("fileSize", "File size must be less than 5MB", (file) => {
      if (!file) return false;
      return file.size <= 5 * 1024 * 1024; // 5MB
    }),
});

export default function AddDepartmentDialog({ open, onClose, onSuccess }) {
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      status: "", // default value
      image: null,
    },
  });

  useEffect(() => {
    register("image");
  }, [register]);

  useEffect(() => {
    if (open) {
      setImagePreview(null);
      setValue("image", null, { shouldValidate: false });
    }
  }, [open, setValue]);

  const handleImagePicked = useCallback(
    ({ file, previewUrl }) => {
      if (!file) return;
      setImagePreview(previewUrl);
      setValue("image", file, { shouldValidate: true, shouldDirty: true });
    },
    [setValue],
  );

  const onSubmit = async (data) => {
    const formData = new FormData();

    // Text fields
    formData.append("department", data.department);
    formData.append("code", data.code);
    formData.append("status", data.status);

    // File – append actual File object
    if (data.image) formData.append("image", data.image);

    try {
      const response = await departmentService.createDepartment(formData);

      if (response?.success) {
        reset();
        setImagePreview(null);
        onSuccess?.();
        onClose();
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  const statusValue = watch("status");

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Add Department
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
            {/* Department Name */}
            <Grid size={{ xs:12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Department Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter Department Name"
                {...register("department")}
                error={!!errors.department}
                helperText={errors.department?.message}
              />
            </Grid>

            {/* Department Code */}
            <Grid size={{ xs:12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Department Code <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter Department Code"
                {...register("code")}
                error={!!errors.code}
                helperText={errors.code?.message}
              />
            </Grid>

            {/* Status */}
            <Grid size={{ xs:12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Status <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.status}>
                <Select
                  {...register("status")}
                  value={statusValue}
                  sx={{
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-primary)" },
                  }}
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
                  <MenuItem value="" selected disabled>--Select--</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
                <FormHelperText>{errors.status?.message}</FormHelperText>
              </FormControl>
            </Grid>

            {/* Image Upload */}
            <Grid size={{ xs:12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Image <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Box
                onClick={() => setImagePickerOpen(true)}
                sx={{
                  bgcolor: "#f4f4f4",
                  border: "2px dashed var(--color-neutral-200-alt7)",
                  borderRadius: 2,
                  p: 2,
                  textAlign: "center",
                  cursor: "pointer",
                }}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    style={{ height: 48, objectFit: "cover" }}
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Click to select & crop (1:1)
                  </Typography>
                )}
              </Box>
              {errors.image && (
                <FormHelperText error sx={{ mt: 0.5 }}>
                  {errors.image?.message}
                </FormHelperText>
              )}
            </Grid>
          </Grid>

          <SquareImagePickerDialog
            open={imagePickerOpen}
            onClose={() => setImagePickerOpen(false)}
            onPick={({ file, previewUrl }) => {
              handleImagePicked({ file, previewUrl });
              setImagePickerOpen(false);
            }}
          />

          <Box sx={{ mt: 4, textAlign: "center" }}>
            <PrimaryButton type="submit" sx={{ minWidth: 120 }}>
              Add Department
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

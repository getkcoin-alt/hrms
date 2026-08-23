import React, { useEffect, useState, useCallback } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Divider, InputLabel, Select, MenuItem, FormControl, FormHelperText, DialogActions, Button } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { styled } from "@mui/material/styles"; import { TextField } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import { departmentService } from "../../../../api";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { toastAPI } from "../../../../services/toastBridge";
import SquareImagePickerDialog from "../../../common/SquareImagePickerDialog";


// Custom TextField (same as before)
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
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus":
    {
      WebkitTextFillColor: "var(--color-black)",
      WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
      transition: "background-color 5000s ease-in-out 0s",
    },
});

// Yup schema (same)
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
  image: yup.mixed().nullable().optional(),
});

export default function EditDepartmentDialog({
  open,
  onClose,
  department,
  onSuccess,
}) {
  const [previewOpen, setPreviewOpen] = useState(false); // full image preview dialog
  const [localPreview, setLocalPreview] = useState(null); // new uploaded file ka preview
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const hasExistingImage =
    department?.image &&
    department.image !== null &&
    department.image !== "null" &&
    department.image.trim() !== "";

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
      department: "",
      code: "",
      status: "Active",
      image: null,
    },
  });

  // Reset form when dialog opens or department changes
  useEffect(() => {
    if (open && department) {
      reset({
        department: department.department || "",
        code: department.code || "",
        status: department.status || "Active",
        image: null, // file input reset
      });

      // Local preview bhi reset
      setLocalPreview(null);
    }
  }, [open, department, reset]);

  const statusValue = watch("status");

  // Handle new file selection → local preview
  const handleImagePicked = useCallback(
    ({ file, previewUrl }) => {
      if (!file) return;
      setLocalPreview(previewUrl);
      setValue("image", file, { shouldValidate: true, shouldDirty: true });
    },
    [setValue],
  );

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append("department", data.department);
    formData.append("code", data.code);
    formData.append("status", data.status);
    if (data.image) formData.append("image", data.image);

    try {
      const response = await departmentService.updateDepartment(
        department?.departmentId,
        formData,
      );

      if (response?.success) {
        reset();
        onSuccess?.();
        onClose();
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Edit Department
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
              <Grid size={{ xs: 12 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Department Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <CustomTextField
                  fullWidth
                  size="small"
                  {...register("department")}
                  error={!!errors.department}
                  helperText={errors.department?.message}
                />
              </Grid>

              {/* Department Code */}
              <Grid size={{ xs: 12 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Department Code <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <CustomTextField
                  fullWidth
                  size="small"
                  {...register("code")}
                  error={!!errors.code}
                  helperText={errors.code?.message}
                />
              </Grid>

              {/* Status */}
              <Grid size={{ xs: 12 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Status <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <FormControl fullWidth size="small" error={!!errors.status}>
                  <Select {...register("status")} value={statusValue}>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
                  </Select>
                  <FormHelperText>{errors.status?.message}</FormHelperText>
                </FormControl>
              </Grid>

              {/* Image Section */}
              {/* Image Section */}
              <Grid size={{ xs: 12 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Image</InputLabel>

                {hasExistingImage && !localPreview ? (
                  // Case 1: Existing image hai + naya upload nahi kiya
                  <Box sx={{ mb: 2 }}>
                    {/* Clickable Preview */}
                    <Box
                      sx={{
                        border: "1px solid var(--color-neutral-200-alt7)",
                        borderRadius: 1,
                        p: 1,
                        cursor: "pointer",
                        "&:hover": { opacity: 0.8 },
                        display: "inline-block",
                      }}
                      onClick={() => setPreviewOpen(true)}
                    >
                      <img
                        src={department.image}
                        alt="Department"
                        style={{
                          width: "100%",
                          maxHeight: 180,
                          objectFit: "contain",
                          borderRadius: 4,
                        }}
                      />
                    </Box>

                    {/* Change Image Button */}
                    <Box
                      sx={{
                        mt: 1,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Current image
                      </Typography>
                      <PrimaryButton
                        size="small"
                        variant="outlined"
                        startIcon={<CloudUploadIcon fontSize="small" />}
                        onClick={() => setImagePickerOpen(true)}
                      >
                        Change Image
                      </PrimaryButton>
                    </Box>
                  </Box>
                ) : (
                  // Case 2: Ya to image nahi hai, ya naya file select kar liya
                  <>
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
                      {localPreview ? (
                        <Typography variant="body2" color="text.secondary">
                          Image selected (will replace old one)
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Click to select & crop (optional)
                        </Typography>
                      )}
                    </Box>
                    {errors.image && (
                      <FormHelperText error sx={{ mt: 0.5 }}>
                        {errors.image?.message}
                      </FormHelperText>
                    )}

                    {/* New preview (agar user ne abhi select kiya) */}
                    {localPreview && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          New Preview:
                        </Typography>
                        <img
                          src={localPreview}
                          alt="New Preview"
                          style={{
                            width: "100%",
                            maxHeight: 200,
                            objectFit: "contain",
                            borderRadius: 8,
                            border: "1px solid var(--color-neutral-200-alt7)",
                            marginTop: 8,
                          }}
                        />
                      </Box>
                    )}
                  </>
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
                Update Department
              </PrimaryButton>
              <ExportPdfButton onClick={onClose} sx={{ ml: 2 }}>
                Cancel
              </ExportPdfButton>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Full Image Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Department Image Preview
          <IconButton
            onClick={() => setPreviewOpen(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: "center", py: 2 }}>
            <img
              src={department?.image}
              alt="Full Preview"
              style={{
                maxWidth: "100%",
                maxHeight: "70vh",
                objectFit: "contain",
                borderRadius: 8,
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

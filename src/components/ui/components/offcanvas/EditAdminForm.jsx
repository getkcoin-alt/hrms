import React, { useState } from "react";
import { Box, Grid, InputLabel, TextField, Typography, Stack } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from "../../../ui/base/buttons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { profileService } from "../../../../api";
import { toastAPI } from "../../../../services/toastBridge";
import { useProfile } from "../../../../context/useProfile";
import SquareImagePickerDialog from "../../../common/SquareImagePickerDialog";

const schema = yup.object({
  firstName: yup.string().required("First Name is required"),
  lastName: yup.string().required("Last Name is required"),
  phone: yup.string().required("Phone is required"),
});

export default function EditAdminForm({ initialData, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(initialData?.profilePhoto || null);
  const [file, setFile] = useState(null);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const { refreshProfile } = useProfile();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      firstName: initialData?.firstName || "",
      lastName: initialData?.lastName || "",
      phone: initialData?.phone || "",
    },
  });

  // Auto capitalize first letter of names
  // useEffect(() => {
  //   if (firstName) {
  //     setValue(
  //       "firstName",
  //       firstName.charAt(0).toUpperCase() + firstName.slice(1),
  //       { shouldValidate: true },
  //     );
  //   }
  // }, [firstName, setValue]);

  // useEffect(() => {
  //   if (lastName) {
  //     setValue(
  //       "lastName",
  //       lastName.charAt(0).toUpperCase() + lastName.slice(1),
  //       { shouldValidate: true },
  //     );
  //   }
  // }, [setValue]);

  const handleImagePicked = ({ file: selected, previewUrl }) => {
    if (!selected) return;
    setFile(selected);
    setPreview(previewUrl);
    setValue("profilePhoto", selected);
  };

  const onSubmit = async (data) => {
    // console.log(data, '1')
    setLoading(true);
    // console.log(data, '2')
    try {
      const formData = new FormData();
      formData.append("firstName", data.firstName);
      formData.append("lastName", data.lastName);
      formData.append("phone", data.phone);
      if (file) {
        formData.append("profilePhoto", file);
      }

      // console.log(data, '4')
      // console.log('initialData.adminId || initialData.id', initialData)
      const res = await profileService.updateAdminProfile(
        formData,
      );
      // console.log(res, '5')

      if (res?.success) {
        // alert("Admin profile updated!");
        refreshProfile();
        onClose();
        if (onSuccess) onSuccess();
      } else {
        // alert(res?.message || "Update failed");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            First Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <TextField
            fullWidth
            size="small"
            {...register("firstName")}
            error={!!errors.firstName}
            helperText={errors.firstName?.message}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Last Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <TextField
            fullWidth
            size="small"
            {...register("lastName")}
            error={!!errors.lastName}
            helperText={errors.lastName?.message}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Phone <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <TextField
            fullWidth
            size="small"
            {...register("phone")}
            error={!!errors.phone}
            helperText={errors.phone?.message}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Email <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <TextField
            fullWidth
            size="small"
            value={initialData?.email || ""}
            disabled
            sx={{ bgcolor: "var(--color-surface-muted)" }}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Profile Photo <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <Box
            sx={{
              border: "2px dashed var(--color-neutral-200-alt7)",
              borderRadius: 2,
              p: 2,
              textAlign: "center",
              cursor: "pointer",
              bgcolor: "var(--color-surface)",
            }}
            onClick={() => setPhotoPickerOpen(true)}
          >
            {preview ? (
              <Box
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
              >
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    overflow: "hidden",
                    flexShrink: 0, // important for flex layouts
                  }}
                >
                  <img
                    src={preview}
                    alt="Profile Preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </Box>
                <Typography
                  sx={{ mt: 2, fontWeight: 500, color: "var(--color-red-500)" }}
                  variant="body2"
                >
                  TAP TO CHANGE PROFILE !
                </Typography>
              </Box>
            ) : (
              <Typography variant="body1">Click to upload</Typography>
            )}
          </Box>
        </Grid>
      </Grid>

      <SquareImagePickerDialog
        open={photoPickerOpen}
        title="Select profile photo"
        enableCamera
        cropShape="round"
        onClose={() => setPhotoPickerOpen(false)}
        onPick={handleImagePicked}
      />

      <Stack direction="row" justifyContent="center" spacing={2} mt={4}>
        <PrimaryButton
          type="submit"
          onClick={handleSubmit(onSubmit)}
          disabled={loading || isSubmitting}
        >
          {loading || isSubmitting ? "Updating..." : "Update"}
        </PrimaryButton>
        <ExportPdfButton onClick={onClose}>Cancel</ExportPdfButton>
      </Stack>
    </Box>
  );
}

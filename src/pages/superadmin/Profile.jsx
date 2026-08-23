// src/pages/personal-details/Profile.jsx
import React, { useState, useEffect } from "react";
import { Box, Typography, Grid, IconButton, Divider, InputLabel, MenuItem, TextField, Select, FormControl, FormHelperText, InputAdornment, Avatar, Stack } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import UploadIcon from "@mui/icons-material/Upload";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import profileService from "../../api/services/profile.service";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { styled } from "@mui/material/styles";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { useProfile } from "../../context/useProfile";
import { toastAPI } from "../../services/toastBridge";
import useSmartFetch from "../../hooks/useSmartFetch";
import FormShimmer from "../../components/common/shimmer/FormShimmer";
import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
import { fileToBase64Raw, rawBase64ToDataUrl } from "../../utils/imageUtils";
import SquareImagePickerDialog from "../../components/common/SquareImagePickerDialog";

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
  "& input:-webkit-autofill": {
    WebkitTextFillColor: "var(--color-black)",
    WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
    transition: "background-color 5000s ease-in-out 0s",
  },
});

// Validation Schema
const schema = yup.object().shape({
  firstName: yup.string().required("First Name is required"),
  lastName: yup.string().required("Last Name is required"),
  // email aur role ko intentionally validation se hata diya kyunki wo editable nahi
});

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const { refreshProfile, updateProfileImage } = useProfile();
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      role: "",
    },
  });

  const {
    data: profileData,
    loading,
    refreshing,
    refetch,
  } = useSmartFetch("superadmin-profile", () => profileService.getProfile(), {
    showBackgroundError: true,
  });

  useEffect(() => {
    if (!profileData) return;

    reset({
      firstName: profileData.firstName || "",
      lastName: profileData.lastName || "",
      email: profileData.email || "",
      role: profileData.role || "",
    });

    setImagePreview(profileData.image || null);
  }, [profileData, reset]);

  const handleImagePicked = ({ file, previewUrl }) => {
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(previewUrl);
    setSelectedFile(file);
  };

  const openFilePicker = () => {
    if (isEditing) {
      setPhotoPickerOpen(true);
    }
  };

  // Form submission
  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const userId = profileData?._id || profileData?.id || profileData?.userId;
      // if (!userId) {
      //   toastAPI.error("User ID missing. Please refresh and try again.");
      //   return;
      // }

      const payload = {
        userId,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
      };

      if (selectedFile) {
        let base64Image = await fileToBase64Raw(selectedFile);
        if (!base64Image) {
          base64Image = await fileToBase64Raw(selectedFile);
        }
        if (!base64Image) {
          toastAPI.error("Image conversion failed. Please try again.");
          return;
        }
        payload.image = base64Image; // correct payload key for backend
      }

      const res = await profileService.updateSuperAdminProfileJson(payload);
      if (res?.success) {
        refreshProfile();
        setIsEditing(false);
        setSelectedFile(null);
        refetch();
        if (payload.image) {
          const dataUrl = rawBase64ToDataUrl(payload.image);
          setImagePreview(dataUrl);
          updateProfileImage(dataUrl);
        }
      }

    } catch (err) {
      toastAPI.error(err?.response?.data?.message || "Profile update failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const DetailField = ({
    label,
    name,
    required = false,
    isSelect = false,
    options = [],
    disabled = false,
  }) => (
    <Grid size={{ xs: 12, md: 6 }}>
      <InputLabel required={required} sx={{ mb: 0.5, fontSize: "0.875rem" }}>
        {label}
      </InputLabel>

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <>
            {isEditing ? (
              isSelect ? (
                <FormControl fullWidth size="small" error={!!errors[name]}>
                  <Select
                    {...field}
                    value={field.value || ""}
                    onChange={field.onChange}
                    disabled={disabled}
                  >
                    <MenuItem value="" disabled>
                      -- Select --
                    </MenuItem>
                    {options.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{errors[name]?.message}</FormHelperText>
                </FormControl>
              ) : (
                <CustomTextField
                  fullWidth
                  size="small"
                  value={field.value || ""} // ← Fix: explicit value
                  onChange={field.onChange} // ← direct onChange
                  onBlur={field.onBlur}
                  inputRef={field.ref} // ← Fix: ref for cursor/focus
                  error={!!errors[name]}
                  helperText={errors[name]?.message}
                  disabled={submitting || disabled}
                />
              )
            ) : (
              <Typography
                variant="body1"
                fontWeight={500}
                textTransform={
                  label.toLowerCase().includes("email") ? "none" : "capitalize"
                }
              >
                {field.value || "-"}
              </Typography>
            )}
          </>
        )}
      />

      {!isEditing && <Divider sx={{ mt: 2 }} />}
    </Grid>
  );

  // Avatar initial fallback
  const getAvatarInitial = () => {
    const name = watch("name")?.trim();
    return name ? name[0].toUpperCase() : "U";
  };

  if (loading && !profileData) {
    return (
      <Box sx={{ py: 3 }}>
        <FormShimmer fields={6} columns={2} />
      </Box>
    );
  }

  return (
    <Box>
      {refreshing ? (
        <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: "block" }}>
          Refreshing profile in background...
        </Typography>
      ) : null}
      {/* <GlobalBreadcrumb /> */}

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
          mt: 2,
        }}
      >
        <Typography variant="h5" fontWeight={600}>
          Personal Details
        </Typography>

        {!isEditing && (
          <PrimaryButton
            size="small"
            startIcon={<EditIcon />}
            onClick={() => setIsEditing(true)}
            disabled={submitting}
          >
            Edit Profile
          </PrimaryButton>
        )}
      </Box>

      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Profile Image Section */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar
                src={imagePreview || undefined}
                sx={{
                  width: 54,
                  height: 54,
                  bgcolor: imagePreview ? "transparent" : "var(--color-primary)",
                  fontWeight: 600,
                  fontSize: "1.75rem",
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                {!imagePreview && getAvatarInitial()}
              </Avatar>
              <Box display="flex" alignItems="center">
                <Typography variant="body1" fontWeight={500}>
                  Image :
                </Typography>
                <IconButton
                  color="primary"
                  onClick={openFilePicker}
                  disabled={!isEditing || submitting}
                  sx={{ cursor: isEditing ? "pointer" : "not-allowed" }}
                >
                  {submitting ? (
                    <ShimmerBlock width={20} height={20} radius={4} />
                  ) : (
                    <UploadIcon />
                  )}
                </IconButton>
              </Box>
              {submitting && (
                <ShimmerBlock width={90} height={12} radius={6} />
              )}
            </Stack>
          </Box>

          <SquareImagePickerDialog
            open={photoPickerOpen}
            title="Select profile photo"
            enableCamera
            cropShape="round"
            onClose={() => setPhotoPickerOpen(false)}
            onPick={handleImagePicked}
          />

          <Grid container spacing={4}>
            <DetailField
              label="First Name"
              name="firstName"
              required
              disabled={!isEditing}
            />
            <DetailField
              label="Last Name"
              name="lastName"
              required
              disabled={!isEditing}
            />
            <DetailField label="Email Id" name="email" disabled />
            <DetailField label="Role" name="role" disabled />
          </Grid>

          {isEditing && (
            <Box
              sx={{ mt: 6, display: "flex", justifyContent: "center", gap: 2 }}
            >
              <PrimaryButton type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save Changes"}
              </PrimaryButton>

              <ExportPdfButton
                sx={{ px: 4 }}
                variant="outlined"
                onClick={() => {
                  setIsEditing(false);
                  setSelectedFile(null);
                  refetch();
                }}
                disabled={submitting}
              >
                Cancel
              </ExportPdfButton>
            </Box>
          )}
        </form>
      </LocalizationProvider>
    </Box>
  );
}

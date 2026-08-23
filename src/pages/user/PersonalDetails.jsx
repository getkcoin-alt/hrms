// src/pages/personal-details/PersonalDetails.jsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Grid,
  IconButton,
  Divider,
  InputLabel,
  MenuItem,
  TextField,
  Select,
  FormControl,
  FormHelperText,
  Avatar,
  Stack,
  Dialog, DialogContent, DialogTitle
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import UploadIcon from "@mui/icons-material/Upload";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import CloseIcon from "@mui/icons-material/Close";
import profileService from "../../api/services/profile.service";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { styled } from "@mui/material/styles";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { format } from "date-fns";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";
import { toastAPI } from "../../services/toastBridge";
import SquareImagePickerDialog from "../../components/common/SquareImagePickerDialog";
import { isValidEmailStrict } from "../../utils/validation/email";
import FormShimmer from "../../components/common/shimmer/FormShimmer";
import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
import { useProfile } from "../../context/useProfile";
import { rawBase64ToDataUrl, validateImageFile } from "../../utils/imageUtils";


// Custom TextField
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
  "& input:-webkit-autofill": {
    WebkitTextFillColor: "var(--color-black)",
    WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
    transition: "background-color 5000s ease-in-out 0s",
  },
});

// Validation Schema
const schema = yup.object().shape({
  name: yup.string().required("Name is required"),
  gender: yup.string().required("Gender is required"),
  maritalStatus: yup.string().required("Marital Status is required"),
  religion: yup.string().required("Religion is required"),
  dateOfBirth: yup
    .string()
    .max(new Date(), "Future date allowed nahi hai")
    .required("Date of Birth is required"),
  phoneNumber: yup
    .string()
    .required("Phone Number is required")
    .matches(/^[6-9]\d{9}$/, "Enter valid 10-digit Indian mobile number"),
  email: yup
    .string()
    .required("Email is required")
    .test("email-strict", "Invalid email format", (v) => isValidEmailStrict(v)),
  residentialAddress: yup.string().required("Residential Address is required"),
  permanentAddress: yup.string().required("Permanent Address is required"),
});


const capitalize = (value) => {
  if (!value) return "-";
  return value.charAt(0).toUpperCase() + value.slice(1);
};

export default function PersonalDetails() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const { refreshProfile, updateProfileImage } = useProfile();
  const [extraDetails, setExtraDetails] = useState({});
  const [imageViewerOpen, setImageViewerOpen] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      gender: "",
      maritalStatus: "",
      religion: "",
      dateOfBirth: "",
      phoneNumber: "",
      email: "",
      residentialAddress: "",
      permanentAddress: "",
    },
  });

  // Fetch personal details
  const fetchPersonalDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await profileService.getPersonalDetails();
      // console.log("API Response:", res);

      if (res?.success && res?.data) {
        const data = res.data;
        setExtraDetails({
          employeeId: data.employeeId,
          designation: data.designation,
          department: data.department,
          role: data.role,
          status: data.status,
          joiningDate: data.joiningDate,
        });
        setSelectedUserId(data.userId || data._id || data.id || null);
        const normalizedImage =
          data.image && typeof data.image === "string"
            ? data.image.startsWith("data:") ||
              data.image.startsWith("http") ||
              data.image.startsWith("/")
              ? data.image
              : rawBase64ToDataUrl(data.image)
            : null;
        setImagePreview(normalizedImage);

        reset({
          name: data.name || "",
          gender: data.gender || "",
          maritalStatus: data.maritalStatus || "",
          religion: data.religion || "",
          dateOfBirth: data.dateOfBirth
            ? format(new Date(data.dateOfBirth), "yyyy-MM-dd")
            : "",
          phoneNumber: data.phoneNumber || "",
          email: data.email || "",
          residentialAddress: data.address?.residential || "",
          permanentAddress: data.address?.permanent || "",
        });
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    fetchPersonalDetails();
  }, [fetchPersonalDetails]);


  const handleImagePicked = async ({ file, previewUrl }) => {
    const { valid, error } = validateImageFile(file, { maxSizeMB: 5 });

    if (!valid) {
      toastAPI.error(error);
      return;
    }

    setImagePreview(previewUrl);

    try {
      const payload = new FormData();
      payload.append("userId", selectedUserId);
      payload.append("image", file);

      await profileService.updatePersonalDetails(payload);

      toastAPI.success("Profile image updated");

      refreshProfile();
    } catch (err) {
      toastAPI.error("Upload failed");
    }
  };
  // const handleImagePicked = ({ file, previewUrl }) => {
  //   const { valid, error } = validateImageFile(file, { maxSizeMB: 2 });
  //   if (!valid) {
  //     toastAPI.error(error);
  //     return;
  //   }
  //   if (imagePreview && imagePreview.startsWith("blob:")) {
  //     URL.revokeObjectURL(imagePreview);
  //   }
  //   setImagePreview(previewUrl);
  //   setImageFile(file);
  // };

  // Form submission
  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const payload = new FormData();
      if (selectedUserId) {
        payload.append("userId", selectedUserId);
      }
      payload.append("name", formData.name.trim());
      payload.append("gender", formData.gender);
      payload.append("maritalStatus", formData.maritalStatus);
      payload.append("religion", formData.religion);
      payload.append("dateOfBirth", formData.dateOfBirth);
      payload.append("phoneNumber", formData.phoneNumber);
      payload.append("email", formData.email);
      payload.append(
        "address",
        JSON.stringify({
          residential: formData.residentialAddress.trim(),
          permanent: formData.permanentAddress.trim(),
        }),
      );
      if (imageFile) {
        payload.append("image", imageFile);
      }

      const res = await profileService.updatePersonalDetails(payload);

      if (res?.success) {
        setIsEditing(false);
        refreshProfile();
        if (imageFile && imagePreview) {
          updateProfileImage(imagePreview);
        }
        setImageFile(null);
        fetchPersonalDetails();
      }
    } catch (err) {
      toastAPI.error(err?.response?.data?.message || "Update failed.");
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
    hideDivider = false,   // 👈 add this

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
              ) : name.includes("Address") ? (
                <CustomTextField
                  {...field}
                  fullWidth
                  size="small"
                  error={!!errors[name]}
                  helperText={errors[name]?.message}
                  disabled={submitting}
                  placeholder="Enter address"
                />
              ) : (
                <CustomTextField
                  {...field}
                  fullWidth
                  size="small"
                  error={!!errors[name]}
                  helperText={errors[name]?.message}
                  disabled={submitting}
                />
              )
            ) : (
              <Typography
                variant="body1"
                fontWeight={500}
              >
                {field.name === "email"
                  ? field.value || "-"
                  : capitalize(field.value)}
              </Typography>

            )}
          </>
        )}
      />

      {/* {!isEditing && <Divider sx={{ mt: 2 }} />} */}
      {!isEditing && !hideDivider && <Divider sx={{ mt: 2 }} />}
    </Grid>
  );

  const ReadOnlyField = ({ label, value }) => (
    <Grid size={{ xs: 12, md: 6 }}>
      <InputLabel sx={{ mb: 0.5, fontSize: "0.875rem" }}>
        {label}
      </InputLabel>
      <Typography fontWeight={600}>
        {label === "Email"
          ? value || "-"
          : capitalize(value)}
      </Typography>
      <Divider sx={{ mt: 2 }} />  {/* 👈 condition */}
    </Grid>
  );

  return (
    <Box>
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

        {!isEditing && !loading && (
          <PrimaryButton
            size="small"
            startIcon={<EditIcon />}
            onClick={() => setIsEditing(true)}
            disabled={loading || submitting}
          >
            Edit Profile
          </PrimaryButton>
        )}
      </Box>

      {loading ? (
        <Box sx={{ py: 4 }}>
          <FormShimmer fields={8} columns={2} />
        </Box>
      ) : (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Profile Image Section */}
            <Box sx={{ display: "flex", justifyContent: "left", mb: 4 }}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar
                  src={imagePreview || undefined}
                  onClick={() => {
                    if (imagePreview) setImageViewerOpen(true);
                  }}
                  sx={{
                    width: 106,
                    height: 106,
                    borderRadius: "50%", // 👈 make it circle
                    cursor: imagePreview ? "zoom-in" : "default",
                    bgcolor: imagePreview
                      ? "transparent"
                      : "var(--color-primary)",
                    fontWeight: 600,
                    fontSize: "1.5rem",
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  {!imagePreview ? "U" : null}
                </Avatar>
                <Box display="flex" alignItems="center" gap={1}>

                  <PrimaryButton
                    size="small"
                    onClick={() => setPhotoPickerOpen(true)}
                    disabled={submitting}   // ✅ only block during API call
                    sx={{
                      textTransform: "none",
                      px: 2,
                      py: 0.8,
                    }}
                  >
                    Upload Photo
                  </PrimaryButton>
                </Box>
                {submitting && imageFile && (
                  <ShimmerBlock width={90} height={12} radius={6} />
                )}
              </Stack>
            </Box>

            <SquareImagePickerDialog
              open={photoPickerOpen}
              title="Select profile photo"
              enableCamera
              cropShape="round"
              noCrop
              onClose={() => setPhotoPickerOpen(false)}
              onPick={handleImagePicked}
            />

            <Grid container spacing={4}>

              {/* ================= IDENTITY ================= */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="h6" fontWeight={600}>
                  Identity
                </Typography>
              </Grid>

              <ReadOnlyField label="Name" value={watch("name")} />
              <ReadOnlyField label="Employee ID" value={extraDetails.employeeId} />

              {/* ================= WORK INFO ================= */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="h6" fontWeight={600} sx={{ mt: 2 }}>
                  Work Information
                </Typography>
              </Grid>

              <ReadOnlyField label="Department" value={extraDetails.department} />
              <ReadOnlyField label="Designation" value={extraDetails.designation} />
              <ReadOnlyField label="Role" value={extraDetails.role} />
              <ReadOnlyField label="Status" value={extraDetails.status} />
              <ReadOnlyField
                label="Joining Date"
                value={formatDateReadable(extraDetails.joiningDate)}
              />

              {/* ================= PERSONAL DETAILS ================= */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="h6" fontWeight={600} sx={{ mt: 2 }}>
                  Personal Details
                </Typography>
              </Grid>

              <ReadOnlyField
                label="Gender"
                value={watch("gender")}
              />

              <ReadOnlyField
                label="Marital Status"
                value={watch("maritalStatus")}
              />

              <ReadOnlyField
                label="Religion"
                value={watch("religion")}
              />

              <ReadOnlyField
                label="Date of Birth"
                value={formatDateReadable(watch("dateOfBirth"), "-")}
              />

              {/* ================= CONTACT ================= */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="h6" fontWeight={600} sx={{ mt: 2 }}>
                  Contact Details
                </Typography>
              </Grid>

              <DetailField label="Mobile Number" name="phoneNumber" required />

              <ReadOnlyField label="Email" value={watch("email")} />

              {/* ================= ADDRESS ================= */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="h6" fontWeight={600} sx={{ mt: 2 }}>
                  Address Details
                </Typography>
              </Grid>

              <DetailField
                label="Residential Address"
                name="residentialAddress"
                required
                hideDivider
              />

              <DetailField
                label="Permanent Address"
                name="permanentAddress"
                required
                hideDivider

              />

            </Grid>



            {isEditing && (
              <Box
                sx={{
                  mt: 6,
                  display: "flex",
                  justifyContent: "center",
                  gap: 2,
                }}
              >
                <PrimaryButton type="submit" disabled={submitting}>
                  {submitting ? "Saving..." : "Save Changes"}
                </PrimaryButton>

                <ExportPdfButton
                  sx={{ px: 4 }}
                  variant="outlined"
                  onClick={() => {
                    setIsEditing(false);
                    setImageFile(null);
                    fetchPersonalDetails();
                  }}
                  disabled={submitting}
                >
                  Cancel
                </ExportPdfButton>
              </Box>
            )}
          </form>
        </LocalizationProvider>
      )}
      <Dialog
        open={imageViewerOpen}
        onClose={() => setImageViewerOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Profile Image
          <IconButton
            onClick={() => setImageViewerOpen(false)}
            sx={{ position: "absolute", right: 10, top: 10 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Box textAlign="center">
            <img
              src={imagePreview}
              alt="profile"
              style={{
                maxWidth: "50%",
                maxHeight: "40vh",
                borderRadius: 8,
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
}

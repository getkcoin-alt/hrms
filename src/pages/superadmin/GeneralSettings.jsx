import { InputLabel, Typography, Box, Grid, Switch, MenuItem, Select, FormControl, FormHelperText, Alert, AlertTitle } from "@mui/material";
import { useForm } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { styled } from "@mui/material/styles"; import { TextField } from "@mui/material";
import {
  PrimaryButton,
  ExportPdfButton,
} from "../../components/ui/base/buttons";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import { Link } from "react-router-dom";
import { isValidEmailStrict } from "../../utils/validation/email";
import { useCallback, useState } from "react";
import SquareImagePickerDialog from "../../components/common/SquareImagePickerDialog";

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

const AntSwitch = styled(Switch)(() => ({
  width: 53,
  height: 28,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 2,
    "&.Mui-checked": {
      transform: "translateX(25px)",
      color: "var(--color-surface)",
      "& + .MuiSwitch-track": {
        backgroundColor: "var(--color-primary)",
        opacity: 1,
      },
    },
  },
  "& .MuiSwitch-thumb": {
    width: 24,
    height: 24,
    borderRadius: 15,
  },
  "& .MuiSwitch-track": {
    borderRadius: 14,
    backgroundColor: "var(--color-black-alpha-25)",
    opacity: 1,
  },
}));

const schema = yup.object({
  companyLogo: yup.mixed().required("Company Logo is required *"),
  applicationName: yup.string().required("Application Name is required *"),
  companyAddress: yup.string().required("Company Address is required *"),
  phone: yup
    .string()
    .matches(/^[0-9+\-\s()]+$/, "Invalid phone number")
    .required("Phone is required *"),
  email: yup
    .string()
    .required("Email is required *")
    .test("email-strict", "Invalid email", (v) => isValidEmailStrict(v)),
  currency: yup.string().required("Currency is required *"),
  language: yup.string().required("Language is required *"),
  isAppUpdateEnabled: yup.boolean(),
});

const GeneralSettings = () => {
  const [logoPickerOpen, setLogoPickerOpen] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      isAppUpdateEnabled: false,
    },
    mode: "onTouched",
  });

  const isAppUpdateEnabled = watch("isAppUpdateEnabled");

  const onSubmit = () => {
    // console.log("Form Submitted:", data);
    // alert('Settings Updated Successfully!');
  };

  const handleLogoPicked = useCallback(
    ({ file, previewUrl }) => {
      if (!file) return;
      setLogoPreview(previewUrl);
      setValue("companyLogo", file, { shouldValidate: true, shouldDirty: true });
    },
    [setValue],
  );

  return (
    <Box>
      <Alert
        severity="warning" // warning use kar rahe hain taaki var(--color-yellow-500) theme mile
        variant="outlined" // filled ki jagah outlined → border dikhega
        icon={false} // agar icon nahi chahiye to hata sakte ho
        sx={{
          mb: 3,
          borderRadius: 1,
          border: "2px solid var(--color-amber-400)", // dark var(--color-yellow-500) border (amber-500)
          backgroundColor: "var(--color-amber-50)", // very light var(--color-yellow-500) (amber-50)
          color: "var(--color-orange-600)", // dark amber text for readability
          boxShadow: "0 2px 8px var(--color-black-alpha-8)",
          "& .MuiAlert-message": { width: "100%" },
          "& .MuiAlertTitle-root": {
            color: "var(--color-orange-600)", // title bhi dark
            fontWeight: 600,
          },
        }}
      >
        <AlertTitle>Under Development</AlertTitle>
        This page is not yet connected to the backend. Submitting the form will
        not save any changes. This is only a frontend UI preview — backend
        integration will be completed soon.
      </Alert>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            General Settings
          </Typography>
        </Box>
      </Box>

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Grid container spacing={3}>
          {/* Company Logo */}
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Company Logo <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Box
              onClick={() => setLogoPickerOpen(true)}
              sx={{
                border: "2px dashed var(--color-neutral-200-alt7)",
                borderRadius: 2,
                p: 2,
                cursor: "pointer",
                backgroundColor: "var(--color-surface)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 58,
              }}
            >
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Company Logo Preview"
                  style={{ height: 42, objectFit: "cover" }}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Click to select & crop (1:1)
                </Typography>
              )}
            </Box>
            {errors.companyLogo && (
              <Typography
                color="error"
                variant="caption"
                display="block"
                mt={1}
              >
                {errors.companyLogo.message}
              </Typography>
            )}
          </Grid>

          {/* Application Name */}
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Application Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              placeholder="Enter Application Name"
              size="small"
              {...register("applicationName")}
              error={!!errors.applicationName}
              helperText={errors.applicationName?.message}
            />
          </Grid>

          {/* Company Address */}
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Company Address <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              placeholder="Enter Company Address"
              size="small"
              {...register("companyAddress")}
              error={!!errors.companyAddress}
              helperText={errors.companyAddress?.message}
            />
          </Grid>

          {/* Phone */}
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Phone <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              placeholder="Enter Phone Number"
              size="small"
              {...register("phone")}
              error={!!errors.phone}
              helperText={errors.phone?.message}
            />
          </Grid>

          {/* Email */}
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Email <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              type="email"
              placeholder="Enter Email"
              size="small"
              {...register("email")}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              type="text"
              placeholder="Enter Name"
              size="small"
              {...register("name")}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
          </Grid>

          {/* Currency - Select */}
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Currency <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth size="small" error={!!errors.currency}>
              <Select
                {...register("currency")}
                defaultValue=""
                renderValue={(selected) => selected || "Select Currency"}
              >
                <MenuItem value="" disabled selected>
                  Select Currency
                </MenuItem>
                <MenuItem value="USD">USD - US Dollar</MenuItem>
                <MenuItem value="INR">INR - Indian Rupee</MenuItem>
                <MenuItem value="EUR">EUR - Euro</MenuItem>
                <MenuItem value="GBP">GBP - British Pound</MenuItem>
                <MenuItem value="AED">AED - UAE Dirham</MenuItem>
              </Select>
              <FormHelperText>{errors.currency?.message}</FormHelperText>
            </FormControl>
          </Grid>

          {/* Language - Select */}
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Language <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth size="small" error={!!errors.language}>
              <Select
                {...register("language")}
                defaultValue=""
                renderValue={(selected) => selected || "Select Language"}
              >
                <MenuItem value="" disabled selected>
                  Select Language
                </MenuItem>
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="hi">हिंदी (Hindi)</MenuItem>
                <MenuItem value="ar">العربية (Arabic)</MenuItem>
                <MenuItem value="es">Español (Spanish)</MenuItem>
              </Select>
              <FormHelperText>{errors.language?.message}</FormHelperText>
            </FormControl>
          </Grid>

          {/* App Update Switch */}
          <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 2 }}>
              <Typography fontWeight={500}>App Update</Typography>
              <AntSwitch
                checked={isAppUpdateEnabled}
                onChange={(e) =>
                  setValue("isAppUpdateEnabled", e.target.checked)
                }
                inputProps={{ "aria-label": "app update switch" }}
              />
            </Box>
          </Grid>
        </Grid>

        <SquareImagePickerDialog
          open={logoPickerOpen}
          onClose={() => setLogoPickerOpen(false)}
          aspect={5 / 2}
          aspectLabel="5:2"
          onPick={({ file, previewUrl }) => {
            handleLogoPicked({ file, previewUrl });
            setLogoPickerOpen(false);
          }}
        />

        {/* Submit Buttons */}
        <Box sx={{ mt: 6, textAlign: "center" }}>
          <PrimaryButton type="submit">Update Settings</PrimaryButton>
          <ExportPdfButton component={Link} to="/dashboard" sx={{ ml: 2 }}>
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>
    </Box>
  );
};

export default GeneralSettings;

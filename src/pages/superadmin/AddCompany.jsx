import { useForm } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { Box, Grid, TextField, Typography, Button, InputLabel, Stack, styled, Select, MenuItem, FormControl, FormHelperText, InputAdornment, IconButton } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import { Link } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useEffect, useState, useCallback } from "react";

import companyService from "../../api/services/company.service";
import { useNavigate } from "react-router-dom";
import useUi from "../../hooks/useUi";
import planService from "../../api/services/plan.service";
import { toastAPI } from "../../services/toastBridge";
import { isValidEmailStrict } from "../../utils/validation/email";
import SquareImagePickerDialog from "../../components/common/SquareImagePickerDialog";
import { getErrorMessage, safeArray } from "../../utils/apiGuards";
import { filterActiveItems, uniqueByKeys } from "../../utils/statusFilters";

const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": {
      color: "var(--color-neutral-200)",
      opacity: 1,
    },

    "&.Mui-disabled": {
      backgroundColor: "var(--color-surface-muted) !important",
      color: "var(--color-text-tertiary) !important",
      WebkitTextFillColor: "var(--color-text-tertiary) !important",
      cursor: "not-allowed !important",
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

    "&.Mui-disabled": {
      backgroundColor: "var(--color-surface-muted) !important",
      "& fieldset": {
        borderColor: "var(--color-neutral-100-alt3) !important",
      },
    },
  },

  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus":
  {
    WebkitTextFillColor: "var(--color-black)",
    WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
    transition: "background-color 5000s ease-in-out 0s",
  },

  "& .MuiInputBase-input.Mui-readOnly": {
    backgroundColor: "var(--color-surface-muted) !important",
    color: "var(--color-text-tertiary) !important",
    cursor: "not-allowed !important",
  },
})

// Yup schema (same as before)
const schema = yup.object({
  companyName: yup
    .string()
    .trim()
    .matches(/^[A-Za-z0-9&.,'\- ]{2,100}$/, "Only letters, numbers, spaces and & . , ' - are allowed (2–100 characters)")
    .required("Company Name is required *"),
  phone: yup
    .string()
    .required("Phone number is required *")
    .matches(/^[6-9]\d{9}$/, "Phone must be 10 digits starting with 6-9 *"),
  address: yup.string().required("Address is required *"),
  country: yup.string().required("Country is required *"),
  firstName: yup
    .string()
    .min(1, "First Name must be at least 1 characters *")
    .required("First Name is required *")
    .transform((v) => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase()),
  lastName: yup
    .string()
    .min(1, "Last Name must be at least 1 characters *")
    .required("Last Name is required *")
    .transform((v) => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase()),
  email: yup
    .string()
    .test("email-strict", "Invalid email address *", (v) => isValidEmailStrict(v))
    .required("Email is required *"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters *")
    .matches(/[A-Z]/, "At least one uppercase letter *")
    .matches(/[a-z]/, "At least one lowercase letter *")
    .matches(/[0-9]/, "At least one digit *")
    .matches(/[!@#$%^&*(),.?":{}|<>]/, "At least one special character *")
    .required("Password is required *"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords do not match *")
    .required("Confirm Password is required *"),
  currency: yup
    .string()
    .required("Currency is required *")
    .transform((v) => v.toUpperCase()),
  workStartTime: yup.string().required("Start Time is required *"),
  workEndTime: yup.string().required("End Time is required *"),
  planName: yup.string().required("Plan Name is required *"),
  planType: yup.string().required("Plan Type is required *"),

  logo: yup
    .mixed()
    .required("Company logo is required *")
    .test(
      "fileType",
      "Only image files are allowed (jpg, jpeg, png)",
      (file) => {
        if (!file) return false;
        return ["image/jpeg", "image/jpg", "image/png"].includes(file?.type);
      },
    ),
  profilePhoto: yup
    .mixed()
    .required("Profile photo is required *")
    .test(
      "fileType",
      "Only image files are allowed (jpg, jpeg, png)",
      (file) => {
        if (!file) return false;
        return ["image/jpeg", "image/jpg", "image/png"].includes(file?.type);
      },
    ),
}).test(
  "valid-working-hours",
  "End time must be greater than start time.",
  (value) => {
    const start = value?.workStartTime;
    const end = value?.workEndTime;

    if (!start || !end) return true;

    return end > start; // important line
  }
)

export default function AddCompany() {
  const navigate = useNavigate();
  const [plansData, setPlansData] = useState([]);
  const [countriesData, setCountryData] = useState([]);
  const [currencyLoading, setCurrencyLoading] = useState(false);

  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [logoPickerOpen, setLogoPickerOpen] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [profilePickerOpen, setProfilePickerOpen] = useState(false);
  const [profilePreview, setProfilePreview] = useState(null);

  const { startLoading, stopLoading } = useUi();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    setError,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      logo: null,
      profilePhoto: null,
    },
  });

  useEffect(() => {
    register("logo");
    register("profilePhoto");
  }, [register]);

  const country = watch("country");
  const currency = watch("currency");

  useEffect(() => {
    if (currency) {
      setValue("currency", currency.toUpperCase(), { shouldValidate: true });
    }
  }, [currency, setValue]);

  const handleLogoPicked = useCallback(
    ({ file, previewUrl }) => {
      if (!file) return;
      setLogoPreview(previewUrl);
      setValue("logo", file, { shouldValidate: true, shouldDirty: true });
    },
    [setValue],
  );

  const handleProfilePicked = useCallback(
    ({ file, previewUrl }) => {
      if (!file) return;
      setProfilePreview(previewUrl);
      setValue("profilePhoto", file, { shouldValidate: true, shouldDirty: true });
    },
    [setValue],
  );

  const onSubmit = async (data) => {
    if (data.workStartTime === data.workEndTime) {
      setError("workStartTime", {
        type: "manual",
        message: "Start time and end time cannot be the same.",
      });
      setError("workEndTime", {
        type: "manual",
        message: "Start time and end time cannot be the same.",
      });
      toastAPI.error("Start time and end time cannot be the same.");
      return;
    }

    const formData = new FormData();

    formData.append("companyName", data.companyName);
    formData.append("phoneNumber", data.phone);
    formData.append("address", data.address);
    formData.append("country", data.country);
    formData.append("currency", data.currency);
    formData.append("plan", data.planName);
    formData.append("workStartTime", data.workStartTime);
    formData.append("workEndTime", data.workEndTime);
    formData.append("planType", data.planType);

    formData.append("firstName", data.firstName);
    formData.append("lastName", data.lastName);
    formData.append("email", data.email);
    formData.append("password", data.password);
    formData.append("confirmPassword", data.confirmPassword);

    if (data.logo) formData.append("logo", data.logo);
    if (data.profilePhoto) formData.append("profilePhoto", data.profilePhoto);

    startLoading();

    try {
      await companyService.createCompany(formData);
      navigate("/companies", { replace: true });
    } catch (error) {
      console.error("Company creation failed:", error);
      toastAPI.error(getErrorMessage(error, "Company creation failed."));
    } finally {
      stopLoading();
    }
  };

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await planService.getPlans();
        setPlansData(
          uniqueByKeys(
            filterActiveItems(safeArray(res?.plans), ["status", "isActive"]),
            ["planId", "_id", "plan"],
          ),
        );
      } catch (err) {
        setPlansData([]);
        toastAPI.error(getErrorMessage(err, "Failed to load plans"));
      }
    };
    fetchPlans();
  }, []);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await companyService.getCountry();
        setCountryData(safeArray(res?.countries));
      } catch (err) {
        setCountryData([]);
        toastAPI.error(getErrorMessage(err, "Failed to load countries"));
      }
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    if (!country) return;

    const fetchCurrency = async () => {
      setCurrencyLoading(true);
      try {
        const res = await companyService.getCurrencyByCountry(country);
        const currencyValue = res?.currency || res?.data?.currency || res?.data;
        if (currencyValue) {
          setValue("currency", currencyValue, { shouldValidate: true });
        }
      } catch (err) {
        toastAPI.error(getErrorMessage(err, "Failed to load currency"));
      } finally {
        setCurrencyLoading(false);
      }
    };

    fetchCurrency();
  }, [country, setValue]);

  // Toggle handlers
  const handleClickShowPassword = () => {
    setShowPassword((show) => !show);
  };

  const handleClickShowConfirmPassword = () => {
    setShowConfirmPassword((show) => !show);
  };

  // Prevent text selection on mouse down (good UX)
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Add New Company
          </Typography>
        </Box>
      </Box>

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        encType="multipart/form-data"
      >
        <Grid container spacing={3}>
          {/* COMPANY SECTION */}
          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Company Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              placeholder="Enter Company Name"
              size="small"
              {...register("companyName")}
              error={!!errors.companyName}
              helperText={errors.companyName?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Address <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              placeholder="Enter Address"
              size="small"
              {...register("address")}
              error={!!errors.address}
              helperText={errors.address?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Country <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth size="small" error={!!errors.country}>
              <Select {...register("country")} defaultValue="">
                <MenuItem value="" disabled>
                  -- Select Country --
                </MenuItem>
                {countriesData.map((c, i) => (
                  <MenuItem key={i} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{errors.country?.message}</FormHelperText>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Currency <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              size="small"
              placeholder="Auto-filled based on country"
              {...register("currency")}
              InputProps={{ readOnly: true }}
              error={!!errors.currency}
              helperText={
                currencyLoading ? "Fetching..." : errors.currency?.message
              }
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Plan Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth size="small" error={!!errors.planName}>
              <Select {...register("planName")} defaultValue="">
                <MenuItem value="" disabled>
                  -- Select Plan Name --
                </MenuItem>
                {plansData.map((p) => (
                  <MenuItem key={p.planId || p.id} value={p.plan}>
                    {p.plan}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{errors.planName?.message}</FormHelperText>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Plan Type <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth size="small" error={!!errors.planType}>
              <Select {...register("planType")} defaultValue="">
                <MenuItem value="" disabled>
                  -- Select Plan Type --
                </MenuItem>
                <MenuItem value="Monthly">Monthly</MenuItem>
                <MenuItem value="Yearly">Yearly</MenuItem>
              </Select>
              <FormHelperText>{errors.planType?.message}</FormHelperText>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Start Time <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              type="time"
              fullWidth
              size="small"
              {...register("workStartTime")}
              error={!!errors.workStartTime}
              helperText={errors.workStartTime?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              End Time <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              type="time"
              fullWidth
              size="small"
              {...register("workEndTime")}
              error={!!errors.workEndTime}
              helperText={errors.workEndTime?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Company Logo <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Box
              onClick={() => setLogoPickerOpen(true)}
              sx={{
                bgcolor: "#f4f4f4",
                border: "2px dashed var(--color-neutral-200-alt7)",
                borderRadius: 2,
                p: 2,
                textAlign: "center",
                cursor: "pointer",
              }}
            >
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Logo Preview"
                  style={{ height: 48, objectFit: "cover" }}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Click to select & crop (1:1)
                </Typography>
              )}
            </Box>
            {errors.logo && (
              <FormHelperText error sx={{ mt: 0.5 }}>
                {errors.logo?.message}
              </FormHelperText>
            )}
          </Grid>

          {/* ADMIN SECTION */}
          <Grid size={{ xs: 12 }} my={3}>
            <Typography variant="h6" fontWeight={600}>
              Add Default Admin
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              First Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              placeholder="Enter First Name"
              size="small"
              {...register("firstName")}
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Last Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              placeholder="Enter Last Name"
              size="small"
              {...register("lastName")}
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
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

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Phone <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              placeholder="Enter 10-digit mobile number"
              size="small"
              inputProps={{ maxLength: 10 }}
              {...register("phone")}
              error={!!errors.phone}
              helperText={errors.phone?.message}
            />
          </Grid>

          {/* Password with show/hide */}
          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Password <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              type={showPassword ? "text" : "password"}
              placeholder="Enter strong password"
              size="small"
              {...register("password")}
              error={!!errors.password}
              helperText={errors.password?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={handleClickShowPassword}
                      onMouseDown={handleMouseDownPassword}
                      edge="end"
                    >
                      {showPassword ? (
                        <VisibilityOff fontSize="small" />
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          {/* Confirm Password with show/hide */}
          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Confirm Password <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter password"
              size="small"
              {...register("confirmPassword")}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle confirm password visibility"
                      onClick={handleClickShowConfirmPassword}
                      onMouseDown={handleMouseDownPassword}
                      edge="end"
                    >
                      {showConfirmPassword ? (
                        <VisibilityOff fontSize="small" />
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Profile Photo <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Box
              onClick={() => setProfilePickerOpen(true)}
              sx={{
                bgcolor: "#f4f4f4",
                border: "2px dashed var(--color-neutral-200-alt7)",
                borderRadius: 2,
                p: 2,
                textAlign: "center",
                cursor: "pointer",
              }}
            >
              {profilePreview ? (
                <img
                  src={profilePreview}
                  alt="Profile Preview"
                  style={{
                    width: 48,
                    height: 48,
                    objectFit: "cover",
                    borderRadius: "50%",
                    display: "inline-block",
                  }}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Click to select & crop (1:1)
                </Typography>
              )}
            </Box>
            {errors.profilePhoto && (
              <FormHelperText error sx={{ mt: 0.5 }}>
                {errors.profilePhoto?.message}
              </FormHelperText>
            )}
          </Grid>
        </Grid>

        <SquareImagePickerDialog
          open={logoPickerOpen}
          onClose={() => setLogoPickerOpen(false)}
          onPick={({ file, previewUrl }) => {
            handleLogoPicked({ file, previewUrl });
            setLogoPickerOpen(false);
          }}
        />

        <SquareImagePickerDialog
          open={profilePickerOpen}
          onClose={() => setProfilePickerOpen(false)}
          enableCamera
          cropShape="round"
          onPick={({ file, previewUrl }) => {
            handleProfilePicked({ file, previewUrl });
            setProfilePickerOpen(false);
          }}
        />

        <Box sx={{ mt: 5, textAlign: "center" }}>
          <PrimaryButton type="submit" startIcon={<AddIcon />}>
            Add Company
          </PrimaryButton>
          <ExportPdfButton component={Link} to="/companies" sx={{ ml: 2 }}>
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>
    </Box>
  );
}

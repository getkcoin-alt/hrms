// src/pages/superadmin/EditCompany.jsx
import { useForm } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import {   Box, Grid, Stack, InputLabel, Select, MenuItem, FormControl, FormHelperText } from "@mui/material";
import { styled } from "@mui/material/styles"; import { TextField } from "@mui/material";
import {
  PrimaryButton,
  ExportPdfButton,
} from "../../components/ui/base/buttons";
import { companyService } from "../../api";
import { useEffect, useState } from "react";
import { toastAPI } from "../../services/toastBridge";

// Custom styled components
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

const CustomSelect = styled(Select)({
  backgroundColor: "var(--color-surface)",
  "& .MuiSelect-select": { color: "var(--color-black)" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-primary)" },
});

// **Updated Schema - sirf 5 fields ke rules**
const schema = yup.object({
  companyName: yup.string().required("Company Name is required"),
  companyAddress: yup.string().required("Company Address is required"),
  country: yup.string().required("Country is required"),
  currency: yup.string().required("Currency is required"),
  workStartTime: yup.string().required("Start Time is required"),
  workEndTime: yup.string().required("End Time is required"),
  status: yup
    .string()
    .required("Status is required")
    .oneOf(["Active", "Inactive"], "Invalid status"),
}).test(
  "different-working-hours",
  "Start time and end time cannot be the same.",
  (value) => {
    const start = value?.workStartTime;
    const end = value?.workEndTime;
    if (!start || !end) return true;
    return start !== end;
  },
);

export default function EditCompanyForm({ initialData, onClose, companyId }) {
  const [countries, setCountries] = useState([]);
  const [currencyLoading, setCurrencyLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      companyName: "",
      companyAddress: "",
      country: "",
      currency: "",
      workStartTime: "",
      workEndTime: "",
      status: "Active",
    },
    mode: "onChange",
  });

  // Watch country for currency auto-fill
  const selectedCountry = watch("country");

  // Reset form with initial data
  useEffect(() => {
    if (initialData) {
      reset({
        companyName: initialData?.companyName || "",
        companyAddress: initialData?.address || "",
        country: initialData?.country || "",
        currency: initialData?.currency || "INR",
        workStartTime: initialData?.workStartTime,
        workEndTime: initialData?.workEndTime,
        status: initialData?.status || "Active",
      });
    }
  }, [initialData, reset]);

  // Load countries list
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await companyService.getCountry();
        if (res?.countries) {
          setCountries(res.countries);
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
      }
    };
    fetchCountries();
  }, []);

  // Auto-fetch currency when country changes (skip if initial value exists)
  useEffect(() => {
    if (!selectedCountry) return;

    if (initialData?.country === selectedCountry && initialData?.currency) {
      return;
    }

    const fetchCurrency = async () => {
      setCurrencyLoading(true);
      try {
        const res = await companyService.getCurrencyByCountry(selectedCountry);
        const currencyValue =
          res?.currency || res?.data?.currency || res?.data || "";

        if (currencyValue) {
          setValue("currency", currencyValue, {
            shouldValidate: true,
            shouldDirty: true,
          });
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
        setCurrencyLoading(false);
      }
    };

    fetchCurrency();
  }, [selectedCountry, setValue, initialData]);

  // Submit handler
  const onSubmit = async (formData) => {
    // console.log('Form Submitted! Data:', formData); // ← Yeh ab dikhega

    const payload = {
      companyName: formData.companyName,
      address: formData.companyAddress,
      country: formData.country,
      currency: formData.currency,
      workStartTime: formData.workStartTime,
      workEndTime: formData.workEndTime,
      status: formData.status,
    };

    // console.log('Sending payload to API:', payload);

    try {
      const response = await companyService.updateCompany(companyId, payload);
      // console.log('API Response:', response);

      if (response?.success) {
        onClose?.();
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          // textarea में Enter → new line
          if (!(e.target instanceof HTMLTextAreaElement)) {
            handleSubmit(onSubmit)(); // manually trigger
            e.preventDefault(); // double submit रोकने के लिए
          }
        }
      }}
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          "&::-webkit-scrollbar": { display: "none" },
          scrollbarWidth: "none",
        }}
      >
        <Grid container spacing={2.5}>
          {/* Company Name */}
          <Grid item size={{ xs: 12 }}>
            <InputLabel pb={2}>
              Company Name: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              size="small"
              {...register("companyName")}
              error={!!errors.companyName}
              helperText={errors.companyName?.message}
            />
          </Grid>

          {/* Company Address */}
          <Grid item size={{ xs: 12 }}>
            <InputLabel pb={2}>
              Company Address: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              size="small"
              {...register("companyAddress")}
              error={!!errors.companyAddress}
              helperText={errors.companyAddress?.message}
            />
          </Grid>

          {/* Country */}
          <Grid item size={{ xs: 12 }}>
            <InputLabel pb={2}>
              Country: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth size="small" error={!!errors.country}>
              <CustomSelect
                {...register("country")}
                value={watch("country") || ""}
              >
                <MenuItem value="" disabled selected>
                  --Select--
                </MenuItem>
                {countries.length > 0 ? (
                  countries.map((countryName) => (
                    <MenuItem key={countryName} value={countryName}>
                      {countryName}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled>Loading countries...</MenuItem>
                )}
              </CustomSelect>
              <FormHelperText>{errors.country?.message}</FormHelperText>
            </FormControl>
          </Grid>

          {/* Currency */}
          <Grid item size={{ xs: 12 }}>
            <InputLabel pb={2}>
              Currency: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              size="small"
              {...register("currency")}
              disabled
              placeholder={
                currencyLoading ? "Fetching..." : "Currency will auto-fill"
              }
              error={!!errors.currency}
              helperText={
                currencyLoading
                  ? "Fetching currency..."
                  : errors.currency?.message
              }
            />
          </Grid>

          <Grid size={{ xs: 12, md: 12 }}>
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

          <Grid size={{ xs: 12, md: 12 }}>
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

          {/* Status */}
          <Grid item size={{ xs: 12 }}>
            <InputLabel pb={2}>
              Status: <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth size="small" error={!!errors.status}>
              <CustomSelect
                {...register("status")}
                value={watch("status") || "Active"}
              >
                <MenuItem value="" disabled selected>
                  --Select Status--
                </MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </CustomSelect>
              <FormHelperText>{errors.status?.message}</FormHelperText>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {/* Buttons */}
      <Stack direction="row" justifyContent="center" spacing={2} pt={4}>
        <PrimaryButton
          type="submit"
          disabled={!isDirty || isSubmitting}
          startIcon={
            isSubmitting ? null : null
          }
        >
          {isSubmitting ? "Updating..." : "Update Company"}
        </PrimaryButton>

        <ExportPdfButton onClick={onClose} disabled={isSubmitting}>
          Cancel
        </ExportPdfButton>
      </Stack>
    </Box>
  );
}

// src/pages/superadmin/AddInvoiceForm.jsx
import { useForm } from "react-hook-form"; import { useState } from "react"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import {   Box, Grid, Stack, InputLabel, Typography, Select, MenuItem, FormHelperText } from "@mui/material";
import { styled } from "@mui/material/styles"; import { TextField } from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import {
  PrimaryButton,
  ExportPdfButton,
} from "../../components/ui/base/buttons";
import { companyService, invoiceService } from "../../api";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
// import dayjs from "dayjs";
// import planService from "../../api/services/plan.service";
// import { toastAPI } from "../../services/toastBridge";
import useSmartFetch from "../../hooks/useSmartFetch";
import FormShimmer from "../../components/common/shimmer/FormShimmer";

// ── Same Custom TextField jo baki inputs mein use ho raha hai ──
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
  "& input:-webkit-autofill": {
    WebkitTextFillColor: "var(--color-black)",
    WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
  },
});

// DatePicker ke liye exact same styling apply karne ke liye
const CustomDatePicker = styled(DatePicker)({
  // Input field ka background var(--color-surface) karo
  "& .MuiInputBase-root": {
    backgroundColor: "var(--color-surface) !important",
  },
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": {
      color: "var(--color-neutral-200)",
      opacity: 1,
    },
  },
  // Border styling (tumhare CustomTextField se match)
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-border-strong) !important",
    borderWidth: "1px",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-border-strong) !important",
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-primary) !important",
    boxShadow: "none",
  },

  // Popup calendar ka background bhi var(--color-surface) (optional lekin achha lagta hai)
  "& .MuiPaper-root": {
    backgroundColor: "var(--color-surface) !important",
  },
});

const CustomSelect = styled(Select)({
  backgroundColor: "var(--color-surface)",
  "& .MuiSelect-select": { color: "var(--color-black)" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-primary)" },
});

const schema = yup.object({
  companyName: yup.string().required("Company Name is required"),
  transactionNumber: yup
  .string()
  .matches(/^[A-Za-z0-9]{10,20}$/, "Invalid Transaction Number")
  .required("Transaction Number is required"),
  // invoiceNumber: yup.string().required("Invoice Number is required"),
  // plan: yup.string().required("Plan is required"),
  // amount: yup
  //   .number()
  //   .typeError("Amount must be a number")
  //   .positive("Amount must be positive")
  //   .required("Amount is required"),
  // payDate: yup
  //   .date()
  //   .nullable()
  //   .required("Pay Date is required")
  //   .typeError("Invalid date format"),
  // lastPayDate: yup
  //   .date()
  //   .nullable()
  //   .required("Last Pay Date is required")
  //   .typeError("Invalid date format")
  //   .min(yup.ref("payDate"), "Last Pay Date must be after Pay Date"),
});

export default function AddInvoiceForm({ onClose }) {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    // setValue,
    // watch,
    reset
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      companyName: "",
      transactionNumber: "",
      // invoiceNumber: "",
      // plan: "",
      // amount: "",
      // payDate: null,
      // lastPayDate: null,
    },
  });

  const handleCancel = () => {
      onClose();
      reset(); // Form reset karo successful submission ke baad
  }

  const onSubmit = async (data) => {
    setLoading(true);

    const payload = {
      companyId: data.companyName,
      // invoiceNumber: data.invoiceNumber.trim(),
      // plan: data.plan,
      transactionNumber: data.transactionNumber.trim(),
      // amount: Number(data.amount),
      // payDate: dayjs(data.payDate).format("YYYY-MM-DD"),
      // lastPayDate: dayjs(data.lastPayDate).format("YYYY-MM-DD"),
    };

    try {
      const response = await invoiceService.createInvoice(payload);

      if (response?.success) {
        // alert("Invoice added successfully!");
        onClose();
        reset(); // Form reset karo successful submission ke baad
      } else {
        // alert(response?.message || "Failed to add invoice");
      }
    } catch (error) {
      console.error("Invoice creation failed:", error);
    //   // alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // const { data: plansResult, loading: plansLoading } = useSmartFetch(
  //   "superadmin-add-invoice-plans",
  //   () => planService.getPlans(),
  //   { select: (response) => response, showBackgroundError: true },
  // );

  const { data: companiesResult, loading: companiesLoading } = useSmartFetch(
    "superadmin-add-invoice-companies",
    () => companyService.getCompanies(),
    { select: (response) => response, showBackgroundError: true },
  );

  // const plansData = plansResult?.plans || [];
  const companyData = companiesResult?.data || [];

  if ((companiesLoading) && !companyData.length) {
    return <Box sx={{ p: 3 }}><FormShimmer fields={6} columns={2} /></Box>;
  }


  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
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
            px: { xs: 2.5, sm: 4 },
            py: 3,
          }}
        >
          <Grid container spacing={2.5}>
            {/* Company Name */}
            {/* <Grid item size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Company Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter Company Name"
                {...register("companyName")}
                error={!!errors.companyName}
                helperText={errors.companyName?.message}
              />
            </Grid> */}

            <Grid item size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Company Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomSelect
                fullWidth
                size="small"
                {...register("companyName")}
              >
                <MenuItem value="" disabled selected>
                  -- Select Company Name --
                </MenuItem>
                {companyData.length > 0 ? (
                  companyData.map((company) => (
                    <MenuItem key={company.companyId} value={company.companyId}>
                      {company.companyName}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem value="none" disabled>
                    Create Company First
                  </MenuItem>
                )}
              </CustomSelect>
              {errors.companyName && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1 }}
                >
                  {errors.companyName.message}
                </Typography>
              )}
            </Grid>

            {/* Invoice Number */}
            {/* <Grid item size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Invoice Number <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="e.g. INV-10009"
                {...register("invoiceNumber")}
                error={!!errors.invoiceNumber}
                helperText={errors.invoiceNumber?.message}
              />
            </Grid> */}

            {/* Plan */}
            {/* <Grid item size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Plan <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomSelect
                fullWidth
                size="small"
                {...register("plan")}
              >
                <MenuItem value="" disabled selected>
                  -- Select Plan Name --
                </MenuItem>
                {plansData.length > 0 ? (
                  plansData.map((plan) => (
                    <MenuItem key={plan.planId} value={plan.plan}>
                      {plan.plan}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem value="none" disabled>
                    Create Plan First
                  </MenuItem>
                )}
              </CustomSelect>
              {errors.plan && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1 }}
                >
                  {errors.plan.message}
                </Typography>
              )}
            </Grid> */}

            {/* Transaction Number */}
            <Grid item size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Transaction Number <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="e.g. TXN98ABCD1234"
                {...register("transactionNumber")}
                error={!!errors.transactionNumber}
                helperText={errors.transactionNumber?.message}
              />
              <FormHelperText variant="caption" sx={{ mt: 0.5 }}>
                Transaction number should be alphanumeric and 10-20 characters long. Example: TXN98ABCD1234
              </FormHelperText>
            </Grid>

            {/* Amount */}
            {/* <Grid item size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Amount <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                type="number"
                placeholder="Enter Amount"
                {...register("amount")}
                error={!!errors.amount}
                helperText={errors.amount?.message}
              />
            </Grid> */}

            {/* Pay Date - Now using styled DatePicker */}
            {/* <Grid item size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Pay Date <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomDatePicker
                value={watch("payDate")}
                onChange={(newValue) => setValue("payDate", newValue)}
                format="DD/MM/YYYY"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: "small",
                    error: !!errors.payDate,
                    helperText: errors.payDate?.message,
                    placeholder: "DD/MM/YYYY",
                    InputProps: {
                      sx: {
                        backgroundColor: "var(--color-surface)", // double safety
                      },
                    },
                  },
                }}
                slots={{
                  openPickerIcon: CalendarTodayIcon,
                }}
              />
            </Grid> */}

            {/* Last Pay Date */}
            {/* <Grid item size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Last Pay Date <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomDatePicker
                value={watch("lastPayDate")}
                onChange={(newValue) => setValue("lastPayDate", newValue)}
                minDate={watch("payDate")}
                format="DD/MM/YYYY"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: "small",
                    error: !!errors.lastPayDate,
                    helperText: errors.lastPayDate?.message,
                    placeholder: "DD/MM/YYYY",
                    InputProps: {
                      sx: {
                        backgroundColor: "var(--color-surface)", // double safety
                      },
                    },
                  },
                }}
                slots={{
                  openPickerIcon: CalendarTodayIcon,
                }}
              />
            </Grid> */}
          </Grid>
        </Box>

        <Stack
          direction="row"
          justifyContent="center"
          spacing={2}
          sx={{ pt: 4, pb: 3, px: 3, borderTop: "1px solid var(--color-border)" }}
        >
          <PrimaryButton
            type="submit"
            disabled={isSubmitting || loading}
            startIcon={
              loading && null
            }
          >
            {loading ? "Adding..." : "Add Invoice"}
          </PrimaryButton>

          <ExportPdfButton onClick={handleCancel} disabled={loading}>
            Cancel
          </ExportPdfButton>
        </Stack>
      </Box>
    </LocalizationProvider>
  );
}

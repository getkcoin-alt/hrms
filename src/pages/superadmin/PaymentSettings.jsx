import { InputLabel, Typography, Box, Grid, Switch, FormControl, FormHelperText, Alert, AlertTitle } from "@mui/material";
import { useForm } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { styled } from "@mui/material/styles"; import { TextField } from "@mui/material";
import {
  PrimaryButton,
  ExportPdfButton,
} from "../../components/ui/base/buttons";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import { Link } from "react-router-dom";

// Custom TextField styling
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
      "& + .MuiSwitch-track": { backgroundColor: "var(--color-primary)", opacity: 1 },
    },
  },
  "& .MuiSwitch-thumb": { width: 24, height: 24, borderRadius: 15 },
  "& .MuiSwitch-track": {
    borderRadius: 14,
    backgroundColor: "var(--color-black-alpha-25)",
    opacity: 1,
  },
}));

const schema = yup.object({
  stripePublishableKey: yup.string().required("Publishable Key is required"),
  stripeSecretKey: yup.string().required("Secret Key is required"),
  stripeWebhookSecret: yup.string().required("Webhook Secret is required"),
  stripeStatus: yup.boolean(),

  paypalClientId: yup.string().required("Paypal Client Id is required"),
  paypalSecretKey: yup.string().required("Paypal Secret key is required"),
  paypalEnvironment: yup.string().required("Environment is required"),
  paypalStatus: yup.boolean(),
});

const PaymentSettings = () => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      stripeStatus: true,
      paypalStatus: true,
      paypalEnvironment: "Sandbox",
    },
  });

  const stripeStatus = watch("stripeStatus");
  const paypalStatus = watch("paypalStatus");

  const onSubmit = () => {
    // console.log("Payment Settings Submitted:", data);
    // alert('Payment settings updated successfully!');
  };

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
            Payment Settings
          </Typography>
        </Box>
      </Box>

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* ==================== Add Stripe Details ==================== */}
        <Box mb={4}>
          <Box sx={{ backgroundColor: "var(--color-blue-alpha-10)", px: 2, py: 1.5, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} color="var(--color-primary)">
              Add Stripe Details
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {/* Publishable Key */}
            <Grid size={{ xs: 12, sm: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Publishable Key{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>{" "}
                </span>{" "}
                <Typography
                  component="span"
                  color="primary"
                  sx={{ cursor: "pointer" }}
                >
                  (Generate)
                </Typography>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Stripe Key"
                {...register("stripePublishableKey")}
                error={!!errors.stripePublishableKey}
                helperText={errors.stripePublishableKey?.message}
              />
            </Grid>

            {/* Secret Key */}
            <Grid size={{ xs: 12, sm: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Stripe Secret{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>{" "}
                </span>{" "}
                <Typography
                  component="span"
                  color="primary"
                  sx={{ cursor: "pointer" }}
                >
                  (Generate)
                </Typography>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Stripe Secret"
                {...register("stripeSecretKey")}
                error={!!errors.stripeSecretKey}
                helperText={errors.stripeSecretKey?.message}
              />
            </Grid>

            {/* Webhook Secret */}
            <Grid size={{ xs: 12, sm: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Stripe Webhook Secret{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>{" "}
                </span>{" "}
                <Typography
                  component="span"
                  color="primary"
                  sx={{ cursor: "pointer" }}
                >
                  (Generate)
                </Typography>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Stripe Webhook Secret"
                {...register("stripeWebhookSecret")}
                error={!!errors.stripeWebhookSecret}
                helperText={errors.stripeWebhookSecret?.message}
              />
            </Grid>

            {/* Stripe Status Switch */}
            <Grid size={{ xs: 12, sm: 12, md: 6 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  height: "100%",
                }}
              >
                <Typography sx={{ mr: 2 }}>Stripe Status</Typography>
                <AntSwitch
                  checked={stripeStatus}
                  onChange={(e) => setValue("stripeStatus", e.target.checked)}
                />
              </Box>
            </Grid>
          </Grid>

          <Box sx={{ mt: 2, ml: 1 }}>
            <Typography
              variant="body2"
              component="ul"
              sx={{ pl: 2, color: "var(--color-neutral-600-alt3)" }}
            >
              <li>
                Visit{" "}
                <Typography
                  component="span"
                  color="primary"
                  sx={{ cursor: "pointer" }}
                >
                  Generate
                </Typography>{" "}
                Add end point as{" "}
                <code>https://hrm-saas.froid.works/save-invoices</code> and
                enter the webhook key generated
              </li>
              <li>
                Select event invoice.payment_failed and
                invoice.payment_succeeded while creating webhook.
              </li>
            </Typography>
          </Box>
        </Box>

        {/* ==================== Add Paypal Details ==================== */}
        <Box>
          <Box sx={{ backgroundColor: "var(--color-blue-alpha-10)", px: 2, py: 1.5, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} color="var(--color-primary)">
              Add Paypal Details
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {/* Client ID */}
            <Grid size={{ xs: 12, sm: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Paypal Client Id <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>{" "}
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Stripe Key"
                {...register("paypalClientId")}
                error={!!errors.paypalClientId}
                helperText={errors.paypalClientId?.message}
              />
            </Grid>

            {/* Secret Key */}
            <Grid size={{ xs: 12, sm: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Paypal Secret key <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>{" "}
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Secret Key"
                {...register("paypalSecretKey")}
                error={!!errors.paypalSecretKey}
                helperText={errors.paypalSecretKey?.message}
              />
            </Grid>

            {/* Environment */}
            <Grid size={{ xs: 12, sm: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Select Environment <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>{" "}
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                value="Sandbox"
                disabled
                {...register("paypalEnvironment")}
              />
            </Grid>

            {/* Paypal Status Switch */}
            <Grid size={{ xs: 12, sm: 12, md: 6 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  height: "100%",
                }}
              >
                <Typography sx={{ mr: 2 }}>Paypal Status</Typography>
                <AntSwitch
                  checked={paypalStatus}
                  onChange={(e) => setValue("paypalStatus", e.target.checked)}
                />
              </Box>
            </Grid>

            {/* Webhook URL Info */}
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                <code>https://hrm-saas.froid.works/verify-billing-ipn</code>
                <br />
                <em color="var(--color-neutral-200-alt3)">
                  (Add this webhook url on your paypal app settings.)
                </em>
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Submit Buttons */}
        <Box sx={{ mt: 5, textAlign: "center" }}>
          <PrimaryButton type="submit">Update</PrimaryButton>
          <ExportPdfButton component={Link} to="/dashboard" sx={{ ml: 2 }}>
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>
    </Box>
  );
};

export default PaymentSettings;

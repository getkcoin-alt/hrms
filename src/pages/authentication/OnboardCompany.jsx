

// import { yupResolver } from "@hookform/resolvers/yup";
// import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
// import ContentPasteRoundedIcon from "@mui/icons-material/ContentPasteRounded";
// import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
// import LockRoundedIcon from "@mui/icons-material/LockRounded";
// import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
// import WestRoundedIcon from "@mui/icons-material/WestRounded";
// import Visibility from "@mui/icons-material/Visibility";
// import VisibilityOff from "@mui/icons-material/VisibilityOff";
// import {
//   Alert,
//   Backdrop,
//   Box,
//   Button,
//   CircularProgress,
//   Dialog,
//   DialogActions,
//   DialogContent,
//   DialogTitle,
//   Divider,
//   Fade,
//   FormControl,
//   FormHelperText,
//   IconButton,
//   InputAdornment,
//   MenuItem,
//   Paper,
//   Portal,
//   Stack,
//   TextField,
//   Tooltip,
//   Typography,
//   Zoom,
//   Grid,
//   styled,
// } from "@mui/material";
// import axios from "axios";
// import { useEffect, useMemo, useRef, useState } from "react";
// import { Controller, useForm, useWatch } from "react-hook-form";
// import { useNavigate } from "react-router-dom";
// import * as yup from "yup";
// import { isValidEmailStrict } from "../../utils/validation/email";
// import { API_BASE_URL } from "../../api/endpoints";
// import SquareImagePickerDialog from "../../components/common/SquareImagePickerDialog";
// import { filterActiveItems, uniqueByKeys } from "../../utils/statusFilters";
// import { useAuth } from "../../hooks/useAuth";
// import { useSubscription } from "../../hooks/useSubscription";
// import authService from "../../api/services/auth.service";

// const CustomTextField = styled(TextField)({
//   "& .MuiInputBase-input": {
//     color: "var(--color-black) !important",
//     backgroundColor: "var(--color-surface) !important",
//     "&::placeholder": {
//       color: "var(--color-neutral-200)",
//       opacity: 1,
//     },

//     "&.Mui-disabled": {
//       backgroundColor: "var(--color-surface-muted) !important",
//       color: "var(--color-text-tertiary) !important",
//       WebkitTextFillColor: "var(--color-text-tertiary) !important",
//       cursor: "not-allowed !important",
//     },
//   },

//   "& .MuiOutlinedInput-root": {
//     "& fieldset": {
//       borderColor: "var(--color-border-strong)",
//       borderWidth: "1px",
//     },
//     "&:hover fieldset": {
//       borderColor: "var(--color-black)",
//     },
//     "&.Mui-focused fieldset": {
//       borderColor: "var(--color-primary)",
//       borderWidth: "1px",
//       boxShadow: "none",
//     },

//     "&.Mui-disabled": {
//       backgroundColor: "var(--color-surface-muted) !important",
//       "& fieldset": {
//         borderColor: "var(--color-neutral-100-alt3) !important",
//       },
//     },
//   },

//   "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus":
//   {
//     WebkitTextFillColor: "var(--color-black)",
//     WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
//     transition: "background-color 5000s ease-in-out 0s",
//   },

//   "& .MuiInputBase-input.Mui-readOnly": {
//     backgroundColor: "var(--color-surface-muted) !important",
//     color: "var(--color-text-tertiary) !important",
//     cursor: "not-allowed !important",
//   },
// });

// const FILE_MAX_BYTES = 5 * 1024 * 1024; // 5MB
// const OTP_LENGTH = 6;

// const onboardingSchema = yup
//   .object({
//     companyName: yup.string().trim().required("Company name is required"),
//     phoneNumber: yup
//       .string()
//       .trim()
//       .required("Phone number is required")
//       .matches(
//         /^[6-9]\d{9}$/,
//         "Phone number must start with 6-9 and contain exactly 10 digits"
//       ),
//     address: yup.string().trim().required("Address is required"),
//     country: yup.string().trim().required("Country is required"),
//     firstName: yup.string().trim().required("First name is required"),
//     lastName: yup.string().trim().required("Last name is required"),
//     email: yup
//       .string()
//       .trim()
//       .test("email-strict", "Invalid email address", (v) => isValidEmailStrict(v))
//       .required("Email is required"),
//     password: yup
//       .string()
//       .required("Password is required")
//       .min(6, "Password must be at least 6 characters"),
//     confirmPassword: yup
//       .string()
//       .required("Confirm password is required")
//       .oneOf([yup.ref("password")], "Passwords do not match"),
//     currency: yup.string().trim().required("Currency is required"),
//     plan: yup.string().trim().required("Plan is required"),
//     planType: yup.string().trim().required("Plan type is required"),
//     logo: yup
//       .mixed()
//       .required("Logo is required")
//       .test("fileSize", "Logo must be under 5MB", (file) => {
//         if (!file) return true;
//         return file.size <= FILE_MAX_BYTES;
//       })
//       .test("fileType", "Logo must be a JPG/JPEG/PNG image", (file) => {
//         if (!file) return true;
//         return ["image/jpeg", "image/jpg", "image/png"].includes(file.type);
//       }),
//     profilePhoto: yup
//       .mixed()
//       .required("Profile photo is required")
//       .test("fileSize", "Profile photo must be under 5MB", (file) => {
//         if (!file) return true;
//         return file.size <= FILE_MAX_BYTES;
//       })
//       .test("fileType", "Profile photo must be a JPG/JPEG/PNG image", (file) => {
//         if (!file) return true;
//         return ["image/jpeg", "image/jpg", "image/png"].includes(file.type);
//       }),
//     workStartTime: yup.string().required("Work start time is required"),
//     workEndTime: yup.string().required("Work end time is required"),
//   })
//   // .test(
//   //   "different-work-times",
//   //   "Start time and end time cannot be the same.",
//   //   (value) => {
//   //     const start = value?.workStartTime;
//   //     const end = value?.workEndTime;
//   //     if (!start || !end) return true;
//   //     return start !== end;
//   //   },
//   // );
//   .test(
//     "valid-work-time",
//     "End time must be later than start time",
//     (value) => {
//       const start = value?.workStartTime;
//       const end = value?.workEndTime;

//       if (!start || !end) return true;

//       // Convert HH:mm → minutes
//       const [startHour, startMinute] = start.split(":").map(Number);
//       const [endHour, endMinute] = end.split(":").map(Number);

//       const startMinutes = startHour * 60 + startMinute;
//       const endMinutes = endHour * 60 + endMinute;

//       return endMinutes > startMinutes;
//     }
//   );
// function getApiErrorMessage(error) {
//   return (
//     error?.response?.data?.message ||
//     error?.response?.data?.error ||
//     error?.message ||
//     "Something went wrong"
//   );
// }

// function getUniqueMessagesFromYupError(err) {
//   const messages = [];
//   if (!err) return messages;

//   const inner = Array.isArray(err.inner) ? err.inner : [];
//   if (inner.length === 0 && err.message) return [err.message];

//   const seen = new Set();
//   for (const e of inner) {
//     const msg = e?.message;
//     if (!msg || seen.has(msg)) continue;
//     seen.add(msg);
//     messages.push(msg);
//   }
//   return messages;
// }

// function formatBytes(bytes) {
//   if (!Number.isFinite(bytes)) return "";
//   const kb = bytes / 1024;
//   if (kb < 1024) return `${Math.round(kb)} KB`;
//   const mb = kb / 1024;
//   return `${mb.toFixed(2)} MB`;
// }

// export default function OnboardCompany() {
//   const { login } = useAuth();
//   const { refreshFeatures } = useSubscription();
//   const navigate = useNavigate();
//   const [isExistingUser, setIsExistingUser] = useState(false);
//   const API_ROOT = useMemo(() => API_BASE_URL.replace(/\/api\/?$/, ""), []);
//   const publicApi = useMemo(() => {
//     return axios.create({
//       baseURL: API_ROOT,
//       timeout: 30000,
//     });
//   }, [API_ROOT]);

//   const lookupApi = useMemo(() => {
//     return axios.create({
//       baseURL: API_ROOT,
//       timeout: 30000,
//     });
//   }, [API_ROOT]);

//   const redirectTimeoutRef = useRef(null);

//   const [otpOpen, setOtpOpen] = useState(true);
//   const [otpVerified, setOtpVerified] = useState(false);
//   const [tempToken, setTempToken] = useState("");
//   const [otpEmail, setOtpEmail] = useState("");
//   const [otpStage, setOtpStage] = useState("email"); // email | otp | verified
//   const [otpDigits, setOtpDigits] = useState(() =>
//     Array.from({ length: OTP_LENGTH }, () => ""),
//   );
//   const [otpSending, setOtpSending] = useState(false);
//   const [otpVerifying, setOtpVerifying] = useState(false);
//   const [otpError, setOtpError] = useState("");
//   const otpRefs = useRef([]);

//   const [countries, setCountries] = useState([]);
//   const [plans, setPlans] = useState([]);
//   const [lookupError, setLookupError] = useState("");
//   const [currencyLoading, setCurrencyLoading] = useState(false);
//   const [introIn, setIntroIn] = useState(false);
//   const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [logoPickerOpen, setLogoPickerOpen] = useState(false);
//   const [profilePhotoPickerOpen, setProfilePhotoPickerOpen] = useState(false);

//   const [submitDialog, setSubmitDialog] = useState({
//     open: false,
//     stage: "idle", // idle | submitting | success | error
//     message: "",
//   });
//   const [submitError, setSubmitError] = useState("");

//   const {
//     control,
//     register,
//     handleSubmit,
//     setValue,
//     formState: { errors, touchedFields, submitCount, isSubmitting, isDirty },
//   } = useForm({
//     resolver: yupResolver(onboardingSchema),
//     mode: "onChange",
//     defaultValues: {
//       companyName: "",
//       phoneNumber: "",
//       address: "",
//       country: "",
//       currency: "",
//       firstName: "",
//       lastName: "",
//       email: "",
//       password: "",
//       confirmPassword: "",
//       // plan: "",
//       // planType: "",
//       // default free plan
//       plan: "free",
//       planType: "Monthly",
//       logo: null,
//       profilePhoto: null,
//       workStartTime: "",
//       workEndTime: "",
//     },
//   });

//   const formValues = useWatch({ control });
//   const otpCode = useMemo(() => otpDigits.join(""), [otpDigits]);
//   const otpEmailValid = useMemo(() => isValidEmailStrict(otpEmail), [otpEmail]);

//   const disabledReasons = useMemo(() => {
//     const values = formValues || {};

//     const reasons = [];
//     if (!otpVerified) reasons.push("Please verify your email first");

//     try {
//       onboardingSchema.validateSync(values, { abortEarly: false });
//     } catch (err) {
//       reasons.push(...getUniqueMessagesFromYupError(err));
//     }

//     return reasons;
//   }, [formValues, otpVerified]);

//   const canSubmit =
//     otpVerified && disabledReasons.length === 0 && !isSubmitting;
//   const submitDisabled = !canSubmit;
//   const showDisabledTooltip = submitDisabled && disabledReasons.length > 0;

//   const showFieldError = (name) =>
//     touchedFields?.[name] || submitCount > 0 ? errors?.[name]?.message : "";

//   useEffect(() => {
//     if (!otpEmail) return;
//     setValue("email", otpEmail.trim(), { shouldValidate: true });
//   }, [otpEmail, setValue]);

//   useEffect(() => {
//     const t = setTimeout(() => setIntroIn(true), 40);
//     return () => clearTimeout(t);
//   }, []);

//   const handleGoBack = () => {
//     if (!isDirty) {
//       navigate("/", { replace: true });
//       return;
//     }
//     setLeaveDialogOpen(true);
//   };

//   const confirmLeave = () => {
//     setLeaveDialogOpen(false);
//     navigate("/", { replace: true });
//   };

//   const cancelLeave = () => setLeaveDialogOpen(false);

//   useEffect(() => {
//     if (!tempToken) return;

//     let ignore = false;
//     const fetchLookups = async () => {
//       setLookupError("");
//       try {
//         const [countriesRes, plansRes] = await Promise.all([
//           lookupApi.get("/api/superadmin/companies/country", {
//             headers: { Authorization: `Bearer ${tempToken}` },
//           }),
//           lookupApi.get("/api/superadmin/subscriptionPlan/getAllPlans", {
//             headers: { Authorization: `Bearer ${tempToken}` },
//           }),
//         ]);

//         if (ignore) return;
//         setCountries(countriesRes?.data?.countries || []);
//         setPlans(
//           uniqueByKeys(
//             filterActiveItems(plansRes?.data?.plans || [], ["status", "isActive"]),
//             ["planId", "_id", "plan"],
//           ),
//         );
//       } catch (err) {
//         if (ignore) return;
//         setLookupError(getApiErrorMessage(err));

//         // Required fallback (edge-case safe)
//         setCountries(["India"]);
//         setValue("country", "India", { shouldValidate: true });
//         setValue("currency", "INR", { shouldValidate: true });
//       }
//     };
//     fetchLookups();
//     return () => {
//       ignore = true;
//     };
//   }, [lookupApi, setValue, tempToken]);

//   const country = formValues?.country;
//   useEffect(() => {
//     if (!country || !tempToken) return;

//     let ignore = false;
//     const fetchCurrency = async () => {
//       setCurrencyLoading(true);
//       try {
//         const res = await lookupApi.get(
//           `/api/superadmin/companies/country/currency/${encodeURIComponent(country)}`,
//           { headers: { Authorization: `Bearer ${tempToken}` } },
//         );
//         if (ignore) return;
//         const currencyValue =
//           res?.data?.currency || res?.data?.data?.currency || res?.data?.data;
//         if (currencyValue) {
//           setValue("currency", String(currencyValue).toUpperCase(), {
//             shouldValidate: true,
//           });
//         }
//       } catch {
//         if (!ignore && country === "India") {
//           setValue("currency", "INR", { shouldValidate: true });
//         }
//       } finally {
//         if (!ignore) setCurrencyLoading(false);
//       }
//     };

//     fetchCurrency();
//     return () => {
//       ignore = true;
//     };
//   }, [country, lookupApi, setValue, tempToken]);

//   useEffect(() => {
//     return () => {
//       if (redirectTimeoutRef.current) {
//         clearTimeout(redirectTimeoutRef.current);
//         redirectTimeoutRef.current = null;
//       }
//     };
//   }, []);

//   const sendOtp = async () => {
//     if (!otpEmailValid || otpSending) return;
//     setOtpError("");
//     setIsExistingUser(false);
//     setOtpSending(true);
//     try {
//       await publicApi.post("/api/auth/send-signup-otp", {
//         email: otpEmail.trim(),
//       });
//       setOtpStage("otp");
//       setOtpDigits(Array.from({ length: OTP_LENGTH }, () => ""));
//       setTimeout(() => otpRefs.current?.[0]?.focus?.(), 50);
//     } catch (err) {
//       const errMsg = getApiErrorMessage(err);
//       // If email already exists, switch to login OTP flow
//       if (errMsg?.toLowerCase().includes("already registered") || errMsg?.toLowerCase().includes("already exists")) {
//         try {
//           await authService.sendLoginOTP({ email: otpEmail.trim() });
//           setIsExistingUser(true);
//           setOtpStage("otp");
//           setOtpDigits(Array.from({ length: OTP_LENGTH }, () => ""));
//           setTimeout(() => otpRefs.current?.[0]?.focus?.(), 50);
//         } catch (loginErr) {
//           setOtpError(getApiErrorMessage(loginErr) || "Failed to send login OTP");
//         }
//       } else {
//         setOtpError(errMsg);
//       }
//     } finally {
//       setOtpSending(false);
//     }
//   };

//   const verifyOtp = async () => {
//     if (otpCode.length !== OTP_LENGTH || otpVerifying) return;
//     setOtpError("");
//     setOtpVerifying(true);
//     try {
//       if (isExistingUser) {
//         // ── Existing user: verify login OTP and redirect to dashboard ──
//         const res = await authService.verifyLoginOTP({
//           email: otpEmail.trim(),
//           otp: otpCode,
//         });

//         if (!res?.success || !res?.token) {
//           throw new Error(res?.message || "Login verification failed");
//         }

//         const token = res.token;
//         const user = res.user || {};
//         const userRole = user.role || "admin";

//         login(token, userRole);
//         refreshFeatures();
//         navigate("/dashboard", { replace: true });
//         return;
//       }

//       // ── New user: verify signup OTP and proceed to onboarding ──
//       const res = await publicApi.post("/api/auth/verify-signup-otp", {
//         email: otpEmail.trim(),
//         otp: otpCode,
//       });
//       const token = res?.data?.tempToken;
//       if (token) {
//         setTempToken(token);
//       } else {
//         setLookupError(
//           "Unable to fetch temp token. Using fallback country/currency.",
//         );
//         setCountries(["India"]);
//         setPlans([
//           { id: "basic", plan: "Basic" },
//           { id: "pro", plan: "Pro" },
//           { id: "enterprise", plan: "Enterprise" },
//         ]);
//         setValue("country", "India", { shouldValidate: true });
//         setValue("currency", "INR", { shouldValidate: true });
//       }
//       setOtpStage("verified");
//       setTimeout(() => {
//         setOtpVerified(true);
//         setOtpOpen(false);
//       }, 650);
//     } catch (err) {
//       setOtpError(getApiErrorMessage(err));
//     } finally {
//       setOtpVerifying(false);
//     }
//   };

//   const handleOtpChange = (index, nextValue) => {
//     const digit = String(nextValue || "")
//       .replace(/\D/g, "")
//       .slice(-1);
//     setOtpDigits((prev) => {
//       const copy = [...prev];
//       copy[index] = digit;
//       return copy;
//     });
//     if (digit && index < OTP_LENGTH - 1) {
//       otpRefs.current?.[index + 1]?.focus?.();
//     }
//   };

//   const handleOtpKeyDown = (index, e) => {
//     if (e.key !== "Backspace") return;
//     if (otpDigits[index]) return;
//     if (index > 0) otpRefs.current?.[index - 1]?.focus?.();
//   };

//   const handleOtpPaste = (e) => {
//     const text = e.clipboardData?.getData?.("text") || "";
//     const digits = text.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
//     if (digits.length === 0) return;
//     e.preventDefault();
//     setOtpDigits((prev) => {
//       const copy = [...prev];
//       for (let i = 0; i < OTP_LENGTH; i += 1) {
//         copy[i] = digits[i] || "";
//       }
//       return copy;
//     });
//     const focusIndex = Math.min(digits.length, OTP_LENGTH - 1);
//     setTimeout(() => otpRefs.current?.[focusIndex]?.focus?.(), 50);
//   };

//   const onSubmit = async (data) => {
//     if (data.workStartTime === data.workEndTime) {
//       const msg = "Start time and end time cannot be the same.";
//       setSubmitError(msg);
//       setSubmitDialog({ open: true, stage: "error", message: msg });
//       return;
//     }

//     setSubmitError("");
//     setSubmitDialog({
//       open: true,
//       stage: "submitting",
//       message: "Company onboarding in progress...",
//     });

//     const formData = new FormData();
//     formData.append("companyName", data.companyName);
//     formData.append("phoneNumber", data.phoneNumber);
//     formData.append("address", data.address);
//     formData.append("country", data.country);
//     formData.append("currency", data.currency);
//     formData.append("plan", data.plan);
//     formData.append("planType", data.planType);
//     formData.append("workStartTime", data.workStartTime);
//     formData.append("workEndTime", data.workEndTime);

//     formData.append("firstName", data.firstName);
//     formData.append("lastName", data.lastName);
//     formData.append("email", data.email);
//     formData.append("password", data.password);
//     formData.append("confirmPassword", data.confirmPassword);

//     if (data.logo) formData.append("logo", data.logo);
//     if (data.profilePhoto) formData.append("profilePhoto", data.profilePhoto);

//     try {
//       // await publicApi.post(
//       //   "/api/superadmin/companies/registerCompany",
//       //   formData,
//       //   {
//       //     headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${tempToken}` },
//       //   },
//       // );
//       // setSubmitDialog({
//       //   open: true,
//       //   stage: "success",
//       //   message: "Onboarded successfully! Redirecting to login...",
//       // });

//       // if (redirectTimeoutRef.current) clearTimeout(redirectTimeoutRef.current);
//       // redirectTimeoutRef.current = setTimeout(() => {
//       //   navigate("/", { replace: true });
//       // }, 2500);
//       // register company
//       // register company
//       await publicApi.post(
//         "/api/superadmin/companies/registerCompany",
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//             Authorization: `Bearer ${tempToken}`,
//           },
//         },
//       );

//       // LOGIN USING EXISTING AUTH SERVICE
//       const result = await authService.login({
//         email: data.email.trim(),
//         password: data.password.trim(),
//       });

//       if (!result?.success) {
//         throw new Error(result?.message || "Auto login failed");
//       }

//       const token = result?.token;
//       const user = result?.user || result?.data?.user || {};

//       // FORCE ADMIN ROLE
//       const userRole = "admin";

//       login(token, userRole);

//       setSubmitDialog({
//         open: true,
//         stage: "success",
//         message: "Onboarded successfully! Redirecting...",
//       });

//       setTimeout(() => {
//         navigate("/subscription", { replace: true });
//       }, 1200);
//     } catch (err) {
//       const msg = getApiErrorMessage(err);
//       setSubmitError(msg);
//       setSubmitDialog({ open: true, stage: "error", message: msg });
//     }
//   };

//   const handleMouseDownPassword = (event) => {
//     event.preventDefault();
//   };

//   return (
//     <Box
//       sx={{
//         minHeight: "100vh",
//         position: "relative",
//         overflow: "hidden",
//         py: { xs: 4, md: 6 },
//         px: { xs: 2, md: 3 },
//         background:
//           "radial-gradient(1200px 800px at 15% 20%, rgba(33,150,243,0.16) 0%, rgba(33,150,243,0.02) 55%), radial-gradient(1000px 700px at 85% 15%, rgba(156,39,176,0.14) 0%, rgba(156,39,176,0.02) 55%), radial-gradient(900px 700px at 50% 90%, rgba(255,193,7,0.12) 0%, rgba(255,193,7,0.02) 55%), linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(248,250,252,1) 100%)",
//       }}
//     >
//       <Portal>
//         <Button
//           onClick={handleGoBack}
//           variant="contained"
//           startIcon={<WestRoundedIcon />}
//           sx={{
//             position: "fixed",
//             right: 24,
//             bottom: 24,
//             zIndex: (theme) => theme.zIndex.modal + 200,
//             borderRadius: 999,
//             px: 2.25,
//             py: 1.15,
//             textTransform: "none",
//             fontWeight: 900,
//             color: "white",
//             background:
//               "linear-gradient(135deg, rgba(30,136,229,1) 0%, rgba(123,31,162,1) 100%)",
//             boxShadow: "0 18px 55px rgba(33,150,243,0.30)",
//             transition:
//               "transform 180ms ease, box-shadow 180ms ease, filter 180ms ease",
//             "&:hover": {
//               transform: "scale(1.05)",
//               filter: "brightness(1.04)",
//               boxShadow: "0 24px 70px rgba(123,31,162,0.35)",
//             },
//           }}
//         >
//           Go Back to Login
//         </Button>
//       </Portal>

//       <Dialog
//         open={otpOpen}
//         fullWidth
//         maxWidth="sm"
//         disableEscapeKeyDown
//         onClose={() => {
//           // Mandatory OTP modal: do not allow close until verified
//         }}
//         slots={{ backdrop: Backdrop }}
//         slotProps={{
//           backdrop: {
//             sx: {
//               backgroundColor: "rgba(10, 15, 25, 0.55)",
//               backdropFilter: "blur(10px)",
//             },
//           },
//         }}
//         TransitionComponent={Zoom}
//       >
//         <DialogTitle sx={{ pb: 1 }}>
//           <Stack direction="row" alignItems="center" spacing={1.5}>
//             <Box
//               sx={{
//                 width: 44,
//                 height: 44,
//                 borderRadius: 2.5,
//                 display: "grid",
//                 placeItems: "center",
//                 background:
//                   "linear-gradient(135deg, rgba(33,150,243,0.20), rgba(156,39,176,0.18))",
//                 border: "1px solid rgba(0,0,0,0.06)",
//               }}
//             >
//               <LockRoundedIcon fontSize="small" />
//             </Box>
//             <Box>
//               <Typography variant="h6" fontWeight={700} lineHeight={1.15}>
//                 Verify your email
//               </Typography>
//               <Typography variant="body2" color="text.secondary">
//                 We’ll send a one-time password (OTP) to continue.
//               </Typography>
//             </Box>
//           </Stack>
//         </DialogTitle>
//         <DialogContent>
//           <Stack spacing={2.25} mt={4}>
//             <CustomTextField
//               fullWidth
//               label="Email"
//               value={otpEmail}
//               onChange={(e) => {
//                 if (otpStage !== "email") return;
//                 setOtpEmail(e.target.value);
//               }}
//               disabled={otpStage !== "email" || otpSending || otpVerifying}
//               InputProps={{
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <MailOutlineRoundedIcon fontSize="small" />
//                   </InputAdornment>
//                 ),
//               }}
//               helperText={
//                 otpStage === "email" && otpEmail.length > 0 && !otpEmailValid
//                   ? "Enter a valid email address"
//                   : " "
//               }
//             />

//             <Fade in={otpStage !== "email"} unmountOnExit>
//               <Box onPaste={handleOtpPaste}>
//                 <Stack
//                   direction="row"
//                   alignItems="center"
//                   justifyContent="space-between"
//                 >
//                   <Typography variant="subtitle2" fontWeight={700}>
//                     Enter OTP
//                   </Typography>
//                   <Button
//                     size="small"
//                     startIcon={<ContentPasteRoundedIcon fontSize="small" />}
//                     onClick={async () => {
//                       try {
//                         const text = await navigator.clipboard.readText();
//                         const digits = String(text || "")
//                           .replace(/\D/g, "")
//                           .slice(0, OTP_LENGTH);
//                         if (!digits) return;
//                         setOtpDigits((prev) => {
//                           const copy = [...prev];
//                           for (let i = 0; i < OTP_LENGTH; i += 1)
//                             copy[i] = digits[i] || "";
//                           return copy;
//                         });
//                         const focusIndex = Math.min(
//                           digits.length,
//                           OTP_LENGTH - 1,
//                         );
//                         setTimeout(
//                           () => otpRefs.current?.[focusIndex]?.focus?.(),
//                           50,
//                         );
//                       } catch {
//                         // ignore clipboard permissions
//                       }
//                     }}
//                     disabled={
//                       otpVerifying || otpSending || otpStage === "verified"
//                     }
//                     sx={{ textTransform: "none" }}
//                   >
//                     Paste
//                   </Button>
//                 </Stack>

//                 <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
//                   {otpDigits.map((d, idx) => (
//                     <TextField
//                       key={idx}
//                       inputRef={(el) => {
//                         otpRefs.current[idx] = el;
//                       }}
//                       value={d}
//                       onChange={(e) => handleOtpChange(idx, e.target.value)}
//                       onKeyDown={(e) => handleOtpKeyDown(idx, e)}
//                       disabled={
//                         otpVerifying || otpSending || otpStage === "verified"
//                       }
//                       inputProps={{
//                         inputMode: "numeric",
//                         pattern: "[0-9]*",
//                         maxLength: 1,
//                         style: {
//                           textAlign: "center",
//                           fontWeight: 700,
//                           fontSize: 18,
//                         },
//                       }}
//                       sx={{
//                         width: 54,
//                         "& .MuiOutlinedInput-root": {
//                           borderRadius: 2,
//                           backgroundColor: "rgba(255,255,255,0.85)",
//                           transition:
//                             "transform 140ms ease, box-shadow 140ms ease",
//                           "&.Mui-focused": {
//                             transform: "translateY(-1px)",
//                             boxShadow: "0 10px 30px rgba(33,150,243,0.16)",
//                           },
//                         },
//                       }}
//                     />
//                   ))}
//                 </Stack>
//               </Box>
//             </Fade>

//             <Fade in={Boolean(otpError)} unmountOnExit>
//               <Alert severity="error" variant="outlined">
//                 {otpError}
//               </Alert>
//             </Fade>

//             <Stack
//               direction="row"
//               spacing={1.5}
//               alignItems="center"
//               justifyContent="space-between"
//             >
//               <Button
//                 variant="contained"
//                 fullWidth
//                 disabled={
//                   (otpStage === "email" && !otpEmailValid) ||
//                   otpSending ||
//                   otpVerifying ||
//                   (otpStage !== "email" && otpCode.length !== OTP_LENGTH)
//                 }
//                 onClick={otpStage === "email" ? sendOtp : verifyOtp}
//                 sx={{
//                   py: 1.2,
//                   borderRadius: 2.25,
//                   textTransform: "none",
//                   fontWeight: 700,
//                   background:
//                     "linear-gradient(135deg, #1e88e5 0%, #7b1fa2 100%)",
//                   boxShadow: "0 14px 40px rgba(33,150,243,0.22)",
//                   transition:
//                     "transform 160ms ease, box-shadow 160ms ease, filter 160ms ease",
//                   "&:hover": {
//                     filter: "brightness(1.03)",
//                     transform: "translateY(-1px)",
//                     boxShadow: "0 18px 50px rgba(33,150,243,0.28)",
//                   },
//                   "&.Mui-disabled": {
//                     background:
//                       "linear-gradient(135deg, rgba(30,136,229,0.45), rgba(123,31,162,0.35))",
//                     color: "rgba(255,255,255,0.85)",
//                   },
//                 }}
//                 startIcon={
//                   otpSending || otpVerifying ? (
//                     <CircularProgress
//                       size={18}
//                       sx={{ color: "rgba(255,255,255,0.9)" }}
//                     />
//                   ) : otpStage === "verified" ? (
//                     <CheckCircleRoundedIcon />
//                   ) : null
//                 }
//               >
//                 {otpStage === "email"
//                   ? "Send OTP"
//                   : otpStage === "verified"
//                     ? "Verified"
//                     : "Verify OTP"}
//               </Button>
//             </Stack>

//             <Fade in={otpStage === "verified"} unmountOnExit>
//               <Stack
//                 direction="row"
//                 spacing={1}
//                 alignItems="center"
//                 justifyContent="center"
//                 sx={{ pt: 0.5 }}
//               >
//                 <CheckCircleRoundedIcon color="success" />
//                 <Typography
//                   variant="subtitle2"
//                   fontWeight={700}
//                   color="success.main"
//                 >
//                   Email verified. Unlocking form…
//                 </Typography>
//               </Stack>
//             </Fade>
//           </Stack>
//         </DialogContent>
//       </Dialog>

//       <Box
//         sx={{
//           maxWidth: 1120,
//           mx: "auto",
//           filter: otpVerified ? "none" : "blur(6px)",
//           pointerEvents: otpVerified ? "auto" : "none",
//           transition: "filter 220ms ease",
//         }}
//         aria-hidden={!otpVerified}
//       >
//         <Fade in={introIn} timeout={520}>
//           <Stack
//             spacing={1.25}
//             sx={{
//               mb: 3,
//               transform: introIn ? "translateY(0px)" : "translateY(10px)",
//               transition: "transform 520ms ease",
//             }}
//           >
//             <Typography
//               variant="h4"
//               fontWeight={900}
//               sx={{ letterSpacing: -0.4 }}
//             >
//               Create Your Organization in Minutes ⚡
//             </Typography>
//             <Typography
//               variant="body1"
//               color="text.secondary"
//               sx={{ maxWidth: 840 }}
//             >
//               Set up your company and default admin effortlessly. Every field is
//               validated in real-time, so you can move forward with complete
//               confidence—no surprises, no errors.
//             </Typography>
//           </Stack>
//         </Fade>

//         <Paper
//           elevation={0}
//           sx={{
//             borderRadius: 4,
//             overflow: "hidden",
//             border: "1px solid rgba(15, 23, 42, 0.08)",
//             boxShadow: "0 30px 80px rgba(15,23,42,0.10)",
//             background: "rgba(255,255,255,0.84)",
//             backdropFilter: "blur(10px)",
//           }}
//         >
//           <Box
//             sx={{
//               px: { xs: 2, md: 3 },
//               py: { xs: 2, md: 2.5 },
//               background:
//                 "linear-gradient(135deg, rgba(33,150,243,0.18) 0%, rgba(156,39,176,0.14) 45%, rgba(255,193,7,0.10) 100%)",
//             }}
//           >
//             <Stack
//               direction={{ xs: "column", md: "row" }}
//               spacing={1.5}
//               alignItems={{ xs: "flex-start", md: "center" }}
//               justifyContent="space-between"
//             >
//               <Box>
//                 <Typography variant="h6" fontWeight={800}>
//                   Company Onboarding Form
//                 </Typography>
//                 <Typography variant="body2" color="text.secondary">
//                   Fields marked with * are required.
//                 </Typography>
//               </Box>
//               <Stack direction="row" spacing={1} alignItems="center">
//                 <CheckCircleRoundedIcon color="success" fontSize="small" />
//                 <Typography variant="body2" fontWeight={700}>
//                   Email verified: {otpEmail.trim()}
//                 </Typography>
//               </Stack>
//             </Stack>
//           </Box>

//           <Box
//             component="form"
//             onSubmit={handleSubmit(onSubmit)}
//             sx={{ p: { xs: 2, md: 3 } }}
//           >
//             <input type="hidden" {...register("currency")} />
//             <Stack spacing={2.5}>
//               <Fade in={Boolean(lookupError)} unmountOnExit>
//                 <Alert severity="warning" variant="outlined">
//                   {lookupError}
//                 </Alert>
//               </Fade>

//               <Fade in={Boolean(submitError)} unmountOnExit>
//                 <Alert severity="error" variant="outlined">
//                   {submitError}
//                 </Alert>
//               </Fade>

//               <Typography variant="subtitle1" fontWeight={800}>
//                 Company details
//               </Typography>
//               <Grid container spacing={2.25}>
//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Company name *"
//                     placeholder="Acme Inc."
//                     {...register("companyName")}
//                     error={Boolean(showFieldError("companyName"))}
//                     helperText={showFieldError("companyName") || " "}
//                     disabled={isSubmitting}
//                   />
//                 </Grid>

//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Phone number *"
//                     placeholder="10-digit phone"
//                     {...register("phoneNumber")}
//                     inputProps={{
//                       inputMode: "numeric",
//                       maxLength: 10,
//                     }}
//                     onInput={(e) => {
//                       // Remove alphabets and symbols completely
//                       e.target.value = e.target.value
//                         .replace(/[^\d]/g, "")
//                         .slice(0, 10);
//                     }}
//                     error={Boolean(showFieldError("phoneNumber"))}
//                     helperText={
//                       showFieldError("phoneNumber")
//                     }
//                     disabled={isSubmitting}
//                   />
//                 </Grid>

//                 <Grid size={{ xs: 12, md: 12 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Address *"
//                     placeholder="Street, City, State"
//                     {...register("address")}
//                     error={Boolean(showFieldError("address"))}
//                     helperText={showFieldError("address") || " "}
//                     disabled={isSubmitting}
//                   />
//                 </Grid>

//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <Controller
//                     name="country"
//                     control={control}
//                     render={({ field }) => (
//                       <CustomTextField
//                         select
//                         fullWidth
//                         label="Country *"
//                         {...field}
//                         error={Boolean(showFieldError("country"))}
//                         helperText={showFieldError("country") || " "}
//                         disabled={isSubmitting}
//                       >
//                         <MenuItem value="" disabled>
//                           Select a country
//                         </MenuItem>
//                         {countries.map((c) => (
//                           <MenuItem key={c} value={c}>
//                             {c}
//                           </MenuItem>
//                         ))}
//                       </CustomTextField>
//                     )}
//                   />
//                 </Grid>

//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <Tooltip
//                     title="Currency is auto-selected based on your country"
//                     placement="top"
//                     arrow
//                   >
//                     <span>
//                       <CustomTextField
//                         fullWidth
//                         label="Currency *"
//                         placeholder="Auto-selected"
//                         value={formValues?.currency || ""}
//                         disabled={true}
//                         error={Boolean(showFieldError("currency"))}
//                         helperText={
//                           (currencyLoading
//                             ? "Fetching currency…"
//                             : showFieldError("currency")) || " "
//                         }
//                         sx={{
//                           "& .MuiInputBase-root": {
//                             opacity: 0.86,
//                             cursor: "not-allowed",
//                           },
//                         }}
//                         InputProps={{
//                           endAdornment: currencyLoading ? (
//                             <InputAdornment position="end">
//                               <CircularProgress size={18} />
//                             </InputAdornment>
//                           ) : null,
//                         }}
//                       />
//                     </span>
//                   </Tooltip>
//                 </Grid>

//                 {/* <Grid size={{ xs: 12, md: 6 }}>
//                   <Controller
//                     name="plan"
//                     control={control}
//                     render={({ field }) => (
//                       <CustomTextField
//                         select
//                         fullWidth
//                         label="Plan *"
//                         {...field}
//                         error={Boolean(showFieldError("plan"))}
//                         helperText={showFieldError("plan") || " "}
//                         disabled={isSubmitting}
//                       >
//                         <MenuItem value="" disabled>
//                           Select a plan
//                         </MenuItem>
//                         {plans.map((p) => (
//                           <MenuItem
//                             key={p.planId || p.id || p.plan}
//                             value={p.plan}
//                           >
//                             {p.plan}
//                           </MenuItem>
//                         ))}
//                       </CustomTextField>
//                     )}
//                   />
//                 </Grid> */}
//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <Controller
//                     name="plan"
//                     control={control}
//                     render={({ field }) => (
//                       <CustomTextField
//                         select
//                         fullWidth
//                         label="Plan *"
//                         {...field}
//                         error={Boolean(showFieldError("plan"))}
//                         helperText={showFieldError("plan") || " "}
//                         disabled={true} // disabled dropdown
//                       >
//                         {plans.map((p) => (
//                           <MenuItem
//                             key={p.planId || p.id || p.plan}
//                             value={p.plan}
//                           >
//                             {p.plan}
//                           </MenuItem>
//                         ))}
//                       </CustomTextField>
//                     )}
//                   />
//                 </Grid>

//                 {/* <Grid size={{ xs: 12, md: 6 }}>
//                   <Controller
//                     name="planType"
//                     control={control}
//                     render={({ field }) => (
//                       <CustomTextField
//                         select
//                         fullWidth
//                         label="Plan type *"
//                         {...field}
//                         error={Boolean(showFieldError("planType"))}
//                         helperText={showFieldError("planType") || " "}
//                         disabled={isSubmitting}
//                       >
//                         <MenuItem value="" disabled>
//                           Select plan type
//                         </MenuItem>
//                         <MenuItem value="Monthly">Monthly</MenuItem>
//                         <MenuItem value="Yearly">Yearly</MenuItem>
//                       </CustomTextField>
//                     )}
//                   />
//                 </Grid> */}

//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <Controller
//                     name="planType"
//                     control={control}
//                     render={({ field }) => (
//                       <CustomTextField
//                         select
//                         fullWidth
//                         label="Plan type *"
//                         {...field}
//                         error={Boolean(showFieldError("planType"))}
//                         helperText={showFieldError("planType") || " "}
//                         disabled={true} // disabled dropdown
//                       >
//                         <MenuItem value="Monthly">Monthly</MenuItem>
//                       </CustomTextField>
//                     )}
//                   />
//                 </Grid>

//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Work start time *"
//                     type="time"
//                     {...register("workStartTime")}
//                     error={Boolean(showFieldError("workStartTime"))}
//                     helperText={showFieldError("workStartTime") || " "}
//                     disabled={isSubmitting}
//                     InputLabelProps={{ shrink: true }}
//                   />
//                 </Grid>

//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Work end time *"
//                     type="time"
//                     {...register("workEndTime")}
//                     error={Boolean(showFieldError("workEndTime"))}
//                     helperText={showFieldError("workEndTime") || " "}
//                     disabled={isSubmitting}
//                     InputLabelProps={{ shrink: true }}
//                   />
//                 </Grid>

//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <FormControl
//                     fullWidth
//                     error={Boolean(showFieldError("logo"))}
//                     disabled={isSubmitting}
//                   >
//                     <Typography
//                       variant="subtitle2"
//                       fontWeight={800}
//                       sx={{ mb: 0.75 }}
//                     >
//                       Company logo *
//                     </Typography>
//                     <Stack direction="row" spacing={1} alignItems="center">
//                       <Button
//                         variant="outlined"
//                         onClick={() => setLogoPickerOpen(true)}
//                         disabled={isSubmitting}
//                         sx={{
//                           borderRadius: 2,
//                           textTransform: "none",
//                           fontWeight: 700,
//                           transition:
//                             "transform 160ms ease, box-shadow 160ms ease",
//                           "&:hover": {
//                             transform: "translateY(-1px)",
//                             boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
//                           },
//                         }}
//                       >
//                         Upload
//                       </Button>

//                       {formValues?.logo ? (
//                         <Stack
//                           direction="row"
//                           spacing={0.75}
//                           alignItems="center"
//                           sx={{ minWidth: 0 }}
//                         >
//                           <Typography
//                             variant="body2"
//                             sx={{ fontWeight: 700 }}
//                             noWrap
//                           >
//                             {formValues.logo.name}
//                           </Typography>
//                           <Typography variant="caption" color="text.secondary">
//                             ({formatBytes(formValues.logo.size)})
//                           </Typography>
//                           <IconButton
//                             size="small"
//                             onClick={() =>
//                               setValue("logo", null, {
//                                 shouldValidate: true,
//                                 shouldTouch: true,
//                                 shouldDirty: true,
//                               })
//                             }
//                             aria-label="Remove logo"
//                           >
//                             <DeleteOutlineRoundedIcon fontSize="small" />
//                           </IconButton>
//                         </Stack>
//                       ) : (
//                         <Typography variant="body2" color="text.secondary">
//                           JPG/JPEG/PNG · &lt; 1MB
//                         </Typography>
//                       )}
//                     </Stack>
//                     <FormHelperText>
//                       {showFieldError("logo") || " "}
//                     </FormHelperText>
//                   </FormControl>
//                 </Grid>

//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <FormControl
//                     fullWidth
//                     error={Boolean(showFieldError("profilePhoto"))}
//                     disabled={isSubmitting}
//                   >
//                     <Typography
//                       variant="subtitle2"
//                       fontWeight={800}
//                       sx={{ mb: 0.75 }}
//                     >
//                       Profile photo *
//                     </Typography>
//                     <Stack direction="row" spacing={1} alignItems="center">
//                       <Button
//                         variant="outlined"
//                         onClick={() => setProfilePhotoPickerOpen(true)}
//                         disabled={isSubmitting}
//                         sx={{
//                           borderRadius: 2,
//                           textTransform: "none",
//                           fontWeight: 700,
//                           transition:
//                             "transform 160ms ease, box-shadow 160ms ease",
//                           "&:hover": {
//                             transform: "translateY(-1px)",
//                             boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
//                           },
//                         }}
//                       >
//                         Upload
//                       </Button>
//                       {formValues?.profilePhoto ? (
//                         <Stack
//                           direction="row"
//                           spacing={0.75}
//                           alignItems="center"
//                           sx={{ minWidth: 0 }}
//                         >
//                           <Typography
//                             variant="body2"
//                             sx={{ fontWeight: 700 }}
//                             noWrap
//                           >
//                             {formValues.profilePhoto.name}
//                           </Typography>
//                           <Typography variant="caption" color="text.secondary">
//                             ({formatBytes(formValues.profilePhoto.size)})
//                           </Typography>
//                           <IconButton
//                             size="small"
//                             onClick={() =>
//                               setValue("profilePhoto", null, {
//                                 shouldValidate: true,
//                                 shouldTouch: true,
//                                 shouldDirty: true,
//                               })
//                             }
//                             aria-label="Remove profile photo"
//                           >
//                             <DeleteOutlineRoundedIcon fontSize="small" />
//                           </IconButton>
//                         </Stack>
//                       ) : (
//                         <Typography variant="body2" color="text.secondary">
//                           JPG/JPEG/PNG · &lt; 1MB
//                         </Typography>
//                       )}
//                     </Stack>
//                     <FormHelperText>
//                       {showFieldError("profilePhoto") || " "}
//                     </FormHelperText>
//                   </FormControl>
//                 </Grid>
//               </Grid>

//               <Divider sx={{ my: 0.5 }} />

//               <Typography variant="subtitle1" fontWeight={800}>
//                 Default admin
//               </Typography>
//               <Grid container spacing={2.25}>
//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="First name *"
//                     placeholder="John"
//                     {...register("firstName")}
//                     error={Boolean(showFieldError("firstName"))}
//                     helperText={showFieldError("firstName") || " "}
//                     disabled={isSubmitting}
//                   />
//                 </Grid>
//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Last name *"
//                     placeholder="Doe"
//                     {...register("lastName")}
//                     error={Boolean(showFieldError("lastName"))}
//                     helperText={showFieldError("lastName") || " "}
//                     disabled={isSubmitting}
//                   />
//                 </Grid>
//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Email *"
//                     value={otpEmail.trim()}
//                     InputProps={{ readOnly: true }}
//                     helperText="Verified email (locked)"
//                     disabled={true}
//                   />
//                 </Grid>
//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Password *"
//                     type={showPassword ? "text" : "password"}
//                     placeholder="Minimum 6 characters"
//                     {...register("password")}
//                     error={Boolean(showFieldError("password"))}
//                     helperText={showFieldError("password") || " "}
//                     disabled={isSubmitting}
//                     InputProps={{
//                       endAdornment: (
//                         <InputAdornment position="end">
//                           <IconButton
//                             aria-label="toggle password visibility"
//                             onClick={() => setShowPassword((s) => !s)}
//                             onMouseDown={handleMouseDownPassword}
//                             edge="end"
//                           >
//                             {showPassword ? (
//                               <VisibilityOff fontSize="small" />
//                             ) : (
//                               <Visibility fontSize="small" />
//                             )}
//                           </IconButton>
//                         </InputAdornment>
//                       ),
//                     }}
//                   />
//                 </Grid>
//                 <Grid size={{ xs: 12, md: 6 }}>
//                   <CustomTextField
//                     fullWidth
//                     label="Confirm password *"
//                     type={showConfirmPassword ? "text" : "password"}
//                     placeholder="Re-enter password"
//                     {...register("confirmPassword")}
//                     error={Boolean(showFieldError("confirmPassword"))}
//                     helperText={showFieldError("confirmPassword") || " "}
//                     disabled={isSubmitting}
//                     InputProps={{
//                       endAdornment: (
//                         <InputAdornment position="end">
//                           <IconButton
//                             aria-label="toggle confirm password visibility"
//                             onClick={() => setShowConfirmPassword((s) => !s)}
//                             onMouseDown={handleMouseDownPassword}
//                             edge="end"
//                           >
//                             {showConfirmPassword ? (
//                               <VisibilityOff fontSize="small" />
//                             ) : (
//                               <Visibility fontSize="small" />
//                             )}
//                           </IconButton>
//                         </InputAdornment>
//                       ),
//                     }}
//                   />
//                 </Grid>
//               </Grid>

//               <Box sx={{ pt: 1.5 }}>
//                 <Tooltip
//                   title={
//                     showDisabledTooltip ? (
//                       <Box sx={{ p: 0.75 }}>
//                         <Typography
//                           variant="subtitle2"
//                           fontWeight={800}
//                           sx={{ mb: 0.5 }}
//                         >
//                           Fix these to continue:
//                         </Typography>
//                         <Stack spacing={0.4}>
//                           {disabledReasons.map((msg) => (
//                             <Typography
//                               key={msg}
//                               variant="caption"
//                               sx={{ opacity: 0.92, color: "#fff" }}
//                             >
//                               • {msg}
//                             </Typography>
//                           ))}
//                         </Stack>
//                       </Box>
//                     ) : (
//                       ""
//                     )
//                   }
//                   placement="top"
//                   arrow
//                   disableHoverListener={!showDisabledTooltip}
//                 >
//                   <span>
//                     <Button
//                       type="submit"
//                       fullWidth
//                       disabled={submitDisabled}
//                       sx={{
//                         py: 1.35,
//                         borderRadius: 2.5,
//                         textTransform: "none",
//                         fontWeight: 800,
//                         letterSpacing: 0.2,
//                         color: "white",
//                         background:
//                           "linear-gradient(135deg, rgba(30,136,229,1) 0%, rgba(123,31,162,1) 100%)",
//                         boxShadow: "0 18px 55px rgba(33,150,243,0.22)",
//                         transition:
//                           "transform 180ms ease, box-shadow 180ms ease, opacity 180ms ease",
//                         opacity: submitDisabled ? 0.7 : 1,
//                         transform: submitDisabled ? "none" : "translateY(0px)",
//                         "&:hover": {
//                           transform: submitDisabled
//                             ? "none"
//                             : "translateY(-1px)",
//                           boxShadow: submitDisabled
//                             ? "none"
//                             : "0 22px 70px rgba(33,150,243,0.28)",
//                         },
//                         "&.Mui-disabled": {
//                           color: "rgba(255,255,255,0.92)",
//                           background:
//                             "linear-gradient(135deg, rgba(30,136,229,0.45), rgba(123,31,162,0.35))",
//                         },
//                       }}
//                       startIcon={
//                         isSubmitting ? (
//                           <CircularProgress
//                             size={18}
//                             sx={{ color: "rgba(255,255,255,0.9)" }}
//                           />
//                         ) : null
//                       }
//                     >
//                       {isSubmitting ? "Onboarding..." : "Onboard Organization"}
//                     </Button>
//                   </span>
//                 </Tooltip>

//                 <Typography
//                   variant="caption"
//                   color="text.secondary"
//                   sx={{ display: "block", textAlign: "center", mt: 1 }}
//                 >
//                   By submitting, you agree to our terms and confirm the
//                   information is accurate.
//                 </Typography>
//               </Box>
//             </Stack>
//           </Box>
//         </Paper>
//       </Box>

//       <Dialog
//         open={submitDialog.open}
//         onClose={() => {
//           if (submitDialog.stage === "submitting") return;
//           setSubmitDialog((s) => ({ ...s, open: false }));
//         }}
//         maxWidth="xs"
//         fullWidth
//         TransitionComponent={Zoom}
//         slots={{ backdrop: Backdrop }}
//         slotProps={{
//           backdrop: {
//             sx: {
//               backgroundColor: "rgba(2, 6, 23, 0.60)",
//               backdropFilter: "blur(10px)",
//             },
//           },
//         }}
//       >
//         <DialogContent sx={{ py: 3 }}>
//           <Stack spacing={1.75} alignItems="center" textAlign="center">
//             {submitDialog.stage === "submitting" ? (
//               <CircularProgress />
//             ) : submitDialog.stage === "success" ? (
//               <CheckCircleRoundedIcon color="success" sx={{ fontSize: 46 }} />
//             ) : (
//               <Alert severity="error" variant="outlined" sx={{ width: "100%" }}>
//                 {submitDialog.message}
//               </Alert>
//             )}

//             {submitDialog.stage !== "error" && (
//               <>
//                 <Typography variant="h6" fontWeight={900}>
//                   {submitDialog.stage === "success" ? "Done" : "Working…"}
//                 </Typography>
//                 <Typography variant="body2" color="text.secondary">
//                   {submitDialog.message}
//                 </Typography>
//               </>
//             )}

//             {submitDialog.stage === "error" && (
//               <Button
//                 variant="contained"
//                 onClick={() => setSubmitDialog((s) => ({ ...s, open: false }))}
//                 sx={{ borderRadius: 2, textTransform: "none", fontWeight: 800 }}
//               >
//                 Close
//               </Button>
//             )}
//           </Stack>
//         </DialogContent>
//       </Dialog>

//       <SquareImagePickerDialog
//         open={logoPickerOpen}
//         title="Select company logo"
//         noCrop
//         onClose={() => setLogoPickerOpen(false)}
//         onPick={({ file }) => {
//           setValue("logo", file || null, {
//             shouldValidate: true,
//             shouldTouch: true,
//             shouldDirty: true,
//           });
//         }}
//       />

//       <SquareImagePickerDialog
//         open={profilePhotoPickerOpen}
//         title="Select profile photo"
//         cropShape="round"
//         onClose={() => setProfilePhotoPickerOpen(false)}
//         onPick={({ file }) => {
//           setValue("profilePhoto", file || null, {
//             shouldValidate: true,
//             shouldTouch: true,
//             shouldDirty: true,
//           });
//         }}
//       />

//       <Dialog
//         open={leaveDialogOpen}
//         onClose={cancelLeave}
//         maxWidth="xs"
//         fullWidth
//         TransitionComponent={Zoom}
//       >
//         <DialogTitle sx={{ fontWeight: 900 }}>
//           Are you sure you want to leave onboarding?
//         </DialogTitle>
//         <DialogContent>
//           <Typography variant="body2" color="text.secondary">
//             Your changes won’t be saved.
//           </Typography>
//         </DialogContent>
//         <DialogActions sx={{ px: 2.5, pb: 2.25 }}>
//           <Button
//             onClick={cancelLeave}
//             sx={{ textTransform: "none", fontWeight: 800 }}
//           >
//             No
//           </Button>
//           <Button
//             onClick={confirmLeave}
//             variant="contained"
//             color="error"
//             sx={{ textTransform: "none", fontWeight: 900, borderRadius: 2 }}
//           >
//             Yes
//           </Button>
//         </DialogActions>
//       </Dialog>

//     </Box>
//   );
// }




import { yupResolver } from "@hookform/resolvers/yup";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ContentPasteRoundedIcon from "@mui/icons-material/ContentPasteRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import WestRoundedIcon from "@mui/icons-material/WestRounded";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Alert,
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Fade,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Portal,
  Stack,
  TextField,
  Tooltip,
  Typography,
  Zoom,
  Grid,
  styled,
} from "@mui/material";
import axios from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";
import { isValidEmailStrict } from "../../utils/validation/email";
import { API_BASE_URL } from "../../api/endpoints";
import SquareImagePickerDialog from "../../components/common/SquareImagePickerDialog";
import { filterActiveItems, uniqueByKeys } from "../../utils/statusFilters";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import authService from "../../api/services/auth.service";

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
});

const FILE_MAX_BYTES = 5 * 1024 * 1024; // 5MB
const OTP_LENGTH = 6;

const onboardingSchema = yup
  .object({
    companyName: yup.string().trim().required("Company name is required"),
    phoneNumber: yup
      .string()
      .trim()
      .required("Phone number is required")
      .matches(
        /^[6-9]\d{9}$/,
        "Phone number must start with 6-9 and contain exactly 10 digits"
      ),
    address: yup.string().trim().required("Address is required"),
    country: yup.string().trim().required("Country is required"),
    firstName: yup.string().trim().required("First name is required"),
    lastName: yup.string().trim().required("Last name is required"),
    email: yup
      .string()
      .trim()
      .test("email-strict", "Invalid email address", (v) => isValidEmailStrict(v))
      .required("Email is required"),
    password: yup
      .string()
      .required("Password is required")
      .min(6, "Password must be at least 6 characters"),
    confirmPassword: yup
      .string()
      .required("Confirm password is required")
      .oneOf([yup.ref("password")], "Passwords do not match"),
    currency: yup.string().trim().required("Currency is required"),
    plan: yup.string().trim().required("Plan is required"),
    planType: yup.string().trim().required("Plan type is required"),
    logo: yup
      .mixed()
      .nullable()
      .test("fileSize", "Logo must be under 5MB", (file) => {
        if (!file) return true;
        return file.size <= FILE_MAX_BYTES;
      })
      .test("fileType", "Logo must be a JPG/JPEG/PNG image", (file) => {
        if (!file) return true;
        return ["image/jpeg", "image/jpg", "image/png"].includes(file.type);
      }),
    profilePhoto: yup
      .mixed()
      .nullable()
      .test("fileSize", "Profile photo must be under 5MB", (file) => {
        if (!file) return true;
        return file.size <= FILE_MAX_BYTES;
      })
      .test("fileType", "Profile photo must be a JPG/JPEG/PNG image", (file) => {
        if (!file) return true;
        return ["image/jpeg", "image/jpg", "image/png"].includes(file.type);
      }),
    workStartTime: yup.string().required("Work start time is required"),
    workEndTime: yup.string().required("Work end time is required"),
  })
  // .test(
  //   "different-work-times",
  //   "Start time and end time cannot be the same.",
  //   (value) => {
  //     const start = value?.workStartTime;
  //     const end = value?.workEndTime;
  //     if (!start || !end) return true;
  //     return start !== end;
  //   },
  // );
  .test(
    "valid-work-time",
    "End time must be later than start time",
    (value) => {
      const start = value?.workStartTime;
      const end = value?.workEndTime;

      if (!start || !end) return true;

      // Convert HH:mm → minutes
      const [startHour, startMinute] = start.split(":").map(Number);
      const [endHour, endMinute] = end.split(":").map(Number);

      const startMinutes = startHour * 60 + startMinute;
      const endMinutes = endHour * 60 + endMinute;

      return endMinutes > startMinutes;
    }
  );
function getApiErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong"
  );
}

function getUniqueMessagesFromYupError(err) {
  const messages = [];
  if (!err) return messages;

  const inner = Array.isArray(err.inner) ? err.inner : [];
  if (inner.length === 0 && err.message) return [err.message];

  const seen = new Set();
  for (const e of inner) {
    const msg = e?.message;
    if (!msg || seen.has(msg)) continue;
    seen.add(msg);
    messages.push(msg);
  }
  return messages;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "";
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export default function OnboardCompany() {
  const { login } = useAuth();
  const { refreshFeatures } = useSubscription();
  const navigate = useNavigate();
  const [isExistingUser, setIsExistingUser] = useState(false);
  const API_ROOT = useMemo(() => API_BASE_URL.replace(/\/api\/?$/, ""), []);
  const publicApi = useMemo(() => {
    return axios.create({
      baseURL: API_ROOT,
      timeout: 30000,
    });
  }, [API_ROOT]);

  const lookupApi = useMemo(() => {
    return axios.create({
      baseURL: API_ROOT,
      timeout: 30000,
    });
  }, [API_ROOT]);

  const redirectTimeoutRef = useRef(null);

  const [otpOpen, setOtpOpen] = useState(true);
  const [otpVerified, setOtpVerified] = useState(false);
  const [tempToken, setTempToken] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpStage, setOtpStage] = useState("email"); // email | otp | verified
  const [otpDigits, setOtpDigits] = useState(() =>
    Array.from({ length: OTP_LENGTH }, () => ""),
  );
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState("");
  const otpRefs = useRef([]);

  const [countries, setCountries] = useState([]);
  const [plans, setPlans] = useState([]);
  const [lookupError, setLookupError] = useState("");
  const [currencyLoading, setCurrencyLoading] = useState(false);
  const [introIn, setIntroIn] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [logoPickerOpen, setLogoPickerOpen] = useState(false);
  const [profilePhotoPickerOpen, setProfilePhotoPickerOpen] = useState(false);

  const [submitDialog, setSubmitDialog] = useState({
    open: false,
    stage: "idle", // idle | submitting | success | error
    message: "",
  });
  const [submitError, setSubmitError] = useState("");

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, touchedFields, submitCount, isSubmitting, isDirty },
  } = useForm({
    resolver: yupResolver(onboardingSchema),
    mode: "onChange",
    defaultValues: {
      companyName: "",
      phoneNumber: "",
      address: "",
      country: "",
      currency: "",
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      // plan: "",
      // planType: "",
      // default free plan
      plan: "free",
      planType: "Monthly",
      logo: null,
      profilePhoto: null,
      workStartTime: "",
      workEndTime: "",
    },
  });

  const formValues = useWatch({ control });
  const otpCode = useMemo(() => otpDigits.join(""), [otpDigits]);
  const otpEmailValid = useMemo(() => isValidEmailStrict(otpEmail), [otpEmail]);

  const disabledReasons = useMemo(() => {
    const values = formValues || {};

    const reasons = [];
    if (!otpVerified) reasons.push("Please verify your email first");

    try {
      onboardingSchema.validateSync(values, { abortEarly: false });
    } catch (err) {
      reasons.push(...getUniqueMessagesFromYupError(err));
    }

    return reasons;
  }, [formValues, otpVerified]);

  const canSubmit =
    otpVerified && disabledReasons.length === 0 && !isSubmitting;
  const submitDisabled = !canSubmit;
  const showDisabledTooltip = submitDisabled && disabledReasons.length > 0;

  const showFieldError = (name) =>
    touchedFields?.[name] || submitCount > 0 ? errors?.[name]?.message : "";

  useEffect(() => {
    if (!otpEmail) return;
    setValue("email", otpEmail.trim(), { shouldValidate: true });
  }, [otpEmail, setValue]);

  useEffect(() => {
    const t = setTimeout(() => setIntroIn(true), 40);
    return () => clearTimeout(t);
  }, []);

  const handleGoBack = () => {
    if (!isDirty) {
      navigate("/", { replace: true });
      return;
    }
    setLeaveDialogOpen(true);
  };

  const confirmLeave = () => {
    setLeaveDialogOpen(false);
    navigate("/", { replace: true });
  };

  const cancelLeave = () => setLeaveDialogOpen(false);

  useEffect(() => {
    if (!tempToken) return;

    let ignore = false;
    const fetchLookups = async () => {
      setLookupError("");
      try {
        const [countriesRes, plansRes] = await Promise.all([
          lookupApi.get("/api/superadmin/companies/country", {
            headers: { Authorization: `Bearer ${tempToken}` },
          }),
          lookupApi.get("/api/superadmin/subscriptionPlan/getAllPlans", {
            headers: { Authorization: `Bearer ${tempToken}` },
          }),
        ]);

        if (ignore) return;
        setCountries(countriesRes?.data?.countries || []);
        const activePlans = uniqueByKeys(
          filterActiveItems(plansRes?.data?.plans || [], ["status", "isActive"]),
          ["planId", "_id", "plan"],
        );
        setPlans(activePlans);

        const freePlan = activePlans.find(
          (p) => p.plan?.toLowerCase() === "free",
        );
        if (freePlan) {
          setValue("plan", freePlan.plan, { shouldValidate: true });
        }
      } catch (err) {
        if (ignore) return;
        setLookupError(getApiErrorMessage(err));

        // Required fallback (edge-case safe)
        setCountries(["India"]);
        setValue("country", "India", { shouldValidate: true });
        setValue("currency", "INR", { shouldValidate: true });
      }
    };
    fetchLookups();
    return () => {
      ignore = true;
    };
  }, [lookupApi, setValue, tempToken]);

  const country = formValues?.country;
  useEffect(() => {
    if (!country || !tempToken) return;

    let ignore = false;
    const fetchCurrency = async () => {
      setCurrencyLoading(true);
      try {
        const res = await lookupApi.get(
          `/api/superadmin/companies/country/currency/${encodeURIComponent(country)}`,
          { headers: { Authorization: `Bearer ${tempToken}` } },
        );
        if (ignore) return;
        const currencyValue =
          res?.data?.currency || res?.data?.data?.currency || res?.data?.data;
        if (currencyValue) {
          setValue("currency", String(currencyValue).toUpperCase(), {
            shouldValidate: true,
          });
        }
      } catch {
        if (!ignore && country === "India") {
          setValue("currency", "INR", { shouldValidate: true });
        }
      } finally {
        if (!ignore) setCurrencyLoading(false);
      }
    };

    fetchCurrency();
    return () => {
      ignore = true;
    };
  }, [country, lookupApi, setValue, tempToken]);

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
        redirectTimeoutRef.current = null;
      }
    };
  }, []);

  const sendOtp = async () => {
    if (!otpEmailValid || otpSending) return;
    setOtpError("");
    setIsExistingUser(false);
    setOtpSending(true);
    try {
      await publicApi.post("/api/auth/send-signup-otp", {
        email: otpEmail.trim(),
      });
      setOtpStage("otp");
      setOtpDigits(Array.from({ length: OTP_LENGTH }, () => ""));
      setTimeout(() => otpRefs.current?.[0]?.focus?.(), 50);
    } catch (err) {
      const errMsg = getApiErrorMessage(err);
      // If email already exists, switch to login OTP flow
      if (errMsg?.toLowerCase().includes("already registered") || errMsg?.toLowerCase().includes("already exists")) {
        try {
          await authService.sendLoginOTP({ email: otpEmail.trim() });
          setIsExistingUser(true);
          setOtpStage("otp");
          setOtpDigits(Array.from({ length: OTP_LENGTH }, () => ""));
          setTimeout(() => otpRefs.current?.[0]?.focus?.(), 50);
        } catch (loginErr) {
          setOtpError(getApiErrorMessage(loginErr) || "Failed to send login OTP");
        }
      } else {
        setOtpError(errMsg);
      }
    } finally {
      setOtpSending(false);
    }
  };

  const verifyOtp = async () => {
    if (otpCode.length !== OTP_LENGTH || otpVerifying) return;
    setOtpError("");
    setOtpVerifying(true);
    try {
      if (isExistingUser) {
        // ── Existing user: verify login OTP and redirect to dashboard ──
        const res = await authService.verifyLoginOTP({
          email: otpEmail.trim(),
          otp: otpCode,
        });

        if (!res?.success || !res?.token) {
          throw new Error(res?.message || "Login verification failed");
        }

        const token = res.token;
        const user = res.user || {};
        const userRole = user.role || "admin";

        login(token, userRole);
        refreshFeatures();
        navigate("/dashboard", { replace: true });
        return;
      }

      // ── New user: verify signup OTP and proceed to onboarding ──
      const res = await publicApi.post("/api/auth/verify-signup-otp", {
        email: otpEmail.trim(),
        otp: otpCode,
      });
      const token = res?.data?.tempToken;
      if (token) {
        setTempToken(token);
      } else {
        setLookupError(
          "Unable to fetch temp token. Using fallback country/currency.",
        );
        setCountries(["India"]);
        setPlans([
          { id: "basic", plan: "Basic" },
          { id: "pro", plan: "Pro" },
          { id: "enterprise", plan: "Enterprise" },
        ]);
        setValue("country", "India", { shouldValidate: true });
        setValue("currency", "INR", { shouldValidate: true });
      }
      setOtpStage("verified");
      setTimeout(() => {
        setOtpVerified(true);
        setOtpOpen(false);
      }, 650);
    } catch (err) {
      setOtpError(getApiErrorMessage(err));
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleOtpChange = (index, nextValue) => {
    const digit = String(nextValue || "")
      .replace(/\D/g, "")
      .slice(-1);
    setOtpDigits((prev) => {
      const copy = [...prev];
      copy[index] = digit;
      return copy;
    });
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current?.[index + 1]?.focus?.();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key !== "Backspace") return;
    if (otpDigits[index]) return;
    if (index > 0) otpRefs.current?.[index - 1]?.focus?.();
  };

  const handleOtpPaste = (e) => {
    const text = e.clipboardData?.getData?.("text") || "";
    const digits = text.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
    if (digits.length === 0) return;
    e.preventDefault();
    setOtpDigits((prev) => {
      const copy = [...prev];
      for (let i = 0; i < OTP_LENGTH; i += 1) {
        copy[i] = digits[i] || "";
      }
      return copy;
    });
    const focusIndex = Math.min(digits.length, OTP_LENGTH - 1);
    setTimeout(() => otpRefs.current?.[focusIndex]?.focus?.(), 50);
  };

  const onSubmit = async (data) => {
    if (data.workStartTime === data.workEndTime) {
      const msg = "Start time and end time cannot be the same.";
      setSubmitError(msg);
      setSubmitDialog({ open: true, stage: "error", message: msg });
      return;
    }

    setSubmitError("");
    setSubmitDialog({
      open: true,
      stage: "submitting",
      message: "Company onboarding in progress...",
    });

    const formData = new FormData();
    formData.append("companyName", data.companyName);
    formData.append("phoneNumber", data.phoneNumber);
    formData.append("address", data.address);
    formData.append("country", data.country);
    formData.append("currency", data.currency);
    formData.append("plan", data.plan);
    formData.append("planType", data.planType);
    formData.append("workStartTime", data.workStartTime);
    formData.append("workEndTime", data.workEndTime);

    formData.append("firstName", data.firstName);
    formData.append("lastName", data.lastName);
    formData.append("email", data.email);
    formData.append("password", data.password);
    formData.append("confirmPassword", data.confirmPassword);

    if (data.logo) formData.append("logo", data.logo);
    if (data.profilePhoto) formData.append("profilePhoto", data.profilePhoto);

    try {
      // await publicApi.post(
      //   "/api/superadmin/companies/registerCompany",
      //   formData,
      //   {
      //     headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${tempToken}` },
      //   },
      // );
      // setSubmitDialog({
      //   open: true,
      //   stage: "success",
      //   message: "Onboarded successfully! Redirecting to login...",
      // });

      // if (redirectTimeoutRef.current) clearTimeout(redirectTimeoutRef.current);
      // redirectTimeoutRef.current = setTimeout(() => {
      //   navigate("/", { replace: true });
      // }, 2500);
      // register company
      // register company
      await publicApi.post(
        "/api/superadmin/companies/registerCompany",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${tempToken}`,
          },
        },
      );

      // LOGIN USING EXISTING AUTH SERVICE
      const result = await authService.login({
        email: data.email.trim(),
        password: data.password.trim(),
      });

      if (!result?.success) {
        throw new Error(result?.message || "Auto login failed");
      }

      const token = result?.token;
      const user = result?.user || result?.data?.user || {};

      // FORCE ADMIN ROLE
      const userRole = "admin";

      login(token, userRole);

      setSubmitDialog({
        open: true,
        stage: "success",
        message: "Onboarded successfully! Redirecting...",
      });

      setTimeout(() => {
        navigate("/subscription", { replace: true });
      }, 1200);
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setSubmitError(msg);
      setSubmitDialog({ open: true, stage: "error", message: msg });
    }
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        py: { xs: 4, md: 6 },
        px: { xs: 2, md: 3 },
        background:
          "radial-gradient(1200px 800px at 15% 20%, rgba(33,150,243,0.16) 0%, rgba(33,150,243,0.02) 55%), radial-gradient(1000px 700px at 85% 15%, rgba(156,39,176,0.14) 0%, rgba(156,39,176,0.02) 55%), radial-gradient(900px 700px at 50% 90%, rgba(255,193,7,0.12) 0%, rgba(255,193,7,0.02) 55%), linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(248,250,252,1) 100%)",
      }}
    >
      <Portal>
        <Button
          onClick={handleGoBack}
          variant="contained"
          startIcon={<WestRoundedIcon />}
          sx={{
            position: "fixed",
            right: 24,
            bottom: 24,
            zIndex: (theme) => theme.zIndex.modal + 200,
            borderRadius: 999,
            px: 2.25,
            py: 1.15,
            textTransform: "none",
            fontWeight: 900,
            color: "white",
            background:
              "linear-gradient(135deg, rgba(30,136,229,1) 0%, rgba(123,31,162,1) 100%)",
            boxShadow: "0 18px 55px rgba(33,150,243,0.30)",
            transition:
              "transform 180ms ease, box-shadow 180ms ease, filter 180ms ease",
            "&:hover": {
              transform: "scale(1.05)",
              filter: "brightness(1.04)",
              boxShadow: "0 24px 70px rgba(123,31,162,0.35)",
            },
          }}
        >
          Go Back to Login
        </Button>
      </Portal>

      <Dialog
        open={otpOpen}
        fullWidth
        maxWidth="sm"
        disableEscapeKeyDown
        onClose={() => {
          // Mandatory OTP modal: do not allow close until verified
        }}
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            sx: {
              backgroundColor: "rgba(10, 15, 25, 0.55)",
              backdropFilter: "blur(10px)",
            },
          },
        }}
        TransitionComponent={Zoom}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                background:
                  "linear-gradient(135deg, rgba(33,150,243,0.20), rgba(156,39,176,0.18))",
                border: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <LockRoundedIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} lineHeight={1.15}>
                Verify your email
              </Typography>
              <Typography variant="body2" color="text.secondary">
                We’ll send a one-time password (OTP) to continue.
              </Typography>
            </Box>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.25} mt={4}>
            <CustomTextField
              fullWidth
              label="Email"
              value={otpEmail}
              onChange={(e) => {
                if (otpStage !== "email") return;
                setOtpEmail(e.target.value);
              }}
              disabled={otpStage !== "email" || otpSending || otpVerifying}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MailOutlineRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              helperText={
                otpStage === "email" && otpEmail.length > 0 && !otpEmailValid
                  ? "Enter a valid email address"
                  : " "
              }
            />

            <Fade in={otpStage !== "email"} unmountOnExit>
              <Box onPaste={handleOtpPaste}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Typography variant="subtitle2" fontWeight={700}>
                    Enter OTP
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<ContentPasteRoundedIcon fontSize="small" />}
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        const digits = String(text || "")
                          .replace(/\D/g, "")
                          .slice(0, OTP_LENGTH);
                        if (!digits) return;
                        setOtpDigits((prev) => {
                          const copy = [...prev];
                          for (let i = 0; i < OTP_LENGTH; i += 1)
                            copy[i] = digits[i] || "";
                          return copy;
                        });
                        const focusIndex = Math.min(
                          digits.length,
                          OTP_LENGTH - 1,
                        );
                        setTimeout(
                          () => otpRefs.current?.[focusIndex]?.focus?.(),
                          50,
                        );
                      } catch {
                        // ignore clipboard permissions
                      }
                    }}
                    disabled={
                      otpVerifying || otpSending || otpStage === "verified"
                    }
                    sx={{ textTransform: "none" }}
                  >
                    Paste
                  </Button>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                  {otpDigits.map((d, idx) => (
                    <TextField
                      key={idx}
                      inputRef={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      value={d}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      disabled={
                        otpVerifying || otpSending || otpStage === "verified"
                      }
                      inputProps={{
                        inputMode: "numeric",
                        pattern: "[0-9]*",
                        maxLength: 1,
                        style: {
                          textAlign: "center",
                          fontWeight: 700,
                          fontSize: 18,
                        },
                      }}
                      sx={{
                        width: 54,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 2,
                          backgroundColor: "rgba(255,255,255,0.85)",
                          transition:
                            "transform 140ms ease, box-shadow 140ms ease",
                          "&.Mui-focused": {
                            transform: "translateY(-1px)",
                            boxShadow: "0 10px 30px rgba(33,150,243,0.16)",
                          },
                        },
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            </Fade>

            <Fade in={Boolean(otpError)} unmountOnExit>
              <Alert severity="error" variant="outlined">
                {otpError}
              </Alert>
            </Fade>

            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              justifyContent="space-between"
            >
              <Button
                variant="contained"
                fullWidth
                disabled={
                  (otpStage === "email" && !otpEmailValid) ||
                  otpSending ||
                  otpVerifying ||
                  (otpStage !== "email" && otpCode.length !== OTP_LENGTH)
                }
                onClick={otpStage === "email" ? sendOtp : verifyOtp}
                sx={{
                  py: 1.2,
                  borderRadius: 2.25,
                  textTransform: "none",
                  fontWeight: 700,
                  background:
                    "linear-gradient(135deg, #1e88e5 0%, #7b1fa2 100%)",
                  boxShadow: "0 14px 40px rgba(33,150,243,0.22)",
                  transition:
                    "transform 160ms ease, box-shadow 160ms ease, filter 160ms ease",
                  "&:hover": {
                    filter: "brightness(1.03)",
                    transform: "translateY(-1px)",
                    boxShadow: "0 18px 50px rgba(33,150,243,0.28)",
                  },
                  "&.Mui-disabled": {
                    background:
                      "linear-gradient(135deg, rgba(30,136,229,0.45), rgba(123,31,162,0.35))",
                    color: "rgba(255,255,255,0.85)",
                  },
                }}
                startIcon={
                  otpSending || otpVerifying ? (
                    <CircularProgress
                      size={18}
                      sx={{ color: "rgba(255,255,255,0.9)" }}
                    />
                  ) : otpStage === "verified" ? (
                    <CheckCircleRoundedIcon />
                  ) : null
                }
              >
                {otpStage === "email"
                  ? "Send OTP"
                  : otpStage === "verified"
                    ? "Verified"
                    : "Verify OTP"}
              </Button>
            </Stack>

            <Fade in={otpStage === "verified"} unmountOnExit>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                justifyContent="center"
                sx={{ pt: 0.5 }}
              >
                <CheckCircleRoundedIcon color="success" />
                <Typography
                  variant="subtitle2"
                  fontWeight={700}
                  color="success.main"
                >
                  Email verified. Unlocking form…
                </Typography>
              </Stack>
            </Fade>
          </Stack>
        </DialogContent>
      </Dialog>

      <Box
        sx={{
          maxWidth: 1120,
          mx: "auto",
          filter: otpVerified ? "none" : "blur(6px)",
          pointerEvents: otpVerified ? "auto" : "none",
          transition: "filter 220ms ease",
        }}
        aria-hidden={!otpVerified}
      >
        <Fade in={introIn} timeout={520}>
          <Stack
            spacing={1.25}
            sx={{
              mb: 3,
              transform: introIn ? "translateY(0px)" : "translateY(10px)",
              transition: "transform 520ms ease",
            }}
          >
            <Typography
              variant="h4"
              fontWeight={900}
              sx={{ letterSpacing: -0.4 }}
            >
              Create Your Organization in Minutes ⚡
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 840 }}
            >
              Set up your company and default admin effortlessly. Every field is
              validated in real-time, so you can move forward with complete
              confidence—no surprises, no errors.
            </Typography>
          </Stack>
        </Fade>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            border: "1px solid rgba(15, 23, 42, 0.08)",
            boxShadow: "0 30px 80px rgba(15,23,42,0.10)",
            background: "rgba(255,255,255,0.84)",
            backdropFilter: "blur(10px)",
          }}
        >
          <Box
            sx={{
              px: { xs: 2, md: 3 },
              py: { xs: 2, md: 2.5 },
              background:
                "linear-gradient(135deg, rgba(33,150,243,0.18) 0%, rgba(156,39,176,0.14) 45%, rgba(255,193,7,0.10) 100%)",
            }}
          >
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={1.5}
              alignItems={{ xs: "flex-start", md: "center" }}
              justifyContent="space-between"
            >
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  Company Onboarding Form
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Fields marked with * are required.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <CheckCircleRoundedIcon color="success" fontSize="small" />
                <Typography variant="body2" fontWeight={700}>
                  Email verified: {otpEmail.trim()}
                </Typography>
              </Stack>
            </Stack>
          </Box>

          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ p: { xs: 2, md: 3 } }}
          >
            <input type="hidden" {...register("currency")} />
            <Stack spacing={2.5}>
              <Fade in={Boolean(lookupError)} unmountOnExit>
                <Alert severity="warning" variant="outlined">
                  {lookupError}
                </Alert>
              </Fade>

              <Fade in={Boolean(submitError)} unmountOnExit>
                <Alert severity="error" variant="outlined">
                  {submitError}
                </Alert>
              </Fade>

              <Typography variant="subtitle1" fontWeight={800}>
                Company details
              </Typography>
              <Grid container spacing={2.25}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="Company name *"
                    placeholder="Acme Inc."
                    {...register("companyName")}
                    error={Boolean(showFieldError("companyName"))}
                    helperText={showFieldError("companyName") || " "}
                    disabled={isSubmitting}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="Phone number *"
                    placeholder="10-digit phone"
                    {...register("phoneNumber")}
                    inputProps={{
                      inputMode: "numeric",
                      maxLength: 10,
                    }}
                    onInput={(e) => {
                      // Remove alphabets and symbols completely
                      e.target.value = e.target.value
                        .replace(/[^\d]/g, "")
                        .slice(0, 10);
                    }}
                    error={Boolean(showFieldError("phoneNumber"))}
                    helperText={
                      showFieldError("phoneNumber")
                    }
                    disabled={isSubmitting}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 12 }}>
                  <CustomTextField
                    fullWidth
                    label="Address *"
                    placeholder="Street, City, State"
                    {...register("address")}
                    error={Boolean(showFieldError("address"))}
                    helperText={showFieldError("address") || " "}
                    disabled={isSubmitting}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name="country"
                    control={control}
                    render={({ field }) => (
                      <CustomTextField
                        select
                        fullWidth
                        label="Country *"
                        {...field}
                        error={Boolean(showFieldError("country"))}
                        helperText={showFieldError("country") || " "}
                        disabled={isSubmitting}
                      >
                        <MenuItem value="" disabled>
                          Select a country
                        </MenuItem>
                        {countries.map((c) => (
                          <MenuItem key={c} value={c}>
                            {c}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Tooltip
                    title="Currency is auto-selected based on your country"
                    placement="top"
                    arrow
                  >
                    <span>
                      <CustomTextField
                        fullWidth
                        label="Currency *"
                        placeholder="Auto-selected"
                        value={formValues?.currency || ""}
                        disabled={true}
                        error={Boolean(showFieldError("currency"))}
                        helperText={
                          (currencyLoading
                            ? "Fetching currency…"
                            : showFieldError("currency")) || " "
                        }
                        sx={{
                          "& .MuiInputBase-root": {
                            opacity: 0.86,
                            cursor: "not-allowed",
                          },
                        }}
                        InputProps={{
                          endAdornment: currencyLoading ? (
                            <InputAdornment position="end">
                              <CircularProgress size={18} />
                            </InputAdornment>
                          ) : null,
                        }}
                      />
                    </span>
                  </Tooltip>
                </Grid>

                {/* <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name="plan"
                    control={control}
                    render={({ field }) => (
                      <CustomTextField
                        select
                        fullWidth
                        label="Plan *"
                        {...field}
                        error={Boolean(showFieldError("plan"))}
                        helperText={showFieldError("plan") || " "}
                        disabled={isSubmitting}
                      >
                        <MenuItem value="" disabled>
                          Select a plan
                        </MenuItem>
                        {plans.map((p) => (
                          <MenuItem
                            key={p.planId || p.id || p.plan}
                            value={p.plan}
                          >
                            {p.plan}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    )}
                  />
                </Grid> */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name="plan"
                    control={control}
                    render={({ field }) => (
                      <CustomTextField
                        select
                        fullWidth
                        label="Plan *"
                        {...field}
                        error={Boolean(showFieldError("plan"))}
                        helperText={showFieldError("plan") || " "}
                        disabled={true} // disabled dropdown
                      >
                        {plans.map((p) => (
                          <MenuItem
                            key={p.planId || p.id || p.plan}
                            value={p.plan}
                          >
                            {p.plan}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    )}
                  />
                </Grid>

                {/* <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name="planType"
                    control={control}
                    render={({ field }) => (
                      <CustomTextField
                        select
                        fullWidth
                        label="Plan type *"
                        {...field}
                        error={Boolean(showFieldError("planType"))}
                        helperText={showFieldError("planType") || " "}
                        disabled={isSubmitting}
                      >
                        <MenuItem value="" disabled>
                          Select plan type
                        </MenuItem>
                        <MenuItem value="Monthly">Monthly</MenuItem>
                        <MenuItem value="Yearly">Yearly</MenuItem>
                      </CustomTextField>
                    )}
                  />
                </Grid> */}

                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name="planType"
                    control={control}
                    render={({ field }) => (
                      <CustomTextField
                        select
                        fullWidth
                        label="Plan type *"
                        {...field}
                        error={Boolean(showFieldError("planType"))}
                        helperText={showFieldError("planType") || " "}
                        disabled={true} // disabled dropdown
                      >
                        <MenuItem value="Monthly">Monthly</MenuItem>
                      </CustomTextField>
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="Work start time *"
                    type="time"
                    {...register("workStartTime")}
                    error={Boolean(showFieldError("workStartTime"))}
                    helperText={showFieldError("workStartTime") || " "}
                    disabled={isSubmitting}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="Work end time *"
                    type="time"
                    {...register("workEndTime")}
                    error={Boolean(showFieldError("workEndTime"))}
                    helperText={showFieldError("workEndTime") || " "}
                    disabled={isSubmitting}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl
                    fullWidth
                    error={Boolean(showFieldError("logo"))}
                    disabled={isSubmitting}
                  >
                    <Typography
                      variant="subtitle2"
                      fontWeight={800}
                      sx={{ mb: 0.75 }}
                    >
                      Company logo (optional)
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Button
                        variant="outlined"
                        onClick={() => setLogoPickerOpen(true)}
                        disabled={isSubmitting}
                        sx={{
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 700,
                          transition:
                            "transform 160ms ease, box-shadow 160ms ease",
                          "&:hover": {
                            transform: "translateY(-1px)",
                            boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
                          },
                        }}
                      >
                        Upload
                      </Button>

                      {formValues?.logo ? (
                        <Stack
                          direction="row"
                          spacing={0.75}
                          alignItems="center"
                          sx={{ minWidth: 0 }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700 }}
                            noWrap
                          >
                            {formValues.logo.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ({formatBytes(formValues.logo.size)})
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() =>
                              setValue("logo", null, {
                                shouldValidate: true,
                                shouldTouch: true,
                                shouldDirty: true,
                              })
                            }
                            aria-label="Remove logo"
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          JPG/JPEG/PNG · &lt; 1MB
                        </Typography>
                      )}
                    </Stack>
                    <FormHelperText>
                      {showFieldError("logo") || " "}
                    </FormHelperText>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl
                    fullWidth
                    error={Boolean(showFieldError("profilePhoto"))}
                    disabled={isSubmitting}
                  >
                    <Typography
                      variant="subtitle2"
                      fontWeight={800}
                      sx={{ mb: 0.75 }}
                    >
                      Profile photo (optional)
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Button
                        variant="outlined"
                        onClick={() => setProfilePhotoPickerOpen(true)}
                        disabled={isSubmitting}
                        sx={{
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 700,
                          transition:
                            "transform 160ms ease, box-shadow 160ms ease",
                          "&:hover": {
                            transform: "translateY(-1px)",
                            boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
                          },
                        }}
                      >
                        Upload
                      </Button>
                      {formValues?.profilePhoto ? (
                        <Stack
                          direction="row"
                          spacing={0.75}
                          alignItems="center"
                          sx={{ minWidth: 0 }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700 }}
                            noWrap
                          >
                            {formValues.profilePhoto.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ({formatBytes(formValues.profilePhoto.size)})
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() =>
                              setValue("profilePhoto", null, {
                                shouldValidate: true,
                                shouldTouch: true,
                                shouldDirty: true,
                              })
                            }
                            aria-label="Remove profile photo"
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          JPG/JPEG/PNG · &lt; 1MB
                        </Typography>
                      )}
                    </Stack>
                    <FormHelperText>
                      {showFieldError("profilePhoto") || " "}
                    </FormHelperText>
                  </FormControl>
                </Grid>
              </Grid>

              <Divider sx={{ my: 0.5 }} />

              <Typography variant="subtitle1" fontWeight={800}>
                Default admin
              </Typography>
              <Grid container spacing={2.25}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="First name *"
                    placeholder="John"
                    {...register("firstName")}
                    error={Boolean(showFieldError("firstName"))}
                    helperText={showFieldError("firstName") || " "}
                    disabled={isSubmitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="Last name *"
                    placeholder="Doe"
                    {...register("lastName")}
                    error={Boolean(showFieldError("lastName"))}
                    helperText={showFieldError("lastName") || " "}
                    disabled={isSubmitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="Email *"
                    value={otpEmail.trim()}
                    InputProps={{ readOnly: true }}
                    helperText="Verified email (locked)"
                    disabled={true}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="Password *"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 6 characters"
                    {...register("password")}
                    error={Boolean(showFieldError("password"))}
                    helperText={showFieldError("password") || " "}
                    disabled={isSubmitting}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={() => setShowPassword((s) => !s)}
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
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    fullWidth
                    label="Confirm password *"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter password"
                    {...register("confirmPassword")}
                    error={Boolean(showFieldError("confirmPassword"))}
                    helperText={showFieldError("confirmPassword") || " "}
                    disabled={isSubmitting}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle confirm password visibility"
                            onClick={() => setShowConfirmPassword((s) => !s)}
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
              </Grid>

              <Box sx={{ pt: 1.5 }}>
                <Tooltip
                  title={
                    showDisabledTooltip ? (
                      <Box sx={{ p: 0.75 }}>
                        <Typography
                          variant="subtitle2"
                          fontWeight={800}
                          sx={{ mb: 0.5 }}
                        >
                          Fix these to continue:
                        </Typography>
                        <Stack spacing={0.4}>
                          {disabledReasons.map((msg) => (
                            <Typography
                              key={msg}
                              variant="caption"
                              sx={{ opacity: 0.92, color: "#fff" }}
                            >
                              • {msg}
                            </Typography>
                          ))}
                        </Stack>
                      </Box>
                    ) : (
                      ""
                    )
                  }
                  placement="top"
                  arrow
                  disableHoverListener={!showDisabledTooltip}
                >
                  <span>
                    <Button
                      type="submit"
                      fullWidth
                      disabled={submitDisabled}
                      sx={{
                        py: 1.35,
                        borderRadius: 2.5,
                        textTransform: "none",
                        fontWeight: 800,
                        letterSpacing: 0.2,
                        color: "white",
                        background:
                          "linear-gradient(135deg, rgba(30,136,229,1) 0%, rgba(123,31,162,1) 100%)",
                        boxShadow: "0 18px 55px rgba(33,150,243,0.22)",
                        transition:
                          "transform 180ms ease, box-shadow 180ms ease, opacity 180ms ease",
                        opacity: submitDisabled ? 0.7 : 1,
                        transform: submitDisabled ? "none" : "translateY(0px)",
                        "&:hover": {
                          transform: submitDisabled
                            ? "none"
                            : "translateY(-1px)",
                          boxShadow: submitDisabled
                            ? "none"
                            : "0 22px 70px rgba(33,150,243,0.28)",
                        },
                        "&.Mui-disabled": {
                          color: "rgba(255,255,255,0.92)",
                          background:
                            "linear-gradient(135deg, rgba(30,136,229,0.45), rgba(123,31,162,0.35))",
                        },
                      }}
                      startIcon={
                        isSubmitting ? (
                          <CircularProgress
                            size={18}
                            sx={{ color: "rgba(255,255,255,0.9)" }}
                          />
                        ) : null
                      }
                    >
                      {isSubmitting ? "Onboarding..." : "Onboard Organization"}
                    </Button>
                  </span>
                </Tooltip>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", textAlign: "center", mt: 1 }}
                >
                  By submitting, you agree to our terms and confirm the
                  information is accurate.
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Paper>
      </Box>

      <Dialog
        open={submitDialog.open}
        onClose={() => {
          if (submitDialog.stage === "submitting") return;
          setSubmitDialog((s) => ({ ...s, open: false }));
        }}
        maxWidth="xs"
        fullWidth
        TransitionComponent={Zoom}
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            sx: {
              backgroundColor: "rgba(2, 6, 23, 0.60)",
              backdropFilter: "blur(10px)",
            },
          },
        }}
      >
        <DialogContent sx={{ py: 3 }}>
          <Stack spacing={1.75} alignItems="center" textAlign="center">
            {submitDialog.stage === "submitting" ? (
              <CircularProgress />
            ) : submitDialog.stage === "success" ? (
              <CheckCircleRoundedIcon color="success" sx={{ fontSize: 46 }} />
            ) : (
              <Alert severity="error" variant="outlined" sx={{ width: "100%" }}>
                {submitDialog.message}
              </Alert>
            )}

            {submitDialog.stage !== "error" && (
              <>
                <Typography variant="h6" fontWeight={900}>
                  {submitDialog.stage === "success" ? "Done" : "Working…"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {submitDialog.message}
                </Typography>
              </>
            )}

            {submitDialog.stage === "error" && (
              <Button
                variant="contained"
                onClick={() => setSubmitDialog((s) => ({ ...s, open: false }))}
                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 800 }}
              >
                Close
              </Button>
            )}
          </Stack>
        </DialogContent>
      </Dialog>

      <SquareImagePickerDialog
        open={logoPickerOpen}
        title="Select company logo"
        noCrop
        onClose={() => setLogoPickerOpen(false)}
        onPick={({ file }) => {
          setValue("logo", file || null, {
            shouldValidate: true,
            shouldTouch: true,
            shouldDirty: true,
          });
        }}
      />

      <SquareImagePickerDialog
        open={profilePhotoPickerOpen}
        title="Select profile photo"
        cropShape="round"
        onClose={() => setProfilePhotoPickerOpen(false)}
        onPick={({ file }) => {
          setValue("profilePhoto", file || null, {
            shouldValidate: true,
            shouldTouch: true,
            shouldDirty: true,
          });
        }}
      />

      <Dialog
        open={leaveDialogOpen}
        onClose={cancelLeave}
        maxWidth="xs"
        fullWidth
        TransitionComponent={Zoom}
      >
        <DialogTitle sx={{ fontWeight: 900 }}>
          Are you sure you want to leave onboarding?
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Your changes won’t be saved.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2.25 }}>
          <Button
            onClick={cancelLeave}
            sx={{ textTransform: "none", fontWeight: 800 }}
          >
            No
          </Button>
          <Button
            onClick={confirmLeave}
            variant="contained"
            color="error"
            sx={{ textTransform: "none", fontWeight: 900, borderRadius: 2 }}
          >
            Yes
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
}

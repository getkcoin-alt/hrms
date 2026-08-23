

// import React, { useState, useEffect } from "react";
// import { Box, TextField, Button, Typography, InputAdornment, IconButton, Grid, styled } from "@mui/material";
// import { Visibility, VisibilityOff } from "@mui/icons-material";
// import { authService } from "../../api";
// import { Link, useNavigate } from "react-router-dom";
// import { useAuth } from "../../hooks/useAuth";
// import { useProfile } from "../../context/useProfile";
// import { useSubscription } from "../../hooks/useSubscription";
// import { toastAPI } from "../../services/toastBridge";
// import { getErrorMessage } from "../../utils/apiGuards";
// import { isEntityInactive } from "../../utils/statusFilters";

// const INACTIVE_ACCOUNT_MESSAGE =
//   "Your account is inactive. Please contact the super admin.";

// const CustomTextField = styled(TextField)({
//   "& .MuiInputBase-input": {
//     color: "var(--color-black)",
//     backgroundColor: "var(--color-surface)",
//     padding: "11px 20px",
//     fontSize: "14px",
//   },
//   "& .MuiOutlinedInput-root": {
//     "& fieldset": { borderColor: "var(--color-border-strong)" },
//     "&:hover fieldset": { borderColor: "var(--color-black)" },
//     "&.Mui-focused fieldset": { borderColor: "var(--color-primary)", boxShadow: "none" },
//   },
// });

// const CustomOTP = styled(TextField)({
//   "& .MuiInputBase-input": {
//     color: "var(--color-black)",
//     backgroundColor: "var(--color-surface)",
//     padding: "11px 20px",
//     fontSize: "14px",
//   },
//   "& .MuiOutlinedInput-root": {
//     "& fieldset": { borderColor: "var(--color-border-strong)" },
//     "&:hover fieldset": { borderColor: "var(--color-border-strong)" },
//     "&.Mui-focused fieldset": { borderColor: "var(--color-primary)", boxShadow: "none" },
//   },
// });

// const Login = () => {
//   const { login } = useAuth();
//   const navigate = useNavigate();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [otp, setOtp] = useState("");
//   const [isOTPMode, setIsOTPMode] = useState(false);
//   const [otpSent, setOtpSent] = useState(false);
//   const [timer, setTimer] = useState(0);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showResend, setShowResend] = useState(false);

//   const isValidEmail =
//     email.trim() && email.includes("@") && email.includes(".");

//   useEffect(() => {
//     localStorage.removeItem("resetToken");
//   }, []);

//   // Timer countdown
//   useEffect(() => {
//     let interval = null;
//     if (timer > 0) {
//       interval = setInterval(() => {
//         setTimer((prev) => {
//           if (prev <= 1) {
//             setShowResend(true);
//             return 0;
//           }
//           return prev - 1;
//         });
//       }, 1000);
//     }
//     return () => clearInterval(interval);
//   }, [timer]);

//   const startTimer = () => {
//     setTimer(60);
//     setShowResend(false);
//   };

//   const { refreshProfile, clearProfileCache } = useProfile();
//   const { initFromLogin, refreshFeatures } = useSubscription();

//   const finalizeLogin = async (result) => {
//     const token = result?.token;
//     const user = result?.user || result?.data?.user || {};
//     const userRole = user?.role || result?.role || "";

//     if (
//       isEntityInactive(user, [
//         "isActive",
//         "status",
//         "active",
//         "employeeStatus",
//         "userStatus",
//       ])
//     ) {
//       localStorage.removeItem("token");
//       localStorage.removeItem("role");
//       toastAPI.error(INACTIVE_ACCOUNT_MESSAGE);
//       return;
//     }

//     if (!token) {
//       toastAPI.error(result?.message || "Login failed. Please try again.");
//       return;
//     }

//     clearProfileCache();
//     login(token, userRole);

//     // Init subscription features — try from login response first, fallback to API fetch
//     if (user?.allowedFeatures?.length) {
//       initFromLogin(user.allowedFeatures, user.planName || null);
//     } else if (userRole === "admin" || userRole === "employee") {
//       // Backend may not include features in login response yet — fetch separately
//       refreshFeatures();
//     }

//     try {
//       await Promise.resolve(refreshProfile());
//     } catch (error) {
//       console.error("Profile refresh failed after login:", error);
//     }

//     window.dispatchEvent(
//       new CustomEvent("auth-login", { detail: { role: userRole } }),
//     );

//     navigate("/dashboard", { replace: true });
//   };

//   // Send OTP API call
//   const handleSendOTP = async () => {
//     if (!isValidEmail) {
//       return;
//     }

//     try {
//       const res = await authService.sendLoginOTP({ email: email.trim() });
//       if (res?.success) {
//         setOtpSent(true);
//         setOtp("");
//         startTimer();
//         setShowResend(false);
//       } else {
//         toastAPI.error(res?.data);
//       }
//     } catch (err) {
//       toastAPI.error(getErrorMessage(err, "Failed to send OTP."));
//     }
//   };

//   // Verify OTP + Login
//   const handleVerifyLogin = async () => {
//     if (otp.length !== 6) return;

//     // startLoading();
//     try {
//       const credentials = {
//         email: email.trim(),
//         otp: otp.trim(),
//       };

//       // Use your verify OTP endpoint
//       const result = await authService.verifyLoginOTP(credentials);

//       if (result?.success) {
//         await finalizeLogin(result);
//       } else {
//         toastAPI.error(result?.message);
//       }
//     } catch (error) {
//       toastAPI.error(getErrorMessage(error, "OTP login failed."));
//     }
//   };

//   // Normal password login (your original logic)
//   const handlePasswordLogin = async () => {
//     if (!isValidEmail || password.length < 6) return;
//     try {
//       const credentials = {
//         email: email.trim(),
//         password: password.trim(),
//       };
//       const result = await authService.login(credentials);
//       if (result?.success) {
//         await finalizeLogin(result);
//       } else {
//         toastAPI.error(result?.message);
//       }
//     } catch (error) {
//       toastAPI.error(getErrorMessage(error, "Login failed."));
//     }
//   };

//   // Main action handler
//   const handleMainAction = () => {
//     if (!isOTPMode) {
//       handlePasswordLogin();
//     } else if (!otpSent) {
//       handleSendOTP();
//     } else {
//       handleVerifyLogin();
//     }
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     handleMainAction();
//   };

//   const handleOtpChange = (index, value) => {
//     if (isNaN(value) || value.length > 1) return;
//     const newOtp = otp.split("");
//     newOtp[index] = value;
//     setOtp(newOtp.join(""));
//     if (value && index < 5) {
//       document.getElementById(`otp-input-${index + 1}`)?.focus();
//     }
//   };

//   const handleOtpKeyDown = (index, e) => {
//     if (e.key === "Backspace" && !otp[index] && index > 0) {
//       document.getElementById(`otp-input-${index - 1}`)?.focus();
//     }
//   };

//   const formatTimer = () => {
//     const minutes = String(Math.floor(timer / 60)).padStart(2, "0");
//     const seconds = String(timer % 60).padStart(2, "0");
//     return `${minutes}:${seconds}`;
//   };

//   // Determine button text & disabled state
//   const getButtonText = () => {
//     if (!isOTPMode) return "Login";
//     if (!otpSent) return "Send OTP";
//     return "Verify & Login";
//   };

//   const isButtonDisabled = () => {
//     if (!isValidEmail) return true;
//     if (!isOTPMode) return password.length < 6;
//     if (!otpSent) return false; // can always send if email valid
//     return otp.length !== 6;
//   };

//   return (
//     <Box
//       sx={{
//         minHeight: "94vh",
//         backgroundColor: "transparent",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//       }}
//     >
//       <Grid
//         sx={{
//           borderRadius: "8px",
//           overflow: "hidden",
//           width: "100%",
//           maxWidth: { xs: "400px", md: "1200px" },
//         }}
//       >
//         <Grid container sx={{ height: { xs: "auto", md: "700px" } }}>
//           {/* Left - Form */}
//           <Grid size={{ xs: 12, md: 6 }}>
//             <Box
//               component="form"
//               onSubmit={handleSubmit}
//               sx={{
//                 p: { xs: 4, md: 8 },
//                 backgroundColor: "#fbfbfb",
//                 height: "100%",
//                 display: "flex",
//                 flexDirection: "column",
//                 justifyContent: "center",
//               }}
//             >
//               <Typography variant="h6" color="var(--color-text-tertiary)" gutterBottom>
//                 Welcome back! 👋
//               </Typography>
//               <Typography
//                 variant="h3"
//                 fontWeight="bold"
//                 color="var(--color-black)"
//                 gutterBottom
//                 mb={4}
//               >
//                 Login to your account
//               </Typography>

//               {/* Email */}
//               <Typography
//                 variant="body2"
//                 component="label"
//                 display="block"
//                 sx={{ mb: 0.5, color: "var(--color-black)" }}
//               >
//                 Email
//               </Typography>
//               <CustomTextField
//                 fullWidth
//                 placeholder="Please enter email"
//                 variant="outlined"
//                 size="small"
//                 value={email}
//                 onChange={(e) => {
//                   setEmail(e.target.value);
//                   // Reset OTP flow if email changes after sending
//                   if (otpSent) {
//                     setOtpSent(false);
//                     setOtp("");
//                     setTimer(0);
//                     setShowResend(false);
//                   }
//                 }}
//                 sx={{ mb: 3 }}
//               />

//               {/* Password or OTP */}
//               <Typography
//                 variant="body2"
//                 component="label"
//                 display="block"
//                 sx={{ mb: 0.5, color: "var(--color-black)" }}
//               >
//                 {isOTPMode ? "OTP" : "Password"}
//               </Typography>

//               {!isOTPMode ? (
//                 <CustomTextField
//                   fullWidth
//                   placeholder="Enter password"
//                   type={showPassword ? "text" : "password"}
//                   variant="outlined"
//                   size="small"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   sx={{ mb: 2 }}
//                   InputProps={{
//                     endAdornment: (
//                       <InputAdornment position="end">
//                         <IconButton
//                           onClick={() => setShowPassword(!showPassword)}
//                           edge="end"
//                           size="small"
//                         >
//                           {showPassword ? <VisibilityOff /> : <Visibility />}
//                         </IconButton>
//                       </InputAdornment>
//                     ),
//                   }}
//                 />
//               ) : (
//                 <>
//                   {otpSent ? (
//                     <>
//                       <Box
//                         sx={{
//                           width: "100%",
//                           maxWidth: "100%",
//                           height: "fit-content",
//                           backgroundColor: "#fbfbfb",
//                           borderRadius: 1,
//                           display: "flex",
//                           alignItems: "center",
//                           justifyContent: "center",
//                           gap: 3,
//                         }}
//                       >
//                         {[...Array(6)].map((_, index) => (
//                           <Box
//                             key={index}
//                             sx={{ position: "relative", width: 100 }}
//                           >
//                             <CustomOTP
//                               id={`otp-input-${index}`}
//                               type="text"
//                               inputProps={{
//                                 maxLength: 1,
//                                 style: {
//                                   textAlign: "center",
//                                   fontSize: "20px",
//                                   fontWeight: "600",
//                                   color: "var(--color-black)",
//                                   width: "100%",
//                                   height: "100%",
//                                   padding: "10px 0px",
//                                   background: "var(--color-surface)",
//                                   caretColor: "var(--color-indigo-400-alt2)",
//                                 },
//                               }}
//                               InputProps={{ disableUnderline: false, p: 3 }}
//                               value={otp[index] || ""}
//                               onChange={(e) =>
//                                 handleOtpChange(index, e.target.value)
//                               }
//                               onKeyDown={(e) => handleOtpKeyDown(index, e)}
//                               sx={{
//                                 "& .MuiInputBase-root": { padding: 0 },
//                               }}
//                             />
//                           </Box>
//                         ))}
//                       </Box>

//                       <Box
//                         sx={{
//                           display: "flex",
//                           justifyContent: "flex-end",
//                           mt: 1.5,
//                           mb: 2,
//                         }}
//                       >
//                         {showResend ? (
//                           <Link
//                             component="button"
//                             onClick={handleSendOTP}
//                             sx={{
//                               color: "var(--color-blue-500-alt2)",
//                               fontSize: "14px",
//                               textDecoration: "underline",
//                             }}
//                           >
//                             Resend OTP
//                           </Link>
//                         ) : (
//                           <Typography
//                             variant="caption"
//                             sx={{ color: "var(--color-neutral-600-alt3)", fontSize: "14px" }}
//                           >
//                             {formatTimer()}
//                           </Typography>
//                         )}
//                       </Box>
//                     </>
//                   ) : (
//                     <Typography
//                       variant="body2"
//                       color="text.secondary"
//                       sx={{ mb: 2 }}
//                     >
//                       We will send a 6-digit OTP to your email
//                     </Typography>
//                   )}
//                 </>
//               )}

//               {/* Switch mode link */}
//               <Box sx={{ textAlign: "center", my: 2 }}>
//                 <Typography
//                   variant="body2"
//                   color="var(--color-indigo-400-alt2)"
//                   sx={{
//                     cursor: "pointer",
//                     textDecoration: "underline",
//                     display: "inline",
//                   }}
//                   onClick={() => {
//                     setIsOTPMode(!isOTPMode);
//                     setOtpSent(false);
//                     setOtp("");
//                     setTimer(0);
//                     setShowResend(false);
//                     setPassword("");
//                   }}
//                 >
//                   {isOTPMode ? "Login with Password" : "Login with OTP"}
//                 </Typography>
//               </Box>

//               {/* Main Button */}
//               <Button
//                 fullWidth
//                 disabled={isButtonDisabled()}
//                 variant="contained"
//                 type="submit"
//                 sx={{
//                   width: "100%",
//                   backgroundColor: "var(--color-indigo-400-alt2)",
//                   borderRadius: "4px",
//                   py: 1.2,
//                   fontSize: "16px",
//                   color: "var(--color-surface)",
//                   textTransform: "none",
//                   mb: 2,
//                   ":disabled": {
//                     backgroundColor: "var(--color-indigo-200-alt2)",
//                     color: "var(--color-black)",
//                   },
//                 }}
//               >
//                 {getButtonText()}
//               </Button>

//               {/* Forgot Password */}
//               <Box textAlign="end">
//                 <Link
//                   to="/forget-password"
//                   underline="none"
//                   sx={{ color: "var(--color-blue-500-alt2)", fontSize: "14px" }}
//                 >
//                   Forget Password?
//                 </Link>
//               </Box>
//             </Box>
//           </Grid>

//           {/* Right side image */}
//           <Grid
//             size={{ xs: 12, md: 6 }}
//             sx={{
//               display: { xs: "none", md: "flex" },
//               alignItems: "center",
//               justifyContent: "center",
//               p: 4,
//             }}
//           >
//             <Box
//               component="img"
//               src="/assets/images/login.svg"
//               alt="Login Illustration"
//               sx={{
//                 maxWidth: "100%",
//                 maxHeight: "100%",
//                 objectFit: "contain",
//               }}
//             />
//           </Grid>
//         </Grid>
//       </Grid>
//     </Box>
//   );
// };

// export default Login;


import React, { useState, useEffect } from "react";
import { Box, TextField, Button, Typography, InputAdornment, IconButton, Grid, styled } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { authService } from "../../api";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useProfile } from "../../context/useProfile";
import { useSubscription } from "../../hooks/useSubscription";
import { toastAPI } from "../../services/toastBridge";
import { getErrorMessage } from "../../utils/apiGuards";
import { isEntityInactive } from "../../utils/statusFilters";
import { STANDALONE_MODE } from "../../config/runtime";

const INACTIVE_ACCOUNT_MESSAGE =
  "Your account is inactive. Please contact the super admin.";

const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black)",
    backgroundColor: "var(--color-surface)",
    padding: "11px 20px",
    fontSize: "14px",
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "var(--color-border-strong)" },
    "&:hover fieldset": { borderColor: "var(--color-black)" },
    "&.Mui-focused fieldset": { borderColor: "var(--color-primary)", boxShadow: "none" },
  },
});

const CustomOTP = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black)",
    backgroundColor: "var(--color-surface)",
    padding: "11px 20px",
    fontSize: "14px",
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "var(--color-border-strong)" },
    "&:hover fieldset": { borderColor: "var(--color-border-strong)" },
    "&.Mui-focused fieldset": { borderColor: "var(--color-primary)", boxShadow: "none" },
  },
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    STANDALONE_MODE ? "demo@hrms.local" : "",
  );
  const [password, setPassword] = useState(
    STANDALONE_MODE ? "demo123" : "",
  );
  const [otp, setOtp] = useState("");
  const [isOTPMode, setIsOTPMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [timer, setTimer] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showResend, setShowResend] = useState(false);

  const isValidEmail =
    email.trim() && email.includes("@") && email.includes(".");

  useEffect(() => {
    localStorage.removeItem("resetToken");
  }, []);

  // Timer countdown
  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setShowResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const startTimer = () => {
    setTimer(60);
    setShowResend(false);
  };

  const { refreshProfile, clearProfileCache } = useProfile();
  const { initFromLogin, refreshFeatures } = useSubscription();

  const finalizeLogin = async (result) => {
    const token = result?.token;
    const user = result?.user || result?.data?.user || {};
    const userRole = user?.role || result?.role || "";

    if (
      isEntityInactive(user, [
        "isActive",
        "status",
        "active",
        "employeeStatus",
        "userStatus",
      ])
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      toastAPI.error(INACTIVE_ACCOUNT_MESSAGE);
      return;
    }

    if (!token) {
      toastAPI.error(result?.message || "Login failed. Please try again.");
      return;
    }

    clearProfileCache();
    login(token, userRole);

    // Init subscription features — try from login response first, fallback to API fetch
    if (user?.allowedFeatures?.length) {
      initFromLogin(user.allowedFeatures, user.planName || null);
    } else if (userRole === "admin" || userRole === "employee") {
      // Backend may not include features in login response yet — fetch separately
      refreshFeatures();
    }

    try {
      await Promise.resolve(refreshProfile());
    } catch (error) {
      console.error("Profile refresh failed after login:", error);
    }

    window.dispatchEvent(
      new CustomEvent("auth-login", { detail: { role: userRole } }),
    );

    window.location.href = "/dashboard";
  };

  // Send OTP API call
  const handleSendOTP = async () => {
    if (!isValidEmail) {
      return;
    }

    try {
      const res = await authService.sendLoginOTP({ email: email.trim() });
      if (res?.success) {
        setOtpSent(true);
        setOtp("");
        startTimer();
        setShowResend(false);
      } else {
        toastAPI.error(res?.data);
      }
    } catch (err) {
      toastAPI.error(getErrorMessage(err, "Failed to send OTP."));
    }
  };

  // Verify OTP + Login
  const handleVerifyLogin = async () => {
    if (otp.length !== 6) return;

    // startLoading();
    try {
      const credentials = {
        email: email.trim(),
        otp: otp.trim(),
      };

      // Use your verify OTP endpoint
      const result = await authService.verifyLoginOTP(credentials);

      if (result?.success) {
        await finalizeLogin(result);
      } else {
        toastAPI.error(result?.message);
      }
    } catch (error) {
      toastAPI.error(getErrorMessage(error, "OTP login failed."));
    }
  };

  // Normal password login (your original logic)
  const handlePasswordLogin = async () => {
    if (!isValidEmail || password.length < 6) return;
    try {
      const credentials = {
        email: email.trim(),
        password: password.trim(),
      };
      const result = await authService.login(credentials);
      if (result?.success) {
        await finalizeLogin(result);
      } else {
        toastAPI.error(result?.message);
      }
    } catch (error) {
      toastAPI.error(getErrorMessage(error, "Login failed."));
    }
  };

  // Main action handler
  const handleMainAction = () => {
    if (!isOTPMode) {
      handlePasswordLogin();
    } else if (!otpSent) {
      handleSendOTP();
    } else {
      handleVerifyLogin();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleMainAction();
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value) || value.length > 1) return;
    const newOtp = otp.split("");
    newOtp[index] = value;
    setOtp(newOtp.join(""));
    if (value && index < 5) {
      document.getElementById(`otp-input-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-input-${index - 1}`)?.focus();
    }
  };

  const formatTimer = () => {
    const minutes = String(Math.floor(timer / 60)).padStart(2, "0");
    const seconds = String(timer % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  // Determine button text & disabled state
  const getButtonText = () => {
    if (STANDALONE_MODE) return "Open Demo Dashboard";
    if (!isOTPMode) return "Login";
    if (!otpSent) return "Send OTP";
    return "Verify & Login";
  };

  const isButtonDisabled = () => {
    if (STANDALONE_MODE) return false;
    if (!isValidEmail) return true;
    if (!isOTPMode) return password.length < 6;
    if (!otpSent) return false; // can always send if email valid
    return otp.length !== 6;
  };

  return (
    <Box
      sx={{
        minHeight: "94vh",
        backgroundColor: "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Grid
        sx={{
          borderRadius: "8px",
          overflow: "hidden",
          width: "100%",
          maxWidth: { xs: "400px", md: "1200px" },
        }}
      >
        <Grid container sx={{ height: { xs: "auto", md: "700px" } }}>
          {/* Left - Form */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              component="form"
              onSubmit={handleSubmit}
              sx={{
                p: { xs: 4, md: 8 },
                backgroundColor: "#fbfbfb",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <Typography variant="h6" color="var(--color-text-tertiary)" gutterBottom>
                Welcome back! 👋
              </Typography>
              <Typography
                variant="h3"
                fontWeight="bold"
                color="var(--color-black)"
                gutterBottom
                mb={4}
              >
                Login to your account
              </Typography>

              {STANDALONE_MODE && (
                <Box
                  sx={{
                    mb: 3,
                    p: 2,
                    borderRadius: 1,
                    color: "var(--color-indigo-400-alt2)",
                    backgroundColor: "var(--color-indigo-100)",
                  }}
                >
                  <Typography variant="body2" fontWeight={600}>
                    Frontend demo mode
                  </Typography>
                  <Typography variant="caption">
                    No backend is connected. The demo credentials below are
                    handled entirely in your browser.
                  </Typography>
                </Box>
              )}

              {/* Email */}
              <Typography
                variant="body2"
                component="label"
                display="block"
                sx={{ mb: 0.5, color: "var(--color-black)" }}
              >
                Email
              </Typography>
              <CustomTextField
                fullWidth
                placeholder="Please enter email"
                variant="outlined"
                size="small"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  // Reset OTP flow if email changes after sending
                  if (otpSent) {
                    setOtpSent(false);
                    setOtp("");
                    setTimer(0);
                    setShowResend(false);
                  }
                }}
                sx={{ mb: 3 }}
              />

              {/* Password or OTP */}
              <Typography
                variant="body2"
                component="label"
                display="block"
                sx={{ mb: 0.5, color: "var(--color-black)" }}
              >
                {isOTPMode ? "OTP" : "Password"}
              </Typography>

              {!isOTPMode ? (
                <CustomTextField
                  fullWidth
                  placeholder="Enter password"
                  type={showPassword ? "text" : "password"}
                  variant="outlined"
                  size="small"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  sx={{ mb: 2 }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              ) : (
                <>
                  {otpSent ? (
                    <>
                      <Box
                        sx={{
                          width: "100%",
                          maxWidth: "100%",
                          height: "fit-content",
                          backgroundColor: "#fbfbfb",
                          borderRadius: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 3,
                        }}
                      >
                        {[...Array(6)].map((_, index) => (
                          <Box
                            key={index}
                            sx={{ position: "relative", width: 100 }}
                          >
                            <CustomOTP
                              id={`otp-input-${index}`}
                              type="text"
                              inputProps={{
                                maxLength: 1,
                                style: {
                                  textAlign: "center",
                                  fontSize: "20px",
                                  fontWeight: "600",
                                  color: "var(--color-black)",
                                  width: "100%",
                                  height: "100%",
                                  padding: "10px 0px",
                                  background: "var(--color-surface)",
                                  caretColor: "var(--color-indigo-400-alt2)",
                                },
                              }}
                              InputProps={{ disableUnderline: false, p: 3 }}
                              value={otp[index] || ""}
                              onChange={(e) =>
                                handleOtpChange(index, e.target.value)
                              }
                              onKeyDown={(e) => handleOtpKeyDown(index, e)}
                              sx={{
                                "& .MuiInputBase-root": { padding: 0 },
                              }}
                            />
                          </Box>
                        ))}
                      </Box>

                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                          mt: 1.5,
                          mb: 2,
                        }}
                      >
                        {showResend ? (
                          <Link
                            component="button"
                            onClick={handleSendOTP}
                            sx={{
                              color: "var(--color-blue-500-alt2)",
                              fontSize: "14px",
                              textDecoration: "underline",
                            }}
                          >
                            Resend OTP
                          </Link>
                        ) : (
                          <Typography
                            variant="caption"
                            sx={{ color: "var(--color-neutral-600-alt3)", fontSize: "14px" }}
                          >
                            {formatTimer()}
                          </Typography>
                        )}
                      </Box>
                    </>
                  ) : (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      We will send a 6-digit OTP to your email
                    </Typography>
                  )}
                </>
              )}

              {/* Switch mode link */}
              {!STANDALONE_MODE && <Box sx={{ textAlign: "center", my: 2 }}>
                <Typography
                  variant="body2"
                  color="var(--color-indigo-400-alt2)"
                  sx={{
                    cursor: "pointer",
                    textDecoration: "underline",
                    display: "inline",
                  }}
                  onClick={() => {
                    setIsOTPMode(!isOTPMode);
                    setOtpSent(false);
                    setOtp("");
                    setTimer(0);
                    setShowResend(false);
                    setPassword("");
                  }}
                >
                  {isOTPMode ? "Login with Password" : "Login with OTP"}
                </Typography>
              </Box>}

              {/* Main Button */}
              <Button
                fullWidth
                disabled={isButtonDisabled()}
                variant="contained"
                type="submit"
                sx={{
                  width: "100%",
                  backgroundColor: "var(--color-indigo-400-alt2)",
                  borderRadius: "4px",
                  py: 1.2,
                  fontSize: "16px",
                  color: "var(--color-surface)",
                  textTransform: "none",
                  mb: 2,
                  ":disabled": {
                    backgroundColor: "var(--color-indigo-200-alt2)",
                    color: "var(--color-black)",
                  },
                }}
              >
                {getButtonText()}
              </Button>

              {/* Forgot Password */}
              {!STANDALONE_MODE && <Box textAlign="end">
                <Link
                  to="/forget-password"
                  underline="none"
                  sx={{ color: "var(--color-blue-500-alt2)", fontSize: "14px" }}
                >
                  Forget Password?
                </Link>
              </Box>}
            </Box>
          </Grid>

          {/* Right side image */}
          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              justifyContent: "center",
              p: 4,
            }}
          >
            <Box
              component="img"
              src="/assets/images/login.svg"
              alt="Login Illustration"
              sx={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
              }}
            />
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Login;

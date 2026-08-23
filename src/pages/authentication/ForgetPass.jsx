import React, { useState, useEffect } from "react";
import { Box, TextField, Button, Typography, Link, Stack, InputAdornment, IconButton, Grid, styled } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { authService } from "../../api";
import { toastAPI } from "../../services/toastBridge";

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

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [timer, setTimer] = useState(0);
  const [showResend, setShowResend] = useState(false);

  const isValidEmail =
    email.trim() && email.includes("@") && email.includes(".");

  // Load state from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("forgotPasswordState");
    if (savedData) {
      const data = JSON.parse(savedData);
      setEmail(data.email || "");
      setStep(data.step || 1);

      // Calculate remaining timer if OTP was sent
      if (data.otpSentAt && data.step === 2) {
        const elapsed = Math.floor((Date.now() - data.otpSentAt) / 1000);
        const remaining = 60 - elapsed;
        if (remaining > 0) {
          setTimer(remaining);
          setShowResend(false);
        } else {
          setTimer(0);
          setShowResend(true);
        }
      }
    }
  }, []);

  // Save state to localStorage whenever step/email changes
  useEffect(() => {
    if (email || step > 1) {
      localStorage.setItem(
        "forgotPasswordState",
        JSON.stringify({
          // email,
          step,
          otpSentAt: step === 2 ? Date.now() - (60 - timer) * 1000 : undefined,
        }),
      );
    }
  }, [email, step, timer]);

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

  const formatTimer = () => {
    const minutes = String(Math.floor(timer / 60)).padStart(2, "0");
    const seconds = String(timer % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  // Step 1: Send OTP
  const handleSendOTP = async () => {
    if (!isValidEmail) return;

    // startLoading();
    try {
      const res = await authService.sendResetPasswordOTP({
        email: email.trim(),
      });
      if (res?.success) {
        setStep(2);
        startTimer();
      } else {
        // handle error
        // console.log("Send OTP failed");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async () => {
    if (otp.length !== 6) return;

    // startLoading();
    try {
      const res = await authService.verifyResetOTP({
        // email: email.trim(),
        otp: otp.trim(),
      });
      if (res?.success) {
        const resetToken = res?.resetToken;

        if (resetToken) {
          // Save reset token
          localStorage.setItem("resetToken", resetToken);

          // Set auto-remove timer (6 minutes = 360000 ms)
          setTimeout(() => {
            localStorage.removeItem("resetToken");
            // console.log("Reset token expired and removed from localStorage");
          }, 360000);

          setStep(3);
        }
      } else {
        // invalid OTP
        // console.log("Invalid OTP");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async () => {
    if (newPassword.length < 6 || newPassword !== confirmPassword) return;

    const resetToken = localStorage.getItem("resetToken");

    if (!resetToken) {
      console.error("No reset token found. Please verify OTP again.");
      // Optional: setStep(2); ya error show karo
      return;
    }

    try {
      const res = await authService.resetPassword(
        {
          email: email.trim(),
          newPassword: newPassword.trim(),
          confirmPassword: confirmPassword.trim(),
        },
        resetToken, // ← extra parameter for token
      );
      // console.log('result', res)
      if (res?.success) {
        navigate("/login");
        localStorage.removeItem("resetToken");
        localStorage.removeItem("forgotPasswordState");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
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

  const getButtonText = () => {
    if (step === 1) return "Next";
    if (step === 2) return "Verify";
    return "Create New Password";
  };

  const isButtonDisabled = () => {
    if (step === 1) return !isValidEmail;
    if (step === 2) return otp.length !== 6;
    return newPassword.length < 6 || newPassword !== confirmPassword;
  };

  const handleBackToLogin = () => {
    localStorage.removeItem("forgotPasswordState");
    navigate("/login");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step === 1) handleSendOTP();
    else if (step === 2) handleVerifyOTP();
    else handleResetPassword();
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
                backgroundColor: "#fefefe",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <Typography
                variant="h3"
                fontWeight="bold"
                color="var(--color-black)"
                gutterBottom
                mb={2}
              >
                {step === 1
                  ? "Forgot Password?"
                  : step === 2
                    ? "Verify OTP"
                    : "Create New Password"}
              </Typography>

              <Typography variant="body1" color="var(--color-text-tertiary)" mb={4}>
                {step === 1
                  ? "Enter your email to reset password"
                  : step === 2
                    ? "We have sent a 6-digit OTP to your email"
                    : "Enter your new password"}
              </Typography>

              {/* Email (visible in step 1, read-only in later steps) */}
              {(step === 1 || step === 2) && (
                <>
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
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={step === 2}
                    sx={{ mb: 3 }}
                  />
                </>
              )}

              {/* OTP Input - Step 2 */}
              {step === 2 && (
                <>
                  <Typography
                    variant="body2"
                    component="label"
                    display="block"
                    sx={{ mb: 0.5, color: "var(--color-black)" }}
                  >
                    OTP
                  </Typography>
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
                          sx={{ "& .MuiInputBase-root": { padding: 0 } }}
                        />
                      </Box>
                    ))}
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      mb: 3,
                      mt: 3,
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
                      <Typography variant="caption" sx={{ color: "var(--color-neutral-600-alt3)" }}>
                        {formatTimer()}
                      </Typography>
                    )}
                  </Box>
                </>
              )}

              {/* New Password & Confirm - Step 3 */}
              {step === 3 && (
                <>
                  <Typography
                    variant="body2"
                    component="label"
                    display="block"
                    sx={{ mb: 0.5, color: "var(--color-black)" }}
                  >
                    New Password
                  </Typography>
                  <CustomTextField
                    fullWidth
                    placeholder="Enter new password"
                    type={showNewPassword ? "text" : "password"}
                    variant="outlined"
                    size="small"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    sx={{ mb: 3 }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            edge="end"
                            size="small"
                          >
                            {showNewPassword ? (
                              <VisibilityOff />
                            ) : (
                              <Visibility />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Typography
                    variant="body2"
                    component="label"
                    display="block"
                    sx={{ mb: 0.5, color: "var(--color-black)" }}
                  >
                    Confirm New Password
                  </Typography>
                  <CustomTextField
                    fullWidth
                    placeholder="Confirm new password"
                    type={showConfirmPassword ? "text" : "password"}
                    variant="outlined"
                    size="small"
                    sx={{ mb: 3 }}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            edge="end"
                            size="small"
                          >
                            {showConfirmPassword ? (
                              <VisibilityOff />
                            ) : (
                              <Visibility />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </>
              )}

              {/* Main Action Button */}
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
                  mb: 3,
                  ":disabled": {
                    backgroundColor: "var(--color-indigo-200-alt2)",
                    color: "var(--color-black)",
                  },
                }}
              >
                {getButtonText()}
              </Button>

              {/* Back to Login */}
              <Box textAlign="center">
                <Link
                  component="button"
                  onClick={handleBackToLogin}
                  sx={{
                    color: "var(--color-blue-400)",
                    fontSize: "14px",
                    textDecoration: "none",
                  }}
                >
                  ← Return to Login Page
                </Link>
              </Box>
            </Box>
          </Grid>

          {/* Right side image (optional, same as login) */}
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
              alt="Forgot Password Illustration"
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

export default ForgotPassword;

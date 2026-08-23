import React from "react";
import useToast from "../../hooks/useToast";
import {
  Snackbar,
  Alert,
  Box,
  IconButton,
  Slide,
  styled,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { Warning } from "@mui/icons-material";

const TOAST_WIDTH = 360;
const TOAST_GAP = 8;

// Better gradients (darker for better contrast)
const getGradientBackground = (type) => {
  if (type === "success") {
    return "linear-gradient(135deg, var(--color-green-600-alt2) 0%, var(--color-success) 50%, var(--color-green-400-alt2) 100%)"; // Darker var(--color-green-700)
  }
  if (type === "error") {
    return "linear-gradient(135deg, var(--color-red-500-alt5) 0%, var(--color-red-400) 50%, var(--color-red-300) 100%)"; // Strong var(--color-red-500-alt7)/maharoon
  }
  return "linear-gradient(135deg, var(--color-blue-500-alt3) 0%, var(--color-cyan-500-alt2) 50%, var(--color-cyan-300-alt2) 100%)"; // Blue fallback
};

// Custom Alert → severity bilkul nahi use kar rahe
const GradientAlert = styled(Alert)(({ toastType }) => ({
  width: TOAST_WIDTH,

  // Yeh line sab kuch fix karegi
  backgroundColor: `${getGradientBackground(toastType)} !important`,
  backgroundImage: `${getGradientBackground(toastType)} !important`, // extra safety

  color: "var(--color-surface) !important",
  borderRadius: "8px",

  // Remove any default filled background
  "&.MuiAlert-root.MuiAlert-filled": {
    backgroundColor: "transparent !important",
  },

  "& .MuiAlert-icon": { color: "var(--color-surface) !important" },
  "& .MuiAlert-message": {
    color: "var(--color-surface) !important",
    width: "100%",
    padding: "2px 0",
  },
  "& .MuiAlert-action": { color: "var(--color-surface) !important" },
}));

// Slide transition same
const SlideTransition = (props) => <Slide {...props} direction="up" />;

// Toast container same
const ToastContainer = styled(Box)(({ theme, type }) => ({
  position: "fixed",
  bottom: 24,
  display: "flex",
  flexDirection: "column",
  gap: TOAST_GAP,
  zIndex: theme.zIndex.tooltip + 1,
  ...(type === "success" && { right: 24 }),
  ...(type === "error" && { left: 24 }),
}));

const GlobalToast = () => {
  const { successToasts, errorToasts, hideToast } = useToast();

  const handleClose = (id, type) => {
    hideToast(id, type);
  };

  const renderToasts = (toasts, type) => {
    return toasts.map((toast, index) => (
      <Snackbar
        key={toast.id}
        open={true}
        autoHideDuration={toast.autoHideDuration || 5000}
        onClose={() => handleClose(toast.id, type)}
        TransitionComponent={SlideTransition}
        disableWindowBlurListener
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        sx={{
          "& .MuiSnackbarContent-root": {
            marginBottom: `${
              (toasts.length - 1 - index) * (TOAST_WIDTH + TOAST_GAP)
            }px`,
          },
        }}
      >
        <GradientAlert
          toastType={type}
          icon={type === "success" ? <CheckCircleIcon /> : <Warning />}
          variant="filled"
          action={
            <IconButton
              size="small"
              aria-label="close"
              color="inherit"
              onClick={() => handleClose(toast.id, type)}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          <Box>
            {/* <Typography
              variant="body2"
              sx={{ fontWeight: 700, mb: 0.5, color: "inherit" }}
            >
              {type === "error" ? "Something needs attention" : "Success"}
            </Typography> */}
            <Typography
              variant="body2"
              sx={{ color: "inherit" }}
            >
              {toast.message || "Something happened."}
            </Typography>
          </Box>
        </GradientAlert>
      </Snackbar>
    ));
  };

  return (
    <>
      {successToasts.length > 0 && (
        <ToastContainer type="success">
          {renderToasts(successToasts, "success")}
        </ToastContainer>
      )}

      {errorToasts.length > 0 && (
        <ToastContainer type="error">
          {renderToasts(errorToasts, "error")}
        </ToastContainer>
      )}
    </>
  );
};

export default GlobalToast;

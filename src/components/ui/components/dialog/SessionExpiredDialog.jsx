// src/components/SessionExpiredDialog.jsx
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, Typography, Box } from "@mui/material";

const SessionExpiredDialog = ({ open, onClose }) => {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!open) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onClose(); // This will trigger logout
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open, onClose]);

  return (
    <Dialog open={open} maxWidth="xs" fullWidth disableEscapeKeyDown>
      <DialogTitle sx={{ textAlign: "center", fontWeight: 600, fontSize: '1.8rem', mt:2, color: 'var(--color-indigo-500-alt4)' }}>
        Session Expired
      </DialogTitle>
      <DialogContent>
        <Box sx={{ textAlign: "center", pt: 2, pb:4 }}>
          <Typography variant="h6" gutterBottom pb={4} color= 'var(--color-neutral-600-alt2)'>
            Your session has expired. Redirecting to login in...
          </Typography>

          <Box
            sx={{
              mt: 3,
              width: 100,
              height: 100,
              borderRadius: "50%",
              border: "4px solid var(--color-green-500-alt4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto",
              animation: "pulse 2s infinite",
            }}
          >
            <Typography variant="h3" fontWeight="bold" color="success.main">
              {countdown}
            </Typography>
          </Box>

          <Typography variant="h6" color="var(--color-neutral-600-alt2)" sx={{ mt: 3, display: "block" }}>
            Please log in again to continue
          </Typography>
        </Box>
      </DialogContent>

      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.08); }
            100% { transform: scale(1); }
          }
        `}
      </style>
    </Dialog>
  );
};

export default SessionExpiredDialog;
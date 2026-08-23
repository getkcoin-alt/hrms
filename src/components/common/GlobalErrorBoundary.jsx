// import React from "react";
// import { Box, Button, Typography } from "@mui/material";

// export default class GlobalErrorBoundary extends React.Component {
//   constructor(props) {
//     super(props);
//     this.state = { hasError: false };
//   }

//   static getDerivedStateFromError() {
//     return { hasError: true };
//   }

//   componentDidCatch(error, errorInfo) {
//     console.error("Unhandled application error:", error, errorInfo);
//   }

//   handleReload = () => {
//     window.location.reload();
//   };

//   render() {
//     if (this.state.hasError) {
//       return (
//         <Box
//           sx={{
//             minHeight: "100vh",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             px: 3,
//             background:
//               "linear-gradient(180deg, var(--color-neutral-50-alt5) 0%, var(--color-surface) 100%)",
//           }}
//         >
//           <Box
//             sx={{
//               maxWidth: 420,
//               textAlign: "center",
//               p: 4,
//               borderRadius: 3,
//               backgroundColor: "var(--color-surface)",
//               boxShadow: "0 12px 36px rgba(15, 23, 42, 0.10)",
//             }}
//           >
//             <Typography variant="h5" fontWeight={700} gutterBottom>
//               Something went wrong
//             </Typography>
//             <Typography color="text.secondary" sx={{ mb: 3 }}>
//               The app hit an unexpected error, but it did not fully crash. Please
//               reload and try again.
//             </Typography>
//             <Button variant="contained" onClick={this.handleReload}>
//               Reload App
//             </Button>
//           </Box>
//         </Box>
//       );
//     }

//     return this.props.children;
//   }
// }


import React from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import WifiOffIcon from "@mui/icons-material/WifiOff";

export default class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, retryCountdown: 0, errorType: "unknown" };
    this.retryTimer = null;
  }

  static getDerivedStateFromError(error) {
    // Detect if it's a network/server error vs a code error
    const msg = String(error?.message || "").toLowerCase();
    const isNetwork = msg.includes("network") || msg.includes("fetch") || msg.includes("connect") || msg.includes("timeout");
    return { hasError: true, errorType: isNetwork ? "network" : "unknown" };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Unhandled application error:", error, errorInfo);
    // Start auto-retry countdown for network errors
    if (this.state.errorType === "network") {
      this.startRetryCountdown();
    }
  }

  componentWillUnmount() {
    clearInterval(this.retryTimer);
  }

  startRetryCountdown = () => {
    this.setState({ retryCountdown: 15 });
    this.retryTimer = setInterval(() => {
      this.setState((prev) => {
        if (prev.retryCountdown <= 1) {
          clearInterval(this.retryTimer);
          window.location.reload();
          return { retryCountdown: 0 };
        }
        return { retryCountdown: prev.retryCountdown - 1 };
      });
    }, 1000);
  };

  handleReload = () => {
    clearInterval(this.retryTimer);
    window.location.reload();
  };

  handleGoHome = () => {
    clearInterval(this.retryTimer);
    window.location.href = "/dashboard";
  };

  render() {
    if (this.state.hasError) {
      const isNetwork = this.state.errorType === "network";
      const { retryCountdown } = this.state;

      return (
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            px: 3,
            background: "linear-gradient(180deg, #f8fafc 0%, #fff 100%)",
          }}
        >
          <Box
            sx={{
              maxWidth: 440,
              textAlign: "center",
              p: 5,
              borderRadius: 4,
              backgroundColor: "#fff",
              boxShadow: "0 12px 40px rgba(15, 23, 42, 0.08)",
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            {isNetwork ? (
              <WifiOffIcon sx={{ fontSize: 56, color: "#f59e0b", mb: 2 }} />
            ) : (
              <ErrorOutlineIcon sx={{ fontSize: 56, color: "#ef4444", mb: 2 }} />
            )}

            <Typography variant="h5" fontWeight={700} gutterBottom sx={{ color: "#1e293b" }}>
              {isNetwork ? "Server Unavailable" : "Something went wrong"}
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
              {isNetwork
                ? "We're having trouble connecting to the server. Your data is safe — the app will retry automatically."
                : "The app hit an unexpected error. Please reload and try again."}
            </Typography>

            {isNetwork && retryCountdown > 0 && (
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5, mb: 3, color: "#64748b" }}>
                <CircularProgress size={18} sx={{ color: "#6366f1" }} />
                <Typography sx={{ fontSize: "0.88rem" }}>
                  Retrying in {retryCountdown}s...
                </Typography>
              </Box>
            )}

            <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
              <Button
                variant="contained"
                startIcon={<RefreshIcon />}
                onClick={this.handleReload}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  bgcolor: "#6366f1",
                  "&:hover": { bgcolor: "#4f46e5" },
                }}
              >
                Reload Now
              </Button>
              <Button
                variant="outlined"
                onClick={this.handleGoHome}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  borderColor: "#e2e8f0",
                  color: "#64748b",
                  "&:hover": { borderColor: "#cbd5e1", bgcolor: "#f8fafc" },
                }}
              >
                Go to Dashboard
              </Button>
            </Box>

            <Typography sx={{ fontSize: "0.75rem", color: "#94a3b8", mt: 3 }}>
              If the problem persists, contact support.
            </Typography>
          </Box>
        </Box>
      );
    }

    return this.props.children;
  }
}

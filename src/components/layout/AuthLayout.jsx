// src/components/layout/AuthLayout.jsx
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { Box, Fab, Tooltip, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

export default function AuthLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isOnboarding = location.pathname === "/onboard-company";

  return (
    <Box
      bgcolor="var(--color-surface)"
      sx={{ height: "100vh", minHeight: "fit-content", position: "relative" }}
    >
      {children}

      {!isOnboarding && (
          <Fab
            variant="extended"
            onClick={() => navigate("/onboard-company")}
            sx={{
              position: "fixed",
              right: 24,
              bottom: 24,
              zIndex: (theme) => theme.zIndex.modal + 10,
              px: 2.2,
              height: 48,
              borderRadius: 999,
              textTransform: "none",
              fontWeight: 900,
              color: "white",
              background:
                "linear-gradient(135deg, rgba(30,136,229,1) 0%, rgba(123,31,162,1) 100%)",
              boxShadow: "0 18px 55px rgba(33,150,243,0.30)",
              transition: "transform 180ms ease, box-shadow 180ms ease, filter 180ms ease",
              "&:hover": {
                transform: "scale(1.05)",
                filter: "brightness(1.04)",
                boxShadow: "0 24px 70px rgba(123,31,162,0.35)",
              },
              "& .ctaArrow": {
                ml: 1,
                display: "inline-flex",
                alignItems: "center",
                animation: "ctaArrowMove 1s ease-in-out infinite, ctaPulse 1.4s ease-in-out infinite",
                filter: "drop-shadow(0 8px 18px rgba(255,255,255,0.28))",
              },
              "@keyframes ctaArrowMove": {
                "0%": { transform: "translateX(0px)" },
                "50%": { transform: "translateX(6px)" },
                "100%": { transform: "translateX(0px)" },
              },
              "@keyframes ctaPulse": {
                "0%": { opacity: 0.85 },
                "50%": { opacity: 1 },
                "100%": { opacity: 0.85 },
              },
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
              Onboard your own organization
            </Typography>
            <ArrowForwardRoundedIcon className="ctaArrow" fontSize="small" />
          </Fab>
      )}
    </Box>
  );
}

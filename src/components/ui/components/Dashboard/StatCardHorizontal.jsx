import { Card, CardContent, Typography, Box, ButtonBase } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link } from "react-router-dom";

export default function StatCardHorizontal({
  title,
  count,
  icon: Icon, // this can be a component or string (path)
  linkTo,
  color = "var(--color-cyan-400)",
  gradient = false,
}) {
  return (
    <Card
      sx={{
        p: 2,
        borderRadius: 4,
        overflow: "hidden",
        boxShadow: "0 10px 30px var(--color-black-alpha-12)",
        bgcolor: gradient ? "transparent" : "background.paper",
        background: color,
        color: "var(--color-surface)",
        position: "relative",
        transition: "all 0.25s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 16px 40px var(--color-black-alpha-20)",
        },
        "&:before": {
          content: '""',
          position: "absolute",
          width: 220,
          height: 220,
          right: -80,
          top: -80,
          borderRadius: "50%",
          background: "var(--color-white-alpha-15)",
        },
        "&:after": {
          content: '""',
          position: "absolute",
          width: 180,
          height: 180,
          right: -30,
          bottom: -90,
          borderRadius: "50%",
          background: "var(--color-white-alpha-15)",
        },
      }}
    >
      <CardContent sx={{ p: '0 !important', position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography variant="h6" fontWeight={600} sx={{ opacity: 0.95 }}>
            {title}
          </Typography>

          <Box
            sx={{
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "var(--color-white-alpha-15)",
              p: 1,
            }}
          >
            {typeof Icon === "string" ? (
              // Correct path for public folder images
              <img
                src={Icon} // directly use the string path
                alt={title}
                style={{
                  width: 40,
                  height: 40,
                  filter: "brightness(0) invert(1)",
                }}
              />
            ) : (
              // If someone passes a React component
              <Icon sx={{ fontSize: 40, color: "var(--color-surface)" }} />
            )}
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mt: 3,
          }}
        >
          {/* Left: Count */}
          <Typography
            variant="h5"
            fontWeight="bold"
            sx={{ lineHeight: 1, color: "var(--color-surface)", fontSize: "1.7rem" }}
          >
            {count}
          </Typography>

          {/* Right: View More */}
          <ButtonBase
            component={Link}
            to={linkTo}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              color: "var(--color-surface)",
              fontWeight: 600,
              fontSize: "1rem",
              textDecoration: "none",
              backgroundColor: "var(--color-black-alpha-15)",
              px: 2,
              py: 0.8,
              borderRadius: 2,
            }}
          >
            View More
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 26,
                height: 26,
                borderRadius: "50%",
                backgroundColor: "var(--color-white-alpha-30)",
              }}
            >
              <ArrowForwardIcon sx={{ fontSize: 16, color: "var(--color-surface)" }} />
            </Box>
          </ButtonBase>
        </Box>
      </CardContent>
    </Card>
  );
}

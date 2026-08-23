import React from "react";
import { Box } from "@mui/material";
import { keyframes } from "@mui/system";

const shimmer = keyframes`
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

export default function ShimmerBlock({
  width = "100%",
  height = 16,
  radius = 8,
  sx = {},
}) {
  return (
    <Box
      sx={{
        width,
        height,
        opacity: 0.6,
        borderRadius: radius,
        background:
          "linear-gradient(90deg, var(--color-neutral-100) 25%, var(--color-neutral-200) 37%, var(--color-neutral-100) 63%)",
        backgroundSize: "400% 100%",
        animation: `${shimmer} 1.4s ease infinite`,
        ...sx,
      }}
    />
  );
}

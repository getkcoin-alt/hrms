import React from "react";
import { Box } from "@mui/material";
import ShimmerBlock from "./ShimmerBlock";

export default function ImageShimmer({
  width = "100%",
  height = 180,
  radius = 12,
  captionWidth = "50%",
}) {
  return (
    <Box>
      <ShimmerBlock width={width} height={height} radius={radius} />
      <ShimmerBlock width={captionWidth} height={12} radius={6} sx={{ mt: 1 }} />
    </Box>
  );
}

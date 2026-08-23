import React from "react";
import { Box, Stack } from "@mui/material";
import ShimmerBlock from "./ShimmerBlock";

export default function CardShimmer({
  height = 220,
  titleWidth = "60%",
  lines = 3,
}) {
  return (
    <Box
      sx={{
        border: "1px solid var(--color-blue-alpha-75)",
        borderRadius: 0.5,
        p: 2,
        backgroundColor: "var(--color-surface)",
      }}
    >
      <ShimmerBlock height={height} radius={2} />
      <ShimmerBlock height={14} width={titleWidth} radius={6} sx={{ mt: 2 }} />
      <Stack spacing={1} sx={{ mt: 1.5 }}>
        {Array.from({ length: lines }).map((_, idx) => (
          <ShimmerBlock key={idx} height={12} radius={6} />
        ))}
      </Stack>
    </Box>
  );
}

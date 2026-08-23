import React from "react";
import { Stack } from "@mui/material";
import ShimmerBlock from "./ShimmerBlock";

export default function ListShimmer({
  items = 16,
  height = 40,
  gap = 1.5,
}) {
  return (
    <Stack spacing={gap}>
      {Array.from({ length: items }).map((_, idx) => (
        <ShimmerBlock key={idx} height={height} radius={2} />
      ))}
    </Stack>
  );
}

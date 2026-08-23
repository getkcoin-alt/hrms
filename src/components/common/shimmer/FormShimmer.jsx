import React from "react";
import { Box, Grid } from "@mui/material";
import ShimmerBlock from "./ShimmerBlock";

export default function FormShimmer({
  fields = 6,
  columns = 2,
  labelWidth = "40%",
  inputHeight = 44,
  gap = 3,
}) {
  const items = Array.from({ length: fields });
  const gridSize = columns === 1 ? 12 : 6;

  return (
    <Box sx={{ width: "100%" }}>
      <Grid container spacing={gap}>
        {items.map((_, index) => (
          <Grid key={index} size={{ xs: 12, md: gridSize }}>
            <ShimmerBlock width={labelWidth} height={12} radius={6} />
            <ShimmerBlock
              height={inputHeight}
              radius={10}
              sx={{ mt: 1 }}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

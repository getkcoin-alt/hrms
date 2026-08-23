import React from "react";
import { Box, Stack } from "@mui/material";
import ShimmerBlock from "./ShimmerBlock";

export default function TableShimmer({
  rows = 6,
  columns = 6,
  rowHeight = 26,
  headerHeight = 32,
  columnGap = 2,
}) {
  const headerCells = Array.from({ length: columns });
  const bodyRows = Array.from({ length: rows });

  return (
    <Box
      sx={{
        border: "1px solid var(--color-blue-alpha-75)",
        borderRadius: 2,
        overflow: "hidden",
        backgroundColor: "var(--color-surface)",
      }}
    >
      <Stack direction="row" spacing={columnGap} sx={{ p: 0.5 }}>
        {headerCells.map((_, idx) => (
          <ShimmerBlock
            key={`header-${idx}`}
            height={headerHeight}
            radius={8}
          />
        ))}
      </Stack>
      <Box sx={{ borderTop: "1px solid var(--color-blue-alpha-75)" }} />
      {bodyRows.map((_, rowIndex) => (
        <Stack
          key={`row-${rowIndex}`}
          direction="row"
          spacing={columnGap}
          sx={{ px: 0.5, py:2, borderBottom: "1px solid var(--color-blue-alpha-75)" }}
        >
          {headerCells.map((__, colIndex) => (
            <ShimmerBlock
              key={`cell-${rowIndex}-${colIndex}`}
              height={rowHeight}
              radius={8}
            />
          ))}
        </Stack>
      ))}
    </Box>
  );
}

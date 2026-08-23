import { Box, Card, Chip, Stack, Typography } from "@mui/material";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";

const toneColors = {
  primary: { color: "primary.main", bg: "primary.50" },
  success: { color: "success.dark", bg: "success.50" },
  warning: { color: "warning.dark", bg: "warning.50" },
  info: { color: "info.dark", bg: "info.50" },
  error: { color: "error.dark", bg: "error.50" },
};

export function MetricCard({ label, value, trend, tone = "primary", icon }) {
  const palette = toneColors[tone] || toneColors.primary;
  return (
    <Card variant="outlined" sx={{ p: 2.25, borderRadius: 3, height: "100%", borderColor: "divider", boxShadow: "0 6px 24px rgba(25, 33, 61, 0.04)" }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="body2" color="text.secondary" fontWeight={650}>{label}</Typography>
          <Typography variant="h4" fontWeight={780} mt={0.6} sx={{ letterSpacing: "-0.04em" }}>{value}</Typography>
        </Box>
        {icon && <Box sx={{ width: 40, height: 40, borderRadius: 2.5, display: "grid", placeItems: "center", bgcolor: palette.bg, color: palette.color }}>{icon}</Box>}
      </Stack>
      <Stack direction="row" alignItems="center" spacing={0.5} mt={1.6} color={palette.color}>
        <ArrowOutwardRoundedIcon sx={{ fontSize: 15 }} />
        <Typography variant="caption" fontWeight={700}>{trend}</Typography>
      </Stack>
    </Card>
  );
}

const statusTone = {
  Pending: "warning",
  "In progress": "info",
  Completed: "success",
  Approved: "success",
  Rejected: "error",
  Active: "success",
  High: "error",
  Medium: "warning",
  Low: "default",
};

export function StatusBadge({ value, size = "small" }) {
  return <Chip label={value} size={size} color={statusTone[value] || "default"} variant={value === "High" ? "filled" : "outlined"} sx={{ fontWeight: 700, borderRadius: 1.5 }} />;
}

export function SectionCard({ title, subtitle, action, children, sx }) {
  return (
    <Card variant="outlined" sx={{ borderRadius: 3, borderColor: "divider", boxShadow: "0 8px 30px rgba(25, 33, 61, 0.04)", ...sx }}>
      {(title || action) && (
        <Stack direction="row" justifyContent="space-between" alignItems="center" px={2.5} py={2} borderBottom="1px solid" borderColor="divider">
          <Box>
            <Typography variant="h6" fontWeight={750}>{title}</Typography>
            {subtitle && <Typography variant="body2" color="text.secondary" mt={0.25}>{subtitle}</Typography>}
          </Box>
          {action}
        </Stack>
      )}
      {children}
    </Card>
  );
}


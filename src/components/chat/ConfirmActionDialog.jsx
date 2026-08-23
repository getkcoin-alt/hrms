import { Box, Button, Paper, Typography } from "@mui/material";

export default function ConfirmActionDialog({
  open,
  title = "Confirm",
  description = "Are you sure?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onClose,
  loading = false,
}) {
  if (!open) return null;

  return (
    <Box
      onClick={loading ? undefined : onClose}
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--color-black-alpha-35)",
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        onClick={(e) => e.stopPropagation()}
        sx={{
          width: "min(420px, 100%)",
          borderRadius: 2,
          border: "1px solid var(--color-border)",
          backgroundColor: "var(--color-surface)",
          boxShadow: "0 18px 40px var(--color-black-alpha-18)",
          p: 2,
        }}
      >
        <Typography variant="subtitle1" fontWeight={900}>
          {title}
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.75, color: "var(--color-text-secondary)" }}>
          {description}
        </Typography>

        <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end", gap: 1 }}>
          <Button variant="outlined" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={onConfirm}
            disabled={loading}
          >
            {confirmText}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

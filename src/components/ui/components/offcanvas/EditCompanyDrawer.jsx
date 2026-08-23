
import { Drawer, Box, Stack, Typography, IconButton } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditCompanyForm from "./EditCompanyForm";

export default function EditCompanyDrawer({ open, onClose, initialData, onSuccess }) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 480 },
          borderTopLeftRadius: 16,
          borderBottomLeftRadius: 16,
          bgcolor: "var(--color-surface)",
        },
      }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          px={3}
          py={2}
          sx={{ borderBottom: "1px solid var(--color-border)" }}
        >
          <IconButton onClick={onClose} size="small">
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" fontWeight={600}>
            Edit Company Profile
          </Typography>
        </Stack>

        {/* Form */}
        <Box sx={{ flex: 1, overflowY: "auto" }}>
          <EditCompanyForm
            initialData={initialData}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        </Box>
      </Box>
    </Drawer>
  );
}
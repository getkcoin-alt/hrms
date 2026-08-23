import React from "react";
import { Drawer, Box, Stack, Typography, IconButton } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditAdminForm from "./EditAdminForm";

export default function EditAdminDrawer({ open, onClose, initialData, onSuccess }) {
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
        },
      }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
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
            Edit Admin Profile
          </Typography>
        </Stack>

        <Box sx={{ flex: 1, overflowY: "auto" }}>
          <EditAdminForm
            initialData={initialData}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        </Box>
      </Box>
    </Drawer>
  );
}
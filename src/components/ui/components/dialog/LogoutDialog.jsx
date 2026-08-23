// components/ui/LogoutDialog.jsx
import { Dialog, DialogContent, Typography, Box, CircularProgress } from "@mui/material"; // or your UI library

export default function LogoutDialog({ open }) {
  return (
    <Dialog open={open} maxWidth="xs" fullWidth disableEscapeKeyDown>
      <DialogContent>
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress size={48} />
          <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
            Logging out...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please wait a moment
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
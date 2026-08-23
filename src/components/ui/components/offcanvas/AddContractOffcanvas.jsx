import { Box, Drawer, IconButton, Typography } from "@mui/material";
import { Close } from "@mui/icons-material";
import AddContract from "../../../../pages/admin/AddContract";

export default function AddContractOffcanvas({
  open,
  onClose,
  onContractSubmit,   // ← new prop: replaces onSuccess
  minEffectiveFromDate,
}) {
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={(_, reason) => {
        if (reason !== 'backdropClick') onClose();
      }}
      PaperProps={{
        sx: { height: '90vh', borderTopLeftRadius: 16, borderTopRightRadius: 16 },
      }}
    >
      <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Add Contract</Typography>
          <IconButton onClick={onClose}>
            <Close />
          </IconButton>
        </Box>
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          <AddContract
            onContractSubmit={onContractSubmit}  // ← pass down
            isEmbedded={true}                    // hides employee dropdown & breadcrumb
            minEffectiveFromDate={minEffectiveFromDate}
          />
        </Box>
      </Box>
    </Drawer>
  );
}

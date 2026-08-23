// components/ui/components/dialog/DeleteConfirmDialog.jsx
import React from "react";
import { Dialog, DialogContent, DialogTitle, IconButton, Typography, Button, Box } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Dustbin from "/assets/icons/dustbin.svg";
import { ExportPdfButton, OrangeDeleteButton } from "../../base/buttons";

function DeleteConfirmDialog({ open, onClose, onConfirm, message }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3, overflow: "hidden" },
      }}
    >
      <DialogTitle sx={{ textAlign: "center", pt: 4, pb: 2 }}>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 12, top: 12 }}
        >
          <CloseIcon />
        </IconButton>

        <Box sx={{ color: "var(--color-red-400-alt7)", mb: 2 }}>
          <img src='/assets/images/Dustbin' alt="" />
        </Box>

        <Typography variant="h6" fontWeight={600}>
          Confirmation
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ textAlign: "center", pb: 4 }}>
        <Typography variant="body1" color="text.secondary" mb={2}>
          {message}
        </Typography>

        <Box sx={{ mt: 4, display: "flex", gap: 2, justifyContent: "center" }}>
          <OrangeDeleteButton
            type="submit"
            onClick={onConfirm}
            autoFocus
          >
            Delete
          </OrangeDeleteButton>
          <ExportPdfButton onClick={onClose}>Cancel</ExportPdfButton>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteConfirmDialog;

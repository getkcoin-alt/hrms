// components/ui/components/dialog/DeleteConfirmDialog.jsx
import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle, IconButton, Typography, Button, Box, List, ListItem, ListItemText, Divider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Dustbin from "/assets/icons/dustbin.svg"; // agar path sahi hai to theek, warna adjust kar lena
import { ExportPdfButton, OrangeDeleteButton } from "../../base/buttons";
import axios from "axios"; // ya tumhara api service jo bhi use kar rahe ho
import CardShimmer from "../../../common/shimmer/CardShimmer";
import ButtonShimmer from "../../../common/shimmer/ButtonShimmer";

function DeleteCompanyDialog({ open, onClose, onConfirm, companyId, message }) {
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Jab dialog open ho tabhi API call karo
  useEffect(() => {
  if (open && companyId) {
    // console.log("Dialog opened → Starting API call for companyId:", companyId); // ← DEBUG 1

    const fetchDeletePreview = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem("token");
        // console.log("Token used:", token ? "Present" : "Missing!"); // ← DEBUG 2

        const response = await axios.get(
          `https://test.edu2all.in/hrms/api/superadmin/companies/getCompanyDeletePreview/${companyId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // console.log("API Response:", response.data); // ← DEBUG 3: yeh line dekhna sabse important

        if (response.data?.success) {
          setPreviewData(response.data.data);
        } else {
          setError("Failed to fetch preview data");
        }
      } catch (err) {
        console.error("API Error details:", err.response?.data || err.message);
        setError("Something went wrong while fetching preview");
      } finally {
        setLoading(false);
      }
    };

    fetchDeletePreview();
  } else {
    // console.log("Dialog closed or no companyId → Resetting preview"); // ← DEBUG 4
    setPreviewData(null);
    setError(null);
  }
}, [open, companyId]);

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
      <DialogTitle sx={{ textAlign: "center", pt: 4, pb: 2, position: "relative" }}>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 12, top: 12 }}
        >
          <CloseIcon />
        </IconButton>

        <Box sx={{ color: "var(--color-red-400-alt7)", mb: 2 }}>
          <img src={Dustbin} alt="Delete" style={{ width: 60, height: 60 }} />
        </Box>

        <Typography variant="h6" fontWeight={600}>
          Confirmation
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ textAlign: "center", pb: 4 }}>
        <Typography variant="body1" color="text.secondary" mb={3}>
          {message || "Are you sure you want to delete this company?"}
        </Typography>

        {loading ? (
          <Box sx={{ my: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Box>
        ) : error ? (
          <Typography color="error" mb={3}>
            {error}
          </Typography>
        ) : previewData ? (
          <Box sx={{ textAlign: "left", mb: 4, px: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Delete Preview:
            </Typography>

            <Typography variant="body2" color="text.primary">
              <strong>Company:</strong> {previewData.companyDetail?.companyName || "N/A"}
            </Typography>

            <Typography variant="body2" color="text.primary" mt={1}>
              <strong>Admin:</strong>{" "}
              {previewData.adminDetail?.firstName} {previewData.adminDetail?.lastName} 
              ({previewData.adminDetail?.email})
            </Typography>

            {/* <Typography variant="body2" color="text.primary" mt={1}>
              <strong>Total Users:</strong> {previewData.usersCount || 0}
            </Typography>

            {previewData.users?.length > 0 && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" fontWeight={500} gutterBottom>
                  Users to be affected:
                </Typography>
                <List dense disablePadding>
                  {previewData.users.map((user) => (
                    <ListItem key={user._id} disablePadding sx={{ mb: 0.5 }}>
                      <ListItemText
                        primary={`${user.firstName} ${user.lastName} (${user.email})`}
                        secondary={`Role: ${user.role}`}
                        primaryTypographyProps={{ variant: "body2" }}
                        secondaryTypographyProps={{ variant: "caption" }}
                      />
                    </ListItem>
                  ))}
                </List>
              </>
            )} */}
          </Box>
        ) : <Typography color="text.secondary" mb={3}>No preview data available.</Typography>}

        <Box sx={{ mt: 4, display: "flex", gap: 2, justifyContent: "center" }}>
          <OrangeDeleteButton
            type="button"
            onClick={onConfirm}
            autoFocus
            disabled={loading} // loading mein disable
          >
            {loading ? <ButtonShimmer width={90} height={14} radius={6} /> : "Deactivate Company"}
          </OrangeDeleteButton>

          <ExportPdfButton onClick={onClose} disabled={loading}>
            Cancel
          </ExportPdfButton>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteCompanyDialog;

import { Dialog, DialogContent, DialogTitle, Box, Typography, Divider, Button, Stack, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function ViewBillDialog({
  open,
  onClose,
  pdfUrl,
  billName = "Reimbursement Bill",
}) {
  const handleDownload = () => {
    if (!pdfUrl) return;

    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = billName.includes(".pdf") ? billName : `${billName}.pdf`;
    link.target = "_blank"; // optional: helps in some browsers
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">View Bill</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ p: 4, minHeight: "400px" }}>
        {pdfUrl ? (
          <>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              {billName}
            </Typography>
            <Box
              sx={{
                border: "1px solid var(--color-border)",
                borderRadius: 2,
                bgcolor: "#fafafa",
                p: 2,
                textAlign: "center",
                mb: 3,
              }}
            >
              {pdfUrl?.includes(".pdf") ? (
                <iframe
                  src={pdfUrl}
                  title="Bill Preview"
                  width="100%"
                  height="500px"
                  style={{ borderRadius: 8 }}
                />
              ) : (
                <img
                  src={pdfUrl}
                  alt="Bill Preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "500px",
                    borderRadius: 8,
                  }}
                />
              )}
            </Box>
            {/* <Box
              sx={{
                border: "1px solid var(--color-border)",
                borderRadius: 2,
                bgcolor: "var(--color-neutral-50-alt6)",
                p: 4,
                textAlign: "center",
                mb: 4,
              }}
            >
              <Typography variant="h6" color="text.secondary" gutterBottom>
                PDF Bill
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {pdfUrl.split("/").pop() || "bill.pdf"}
              </Typography>
            </Box> */}

            <Stack direction="row" spacing={2} justifyContent="center">
              <Button variant="contained" color="primary" onClick={handleDownload}>
                Download PDF
              </Button>
              <Button variant="outlined" onClick={onClose}>
                Close
              </Button>
            </Stack>
          </>
        ) : (
          // This case should never happen now, but keeping as safety
          <Box textAlign="center" py={8}>
            <Typography color="error">
              No bill document available
            </Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
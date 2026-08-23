import { useState, useEffect, useCallback } from "react"; import { useParams, Link } from "react-router-dom"; import { Box, Typography, Divider, Alert } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import PrintIcon from "@mui/icons-material/Print";
import payrollService from "../../api/services/payroll.service";
import { toastAPI } from "../../services/toastBridge";
import PayslipDetails from "../../components/ui/components/payslip/PayslipDetails";
import { formatLocalISODate } from "../../utils/localDate";

export default function PayslipPage() {
  const { id } = useParams();
  const [error, setError] = useState(null);
  const [payslip, setPayslip] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPayslip = async () => {
  if (!id) {
    toastAPI.error("Payslip ID missing");
    return;
  }

  setDownloading(true);
  try {
    const response = await payrollService.downloadPayslipById(id);

    const downloadUrl = response?.data?.downloadUrl;

    if (!downloadUrl) {
      toastAPI.error("Failed to download payslip");
      return;
    }

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.setAttribute(
      "download",
      `Payslip_${id}_${formatLocalISODate(new Date())}.pdf`
    );
    document.body.appendChild(link);
    link.click();
    link.remove();

    toastAPI.success("Payslip downloaded successfully");
  } catch (err) {
    console.error("Download error:", err);
    toastAPI.error(
      err.response?.data?.message ||
      err.message ||
      "Failed to download payslip"
    );
  } finally {
    setDownloading(false);
  }
};

  const loadPayslipData = useCallback(async () => {
    if (!id) {
      setError("Payslip ID is missing");
      return;
    }
    setError(null);
    try {
      const res = await payrollService.getPayslipById(id);
      if (res?.success && res?.data) {
        setPayslip(res.data);
      } else {
        setError("No payslip data found");
      }
    } catch (err) {
      toastAPI.error(err.response?.data?.message || "Failed to load payslip");
      setError("Failed to load payslip. Please try again.");
    }
  }, [id]);

  useEffect(() => {
    loadPayslipData();
  }, [loadPayslipData]);

  if (error || !payslip) {
    return (
      <Box p={4} textAlign="center">
        <Alert severity="error">{error || "Payslip not found"}</Alert>
        <PrimaryButton component={Link} to="/payroll" sx={{ mt: 3 }}>
          Back to Payroll
        </PrimaryButton>
      </Box>
    );
  }

  return (
    <Box sx={{ position: "relative" }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Payslip Details
          </Typography>
        </Box>
      </Box>

      <PayslipDetails payslip={payslip} />

      <Divider sx={{ my: 4 }} />

      {/* Print & Back Buttons */}
      <Box sx={{ textAlign: "center", p: 3 }}>
        <PrimaryButton
          startIcon={<PrintIcon />}
          onClick={handleDownloadPayslip}
          disabled={downloading}
          sx={{ mr: 2 }}
        >
          {downloading ? "Downloading..." : "Download Payslip"}
        </PrimaryButton>

        <ExportPdfButton component={Link} to="/payroll-management/payroll">
          Back to Payroll
        </ExportPdfButton>
      </Box>
    </Box>
  );
}

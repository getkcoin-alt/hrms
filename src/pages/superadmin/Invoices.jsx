import React, { useState } from "react";
import { Box, IconButton, Stack, Typography, useMediaQuery } from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import AddInvoiceOffcanvas from "../../components/ui/components/offcanvas/AddInvoiceOffcanvas";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { invoiceService } from "../../api"; // ← yeh service bana lo
import { toastAPI } from "../../services/toastBridge";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { formatDateDMY } from "../../utils/dateFormat";

export default function Invoices() {
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const isMobile = useMediaQuery("(max-width:800px)");

  // Table columns – API response ke hisaab se
  const columns = [
    {
      id: "index",
      label: "#",
      renderCell: (row, index) => `${index + 1}.`,
    },
    {
      id: "invoiceNumber",
      label: "Invoice No",
      render: (row) => row.invoiceNumber || "—",
    },
    {
      id: "companyName",
      label: "Company",
      render: (row) => row.companyName || "—",
    },
    {
      id: "plan",
      label: "Plan",
    },
    {
      id: "transactionNumber",
      label: "Transaction No",
    },
    {
      id: "amount",
      label: "Amount",
      renderCell: (row) => `₹${row.amount?.toLocaleString() || 0}`,
    },
    {
      id: "payDate",
      label: "Pay Date",
      renderCell: (row) => formatDateDMY(row.payDate),
    },
    {
      id: "lastPayDate",
      label: "Last Pay Date",
      renderCell: (row) => formatDateDMY(row.lastPayDate),
    },
    // {
    //   id: "actions",
    //   label: "Actions",
    //   renderCell: (row) => (
    //     <IconButton size="small" color="primary">
    //       <VisibilityIcon fontSize="small" />
    //     </IconButton>
    //   ),
    // },
  ];

  const {
    items: invoices,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [searchKeyValue],
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await invoiceService.getInvoices(
        {
          page,
          limit: pageSize,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      return {
        items: res?.success ? res.invoices || [] : [],
        total: res?.total ?? res?.count ?? res?.totalRecords,
      };
    },
  });

  // Refresh after adding new invoice
  const handleInvoiceAdded = () => {
    setOpen(false);
    reset();
  };

  const openPdfInNewTab = (url) => {
    const newTab = window.open(url, "_blank", "noopener,noreferrer");
    if (!newTab) {
      // Fallback if popup blocked
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  const handleExportPdf = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const response = await invoiceService.exportInvoicePdf();

      if (!response) {
        throw new Error("Empty response from server");
      }

      if (response instanceof Blob) {
        const blobType = response.type || "";

        if (
          blobType.includes("application/pdf") ||
          blobType === "" ||
          blobType.includes("application/octet-stream")
        ) {
          const url = URL.createObjectURL(response);
          openPdfInNewTab(url);
          setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
          return;
        }

        if (blobType.includes("application/json")) {
          const text = await response.text();
          const json = text ? JSON.parse(text) : null;
          const downloadUrl = json?.downloadUrl || json?.data?.downloadUrl;
          if (downloadUrl) {
            openPdfInNewTab(downloadUrl);
            return;
          }
          throw new Error(json?.message || "Invalid response format");
        }
      }

      if (response?.downloadUrl) {
        openPdfInNewTab(response.downloadUrl);
        return;
      }

      throw new Error("No downloadable PDF received");
    } catch (err) {
      toastAPI.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to export invoice PDF"
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <Box>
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
            Invoices Details
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              onClick={() => setOpen(true)}
              startIcon={<AddIcon />}
            >
              Add Invoice
            </PrimaryButton>

            <ExportPdfButton
              onClick={handleExportPdf}
              disabled={exporting}
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <img src="/assets/icons/PDF.svg" alt="" />
                </Box>
              }
            >
              {exporting ? "Exporting..." : "Export to PDF"}
            </ExportPdfButton>
          </Stack>
        ) : (
          <IconButton
            onClick={() => setOpen(true)}
            sx={{
              border: "1px solid var(--color-neutral-200-alt7)",
              borderRadius: 2,
            }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {isMobile && (
        <Box
          sx={{
            position: "absolute",
            right: 0,
            top: "20",
            width: "220px",
            overflow: "hidden",
            borderRadius: "10px",
            boxShadow: "0 4px 12px var(--color-black-alpha-30)",
            background: "var(--color-surface)",
            transition: "max-height 0.3s ease",
            maxHeight: open ? "300px" : "0px",
            zIndex: 30,
          }}
        >
          <Stack
            spacing={1.5}
            sx={{ p: open ? 2 : 0, opacity: open ? 1 : 0, transition: "0.3s" }}
          >
            <PrimaryButton
              onClick={() => setOpen(true)}
              startIcon={<AddIcon />}
            >
              Add Invoice
            </PrimaryButton>
            <ExportPdfButton
              onClick={handleExportPdf}
              disabled={exporting}
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <img src="/assets/icons/PDF.svg" alt="" />
                </Box>
              }
            >
              {exporting ? "Exporting..." : "Export to PDF"}
            </ExportPdfButton>
          </Stack>
        </Box>
      )}

      {/* Table */}
      <Box overflow="scroll">
        {loading && invoices.length === 0 ? (
          <TableShimmer rows={6} columns={8} />
        ) : invoices.length === 0 && !searchKeyValue?.trim() ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "400px",
              gap: 3,
              py: 8,
              textAlign: "center",
            }}
          >
            <img
              src="/assets/images/NoData.svg"
              alt="No attendance data"
              style={{ maxWidth: "320px", height: "auto" }}
            />
          </Box>
        ) : (
          <GlobalTable
            columns={columns}
            data={invoices}
            loading={loading}
            onSearch={(value) => {
              setSearchKeyValue(value);
            }}
            searchValue={searchKeyValue}
            searchDebounceMs={700}
            infiniteScroll={{
              enabled: true,
              hasMore,
              loading: loadingMore,
              onLoadMore: loadMore,
            }}
            // onSort={handleSort} // agar sorting API support karta hai to implement kar dena
          />
        )}
      </Box>

      {/* Add Invoice Offcanvas */}
      <AddInvoiceOffcanvas
        open={open}
        onClose={handleInvoiceAdded} // ← yeh prop pass karo taaki add hone ke baad table refresh ho
        onSuccess={handleInvoiceAdded} // ← yeh prop pass karo taaki add hone ke baad table refresh ho
      />
    </Box>
  );
}

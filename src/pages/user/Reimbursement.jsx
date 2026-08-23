import { useState, useEffect, useCallback } from "react"; import { Box, IconButton, Stack, Typography, useMediaQuery } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ApprovedButton,
  PendingButton,
  PrimaryButton,
  PurpleOutline,
  RejectedButton,
} from "../../components/ui/base/buttons";
import { Link } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import AddIcon from "@mui/icons-material/Add";
import ViewBill from "../../components/ui/components/dialog/ViewBill";
import reimbursementService from "../../api/services/reimbursement.service"; // adjust path
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY, formatDateReadable } from "../../utils/dateFormat";

export default function Reimbursement() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState("date");
  const [order, setOrder] = useState("desc");
  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reimbursements, setReimbursements] = useState([]);
  const isMobile = useMediaQuery("(max-width:800px)");
  const [viewEmployeeOpen, setViewEmployeeOpen] = useState(false);
  const [selectedReimbursement, setSelectedReimbursement] = useState(null);

  const fetchReimbursements = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1, // most APIs are 1-based
        limit: rowsPerPage,
        sortBy: orderBy,
        sortOrder: order,
        search: searchKeyValue?.trim() || undefined,
      };

      const response = await reimbursementService.getMyReimbursements(params);

      // Adjust according to your actual API response structure
      // Example: { data: [], total: 50, success: true }
      const data = response.data?.data || response.data || [];
      setReimbursements(data);
    } catch (error) {
      console.error("Failed to fetch reimbursements:", error);
      // You can add toast/notification here
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, orderBy, order, searchKeyValue]);

  useEffect(() => {
    fetchReimbursements();
  }, [fetchReimbursements]); // add more deps if you add sorting/filtering

  const openInNewTab = (url) => {
    if (!url || typeof url !== "string") return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const getFileUrlFromRow = (row) =>
    row?.fileUrl ||
    row?.billUrl ||
    row?.bill ||
    row?.receiptUrl ||
    row?.documentUrl ||
    row?.url ||
    null;

  const columns = [
    {
      id: "date",
      label: "Date",
      minWidth: 130,
      renderCell: (row) => (
        <span>
          {formatDateReadable(row.createdAt, "-")}
        </span>
      ),
    },
    {
      id: "amount",
      label: "Amount (₹)",
      minWidth: 140,
      format: (value) => `₹ ${Number(value).toLocaleString("en-IN")}`,
    },
    {
      id: "bills",
      label: "Bills",
      minWidth: 160,
      renderCell: (row) => (
        <PurpleOutline
          onClick={async () => {
            const id = row.reimbursementId || row.id; // dono mein se jo sahi ho
            if (!id) {
              toastAPI.error("Reimbursement ID not found");
              return;
            }

            try {
              const directUrl = getFileUrlFromRow(row);
              if (directUrl && /^https?:\/\//i.test(directUrl)) {
                openInNewTab(directUrl);
                return;
              }

              const response = await reimbursementService.ViewBillAdmin(id);
              const blob =
                response instanceof Blob ? response : new Blob([response]);
              if (!blob || (blob.size !== undefined && blob.size === 0)) {
                toastAPI.error("Bill file not available");
                return;
              }
              const url = URL.createObjectURL(blob);
              // openInNewTab(url);
              const doc = row.documents?.[0];

              if (doc?.billUrl) {
                setSelectedReimbursement({
                  fileUrl: doc.billUrl,
                  fileType: doc.fileType,
                  billName: doc.fileName,
                });

                setViewEmployeeOpen(true);
                return;
              }
              setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000); // 5 min
            } catch (err) {
              toastAPI.error(err?.response?.data?.message || "Failed to open bill");
              if (err.response) {
                // console.log("Server status:", err.response.status);
                // console.log("Server data:", err.response);
              }
            }
          }}
        >
          View Bills
        </PurpleOutline>
      ),
    },
    {
      id: "rejectionReason",
      label: "Rejection Reason",
      minWidth: 220,
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span>{row.remark || "—"}</span>
          <img src="/assets/images/InfoIcon" width={16} alt="info" />
        </div>
      ),
    },
    {
      id: "remark",
      label: "Remark",
      minWidth: 220,
      render: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span>{row.remark || "—"}</span>
          <img src="/assets/images/InfoIcon" width={16} alt="info" />
        </div>
      ),
    },
    {
      id: "status",
      label: "Status",
      minWidth: 140,
      align: "center", // optional - looks better centered
      renderCell: (row) => {
        const status = row.status?.toLowerCase() || "pending"; // safe handling

        let color, bgColor, label;

        if (status === "approved") {
          label = "Approved";
          bgColor = "var(--color-green-50-alt2)"; // light var(--color-green-700)
          color = "var(--color-green-600-alt2)"; // dark var(--color-green-700)
        } else if (status === "rejected") {
          label = "Rejected";
          bgColor = "var(--color-red-50-alt5)"; // light var(--color-red-500-alt7)
          color = "var(--color-red-500-alt5)"; // dark var(--color-red-500-alt7)
        } else {
          // pending or anything else
          label = "Pending";
          bgColor = "var(--color-amber-50-alt2)"; // light var(--color-amber-500)
          color = "var(--color-secondary-dark)"; // dark var(--color-amber-500)
        }

        return (
          <Box
            sx={{
              px: 2.5,
              py: 0.75,
              borderRadius: 12,
              backgroundColor: bgColor,
              color: color,
              fontWeight: 600,
              fontSize: "0.875rem",
              textTransform: "capitalize",
              minWidth: 100,
              textAlign: "center",
              border: `1px solid ${color}30`, // subtle border with opacity
              display: "inline-block",
            }}
          >
            {label}
          </Box>
        );
      },
    },
  ];

  const handleSort = (column, newOrder) => {
    setOrderBy(column);
    setOrder(newOrder);
    // If backend sorting is supported → call fetchReimbursements() here
  };

  return (
    <Box sx={{ position: "relative" }}>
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
            Reimbursement Details
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              component={Link}
              to="/reimbursement/add"
              startIcon={<AddIcon />}
            >
              Add Reimbursement
            </PrimaryButton>
          </Stack>
        ) : (
          <IconButton
            onClick={() => setOpen(!open)}
            sx={{
              border: "1px solid var(--color-neutral-200-alt7)",
              borderRadius: 2,
              position: "relative",
              zIndex: 20,
            }}
          >
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {/* Mobile menu */}
      {isMobile && (
        <Box
          sx={{
            position: "absolute",
            right: 0,
            top: "20px",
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
              component={Link}
              to="/reimbursement/add"
              startIcon={<AddIcon />}
            >
              Add Reimbursement
            </PrimaryButton>
          </Stack>
        </Box>
      )}

      <Box overflow="scroll">
        {reimbursements.length === 0 && !searchKeyValue?.trim() ? (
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
            data={reimbursements}
            pagination={true}
            totalCount={reimbursements.length} // replace with real total from API if available
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
            onSort={handleSort}
            orderBy={orderBy}
            order={order}
            loading={loading}
            onSearch={(value) => {
              setSearchKeyValue(value);
              setPage(0);
            }}
            searchValue={searchKeyValue}
            searchDebounceMs={700}
            disableLocalSort={true}
          />
        )}
      </Box>

      {/* <ViewBill
        open={viewEmployeeOpen}
        onClose={() => {
          setViewEmployeeOpen(false);
          setSelectedReimbursement(null);
        }}
        reimbursement={selectedReimbursement}
      /> */}
      <ViewBill
        open={viewEmployeeOpen}
        onClose={() => {
          setViewEmployeeOpen(false);
          setSelectedReimbursement(null);
        }}
        pdfUrl={selectedReimbursement?.fileUrl}
        billName={selectedReimbursement?.billName}
      />
    </Box>
  );
}

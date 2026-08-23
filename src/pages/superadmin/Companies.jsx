import React, { useMemo, useState } from "react";
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ActiveButton,
  DeActiveButton,
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import { Link } from "react-router-dom";
import EditCompanyOffcanvas from "../../components/ui/components/offcanvas/EditCompanyOffcanvas";
import MenuIcon from "@mui/icons-material/Menu";
import DeleteCompanyDialog from "../../components/ui/components/dialog/DeleteCompanyDialog";
import ChangePlanDialog from "../../components/ui/components/dialog/ChangePlanDialog";
import AddIcon from "@mui/icons-material/Add";
import { companyService } from "../../api";
import DateRangeExportDialog from "../../components/ui/base/dialog/DateRangeExportDialog";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY } from "../../utils/dateFormat";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import AntSwitch from "../../components/ui/base/AntSwitch";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { getErrorMessage } from "../../utils/apiGuards";
import { buildActivationPayload } from "../../utils/statusFilters";

export default function CompaniesPage() {
  const [orderBy, setOrderBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [offcanvasOpen, setOffcanvasOpen] = useState(false);
  const [selectedCompanyid, setSelectedCompanyid] = useState(null);
  const [open, setOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width:800px)");
  const [companyToDelete, setCompanyToDelete] = useState(null);
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [selectedCompanyForPlan, setSelectedCompanyForPlan] = useState(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusTargetCompany, setStatusTargetCompany] = useState(null);
  const [pendingStatus, setPendingStatus] = useState("Inactive");

  const [searchKeyValue, setSearchKeyValue] = useState("");
  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  const handleExport = async (startDate, endDate) => {
    try {
      const response = await companyService.exportToPdf(startDate, endDate);
      // console.log(response)
      if (!response?.success || !response?.downloadUrl) {
        throw new Error("No download URL received from server");
      }
      const pdfUrl = response.downloadUrl;
      const newTab = window.open(pdfUrl, "_blank");
      if (!newTab) {
        const link = document.createElement("a");
        link.href = pdfUrl;
        link.download = "companies.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch (err) {
      toastAPI.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to export PDF"
      );
    }
  };

  const columns = [
    {
      id: "id",
      label: "Company Id",
      render: (row) => row.id || "—",
    },
    // { id: "id", label: "Id" },
    { id: "companyName", label: "Company Name" },

    {
      id: "plan",
      label: "Plan",
      renderCell: (row) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            justifyContent: "space-between",
          }}
        >
          {row.plan || "-"}
          {row.plan && (
            <Box
              sx={{ cursor: "pointer" }}
              onClick={() => {
                setSelectedCompanyForPlan(row.id);
                setPlanDialogOpen(true);
              }}
            >
              <img
                src="/assets/icons/editIcon.svg"
                alt="Change plan"
                style={{ width: 18, height: 18 }}
              />
            </Box>
          )}
        </Box>
      ),
    },

    { id: "createdAt", label: "Created At", sortable: true },

    {
      id: "status",
      label: "Status",
      align: "center",
      sortable: true,
      renderCell: (row) =>
        isActiveStatus(row.status) ? (
          <ActiveButton>Active</ActiveButton>
        ) : (
          <DeActiveButton>Deactivate</DeActiveButton>
        ),
    },
    {
      id: "statusToggle",
      label: "Active / Inactive",
      align: "center",
      renderCell: (row) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
          }}
        >
          <AntSwitch
            checked={isActiveStatus(row.status)}
            onChange={() => handleToggleCompanyStatus(row)}
            inputProps={{ "aria-label": "toggle company status" }}
          />
          {/* <Typography variant="caption">
            {isActiveStatus(row.status) ? "Active" : "Inactive"}
          </Typography> */}
        </Box>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" justifyContent="center" spacing={1}>
          <IconButton
            size="small"
            onClick={() => {
              setSelectedCompanyid(row.id);
        setOffcanvasOpen(true);
            }}
          >
            <Edit fontSize="small" color="primary" />
          </IconButton>
          {/* <IconButton
            size="small"
            onClick={() => {
              setCompanyToDelete(row);
        setDeleteDialogOpen(true);
            }}
          >
            <Delete fontSize="small" color="error" />
          </IconButton> */}
        </Stack>
      ),
    },
  ];

  const handleSort = (column, newOrder) => {
    setOrderBy(column);
    setOrder(newOrder);
  };

  const isActiveStatus = (status) =>
    String(status || "").toLowerCase() === "active";

  const updateCompanyStatus = async (companyId, nextStatus) => {
    await companyService.updateCompany(
      companyId,
      buildActivationPayload(nextStatus),
    );
    toastAPI.success(`Company set to ${nextStatus}`);
    resetCompanies();
  };

  const handleToggleCompanyStatus = (row) => {
    const nextStatus = isActiveStatus(row.status) ? "Inactive" : "Active";
    setCompanyToDelete(row.id)
    if (nextStatus === "Inactive") {
      setStatusTargetCompany(row);
      setPendingStatus(nextStatus);
      setStatusDialogOpen(true);
      return;
    }

    updateCompanyStatus(row.id, nextStatus).catch((err) => {
      toastAPI.error(
        getErrorMessage(err, "Failed to update company status"),
      );
    });
  };

  const handleConfirmStatusChange = async () => {
    if (!statusTargetCompany?.id) return;
    try {
      await updateCompanyStatus(statusTargetCompany.id, pendingStatus);
    } catch (err) {
      toastAPI.error(
        getErrorMessage(err, "Failed to update company status"),
      );
    } finally {
      setStatusDialogOpen(false);
      setStatusTargetCompany(null);
    }
  };

  const {
    items: companies,
    loadingInitial: loading,
    loadingMore,
    hasMore,
    loadMore,
    reset: resetCompanies,
  } = useInfinitePagination({
    pageSize: 10,
    resetDeps: [orderBy, order, searchKeyValue],
    fetchPage: async ({ page, pageSize, signal }) => {
      const res = await companyService.getCompaniesPaginated(
        {
          page,
          limit: pageSize,
          sortBy: orderBy,
          sortOrder: order,
          search: searchKeyValue?.trim() || undefined,
        },
        { signal },
      );

      return {
        items: res?.success ? res.data || [] : [],
        total: res?.totalCompanies ?? res?.count ?? res?.totalRecords ?? res?.totalCount,
      };
    },
  });

  const companyData = useMemo(
    () =>
      (companies || []).map((item, index) => ({
        id: item.companyId || item._id || item.id || `company-${index}`,
        companyName: item.companyName || "",
        login: 0,
        plan: item.plan
          ? `${item.plan}${item.planType ? ` ( ${item.planType} )` : ""}`
          : "",
        createdAt: item.createdAt
          ? formatDateDMY(item.createdAt, "")
          : "",
        status: item.status || "",
        country: item.country || "",
        phoneNumber: item.phoneNumber || "",
        currency: item.currency || "",
        adminId: item.userId || "",
        employeeCount: item.employeeCount ?? 0,
        subscription: item.subscription || "",
        price: item.price ?? "",
      })),
    [companies],
  );

  const refetch = () => {
    setPlanDialogOpen(false);
    setSelectedCompanyForPlan(null);
    resetCompanies();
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
            Companies Details
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              component={Link}
              to="/companies/add"
              prefetch={false}
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <AddIcon />
                </Box>
              }
            >
              Add New Company
            </PrimaryButton>

            <ExportPdfButton
              onClick={() => setExportDialogOpen(true)}
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <img src="/assets/icons/PDF.svg" alt="" />
                </Box>
              }
            >
              Export to PDF
            </ExportPdfButton>

            {/* <PrimaryButton
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <img src='/assets/icons/filterIcon.svg' alt="" />
                </Box>
              }
            >
              Filter
            </PrimaryButton> */}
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
              component={Link}
              to="/companies/add"
              prefetch={false}
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <AddIcon />
                </Box>
              }
            >
              Add New Company
            </PrimaryButton>

            <ExportPdfButton
              onClick={() => setExportDialogOpen(true)}
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <img src="/assets/icons/PDF.svg" alt="" />
                </Box>
              }
            >
              Export to PDF
            </ExportPdfButton>

            {/* <PrimaryButton
              startIcon={
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <img src='/assets/icons/filterIcon.svg' alt="" />
                </Box>
              }
            >
              Filter
            </PrimaryButton> */}
          </Stack>
        </Box>
      )}
      <Box overflow="scroll">
        {loading && companyData.length === 0 ? (
          <TableShimmer rows={6} columns={6} />
        ) : companyData.length === 0 && !searchKeyValue?.trim() ? (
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
            data={companyData}
            rowIdKey="id"
            loading={loading}
            onSort={handleSort}
            orderBy={orderBy}
            order={order}
            onSearch={(value) => {
              setSearchKeyValue(value);
            }}
            searchValue={searchKeyValue}
            searchDebounceMs={700}
            disableLocalSort={true}
            infiniteScroll={{
              enabled: true,
              hasMore,
              loading: loadingMore,
              onLoadMore: loadMore,
            }}
          />
        )}
      </Box>
      {/* Edit Company Canvas */}
      <EditCompanyOffcanvas
        open={offcanvasOpen}
        onClose={() => {
          setOffcanvasOpen(false);
          setSelectedCompanyid(null);
        }}
        companyId={selectedCompanyid}
      />

      {/* Delete Company Dialog */}
      <DeleteCompanyDialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        onConfirm={handleConfirmStatusChange} // ← sirf function pass karo, argument mat do yahan
        companyId={companyToDelete?.id} // ← .id use karo (tumhare data mein id hai, companyId nahi)
        message="Inactive this company will result in restrict access to Panel and Users will not be able to use the system. You can activate it again anytime to restore access."
      />

      {/* Status Change Confirmation */}
      {/* <Dialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Confirm Status Change</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            If you set this company to Inactive, all related data and access
            will be restricted and users will not be able to use the system.
            You can activate it again anytime to restore access.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <ExportPdfButton onClick={() => setStatusDialogOpen(false)}>
            Cancel
          </ExportPdfButton>
          <PrimaryButton onClick={handleConfirmStatusChange}>
            Confirm
          </PrimaryButton>
        </DialogActions>
      </Dialog> */}

      <ChangePlanDialog
        open={planDialogOpen}
        onClose={() => {
          setPlanDialogOpen(false);
        }}
        companyId={selectedCompanyForPlan}
        onPlanChanged={() => {
          refetch();
        }}
      />
      {/* Global Dialog */}
      <DateRangeExportDialog
        open={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        onConfirm={handleExport} // ← Dates मिलने पर API hit
      />
    </Box>
  );
}

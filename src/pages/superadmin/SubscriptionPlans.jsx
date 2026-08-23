// src/pages/superadmin/SubscriptionPlans.jsx
import React, { useCallback, useEffect, useState } from "react";
import { Box, IconButton, Stack, Typography, useMediaQuery } from "@mui/material";
import { Edit } from "@mui/icons-material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ActiveButton,
  DeActiveButton,
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import FeatureDetailsModal from "../../components/ui/components/dialog/FeatureDetailsModal";
import { TextButton } from "../../components/ui/base/buttons/TextButton";
import AddPlanModal from "../../components/ui/components/dialog/AddPlanModal";
import EditPlanModal from "../../components/ui/components/dialog/EditPlanModal";
import planService from "../../api/services/plan.service";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { toastAPI } from "../../services/toastBridge";
import AntSwitch from "../../components/ui/base/AntSwitch";
import { getErrorMessage, safeArray } from "../../utils/apiGuards";
import {
  buildActivationPayload,
  uniqueByKeys,
} from "../../utils/statusFilters";

export default function SubscriptionPlans() {
  const [page, setPage] = useState(1); // API ke liye 1-based
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [plansData, setPlansData] = useState([]);
  const [searchKeyValue, setSearchKeyValue] = useState("");

  const [featureModalOpen, setFeatureModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [planToEdit, setPlanToEdit] = useState(null);
  const [openMobileMenu, setOpenMobileMenu] = useState(false);

  const isMobile = useMediaQuery("(max-width:800px)");

  // Fetch plans with pagination
  const fetchPlans = useCallback(async () => {
    try {
      const params = {
        page,
        limit: rowsPerPage,
        search: searchKeyValue?.trim() || undefined,
      };
      const res = await planService.getPlans(params);

      if (res?.success) {
        const mapped = uniqueByKeys(safeArray(res?.plans), [
          "planId",
          "plan",
          "_id",
        ]).map((item) => ({
          ...item,
          planName: item.plan,
          planId: item.planId,
          originalFeatures: item.features || [],
        }));

        setPlansData(mapped);
        setTotalCount(res?.count || mapped.length);
      }
    } catch (err) {
      setPlansData([]);
      toastAPI.error(getErrorMessage(err, "Failed to load plans"));
    }
  }, [page, rowsPerPage, searchKeyValue]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  // Refresh after add/edit/delete
  const handleRefresh = () => {
    setOpenEditModal(false);
    setOpenAddModal(false);
    setOpenMobileMenu(false);
    fetchPlans();
  };

  const isActiveStatus = (status) => {
    const value = String(status ?? "").toLowerCase();
    return value === "active" || value === "enabled" || value === "1" || value === "true";
  };

  const handleToggleStatus = async (row) => {
    const planId = row?.planId;
    if (!planId) return;

    const wasActive = isActiveStatus(row.status);
    const nextActive = !wasActive;
    const nextUiStatus = nextActive ? "Active" : "Inactive";

    setPlansData((prev) =>
      prev.map((p) => (p?.planId === planId ? { ...p, status: nextUiStatus } : p)),
    );

    try {
      await planService.updatePlan(planId, buildActivationPayload(nextUiStatus));
      toastAPI.success(`Plan set to ${nextUiStatus}`);
    } catch (err) {
      setPlansData((prev) =>
        prev.map((p) => (p?.planId === planId ? { ...p, status: row.status } : p)),
      );
      toastAPI.error(getErrorMessage(err, "Failed to update plan status"));
    }
  };

  const columns = [
    {
      id: "srNo",
      label: "Sr No.",
      renderCell: (row, index) => `${index + 1}.`,
    },
    {
      id: "planName",
      label: "Plan Name",
    },
    {
      id: "userLimit",
      label: "User Limit",
      render: (row) => row.userLimit || "—",
    },
    {
      id: "pricePerMonth",
      label: "Price (Per Month)",
      renderCell: (row) => (row.pricePerMonth ? `₹${row.pricePerMonth}` : "—"),
    },
    {
      id: "pricePerYear",
      label: "Price (Per Year)",
      renderCell: (row) => (row.pricePerYear ? `₹${row.pricePerYear}` : "—"),
    },
    {
      id: "subscriptionDetails",
      label: "Subscription Details",
      renderCell: (row) => (
        <TextButton
          variant="outlined"
          size="small"
          onClick={() => {
            setSelectedPlan(row);
            setFeatureModalOpen(true);
          }}
        >
          View Features
        </TextButton>
      ),
    },
    {
      id: "status",
      label: "Status",
      renderCell: (row) =>
        isActiveStatus(row.status) ? (
          <ActiveButton sx={{ cursor: "text" }}>Enabled</ActiveButton>
        ) : (
          <DeActiveButton sx={{ cursor: "text" }}>Deactivate</DeActiveButton>
        ),
    },
    {
      id: "activeInactive",
      label: "Active / Inactive",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" justifyContent="center" alignItems="center">
          <AntSwitch
            checked={isActiveStatus(row.status)}
            onChange={() => handleToggleStatus(row)}
            inputProps={{ "aria-label": "toggle plan status" }}
          />
        </Stack>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      renderCell: (row) => (
        <Stack direction="row" spacing={1} justifyContent="center">
          <IconButton
            size="small"
            onClick={() => {
              setPlanToEdit(row);
              setOpenEditModal(true);
            }}
          >
            <Edit fontSize="small" color="primary" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const dynamicFeatureColumns = [
    {
      id: "feature",
      label: "Features",
      renderCell: (row) => (
        <Typography variant="body2" fontWeight={500}>
          {row.feature}
        </Typography>
      ),
    },
    {
      id: "included",
      label: "Included",
      renderCell: (row) =>
        row.included && (
          <img
            src="/assets/icons/Yes.svg"
            alt="Yes"
            style={{ width: 20, height: 20 }}
          />
        ),
    },
  ];

  const getFeaturesList = (plan) => {
    if (!plan?.originalFeatures || plan.originalFeatures.length === 0) {
      return [{ feature: "No features available", included: false }];
    }
    return plan.originalFeatures.map((f) => ({
      feature: f.featuresName || f,
      included: true,
    }));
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
            Subscription Plans Details
          </Typography>
        </Box>

        {!isMobile ? (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PrimaryButton
              onClick={() => setOpenAddModal(true)}
              startIcon={<AddIcon />}
            >
              Add New Plan
            </PrimaryButton>
            {/* <ExportPdfButton
              startIcon={<img src="/assets/icons/PDF.svg" alt="PDF" />}
            >
              Export to PDF
            </ExportPdfButton> */}
            {/* <PrimaryButton startIcon={<img src='/assets/icons/filterIcon.svg' alt="Filter" />}>
              Filter
            </PrimaryButton> */}
          </Stack>
        ) : (
          <IconButton
            onClick={() => setOpenMobileMenu((prev) => !prev)}
            sx={{ border: "1px solid var(--color-neutral-200-alt7)", borderRadius: 2 }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {isMobile && openMobileMenu && (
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
            maxHeight: openMobileMenu ? "300px" : "0px",
            zIndex: 30,
          }}
        >
          <Stack
            spacing={1.5}
            sx={{
              p: openMobileMenu ? 2 : 0,
              opacity: openMobileMenu ? 1 : 0,
              transition: "0.3s",
            }}
          >
            <PrimaryButton
              onClick={() => {
                setOpenAddModal(true);
                setOpenMobileMenu(false);
              }}
              startIcon={<AddIcon />}
            >
              Add New Plan
            </PrimaryButton>
          </Stack>
        </Box>
      )}

      {/* Table */}

      <Box overflow="scroll">
        {plansData.length === 0 && !searchKeyValue?.trim() ? (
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
            data={plansData}
            pagination={true}
            totalCount={totalCount}
            page={page - 1} // MUI Table 0-based
            rowsPerPage={rowsPerPage}
            onPageChange={(event, newPage) => setPage(newPage + 1)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(1);
            }}
            rowsPerPageOptions={[5, 10, 20, 50]}
            onSearch={(value) => {
              setSearchKeyValue(value);
              setPage(1);
            }}
            searchValue={searchKeyValue}
            searchDebounceMs={700}
          />
        )}
      </Box>

      {/* Dialogs */}
      <FeatureDetailsModal
        open={featureModalOpen}
        onClose={() => {
          setFeatureModalOpen(false);
          setSelectedPlan(null);
        }}
        title={`${selectedPlan?.planName || "Plan"} Features`}
        mockData={selectedPlan ? getFeaturesList(selectedPlan) : []}
        columns={dynamicFeatureColumns}
      />

      <AddPlanModal
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onSuccess={handleRefresh}
      />

      <EditPlanModal
        open={openEditModal}
        onClose={() => setOpenEditModal(false)}
        plan={planToEdit}
        onSuccess={handleRefresh}
      />
    </Box>
  );
}

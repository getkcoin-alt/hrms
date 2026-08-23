// components/ui/components/dialog/ChangePlanDialog.jsx
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, InputLabel, Select, MenuItem, Grid, Stack, Divider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { ExportPdfButton, PrimaryButton } from "../../base/buttons";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import planService from "../../../../api/services/plan.service";
import companyService from "../../../../api/services/company.service";
import { toast } from "react-toastify";
import { toastAPI } from "../../../../services/toastBridge";
import CardShimmer from "../../../common/shimmer/CardShimmer";
import ButtonShimmer from "../../../common/shimmer/ButtonShimmer";
import { getErrorMessage, safeArray } from "../../../../utils/apiGuards";
import { filterActiveItems, uniqueByKeys } from "../../../../utils/statusFilters";


function ChangePlanDialog({
  open,
  onClose,
  companyId,
  onPlanChanged,
}) {
  const [plansData, setPlansData] = useState([]);
  const [companyDetail, setCompanyDetail] = useState(null);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [loadingCompany, setLoadingCompany] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState("");
  const [selectedPlanType, setSelectedPlanType] = useState("Monthly");

  // Fetch plans
  useEffect(() => {
    if (!open) return;

    const fetchPlans = async () => {
      setLoadingPlans(true);
      try {
        const res = await planService.getPlans();
        setPlansData(
          uniqueByKeys(
            filterActiveItems(safeArray(res?.plans), ["status", "isActive"]),
            ["planId", "_id", "plan"],
          ),
        );
      } catch (err) {
        setPlansData([]);
        toastAPI.error(getErrorMessage(err, "Failed to load plans"));
      } finally {
        setLoadingPlans(false);
      }
    };

    fetchPlans();
  }, [open]);

  // Fetch company detail → only when companyId exists + dialog open
  useEffect(() => {
    if (!open || !companyId) return;

    const fetchCompany = async () => {
      setLoadingCompany(true);
      try {
        const res = await companyService.getCompany(companyId);
        // console.log("Company by ID response:", res);

        if (res?.success && res?.data) {
          setCompanyDetail(res.data);

          // Set current values AFTER plans might be loaded
          if (res.data.plan) {
            setSelectedPlan(res.data.plan.trim()); // trim just in case
          }
          if (res.data.planType) {
            setSelectedPlanType(res.data.planType);
          }
        }
      } catch (err) {
        toastAPI.error(getErrorMessage(err, "Failed to load company details"));
      } finally {
        setLoadingCompany(false);
      }
    };

    fetchCompany();
  }, [open, companyId]);

  // Debug helper – log when selection should happen
  useEffect(() => {
    if (selectedPlan && plansData.length > 0) {
      // console.log("Trying to pre-select plan:", selectedPlan);
      // console.log("Available plans:", plansData.map(p => p.plan));
    }
  }, [selectedPlan, plansData]);

  const handleUpdate = async () => {
    if (!selectedPlan || !selectedPlanType) {
      toast.warn("Please select plan and type");
      return;
    }
    if (!companyId) {
      toast.error("Company ID missing");
      return;
    }

    setSubmitting(true);
    try {
      const payload = { plan: selectedPlan, planType: selectedPlanType };
      await companyService.updateCompanyPlan(companyId, payload);
      toast.success(`Plan changed to ${selectedPlan} (${selectedPlanType})`);
      onPlanChanged?.();
      onClose();
    } catch (err) {
      console.error("Update failed:", err);
      toast.error(getErrorMessage(err, "Failed to update plan"));
    } finally {
      setSubmitting(false);
    }
  };

  const getPlanDisplay = (planObj) => `${planObj.plan}`;

  const isLoading = loadingPlans || loadingCompany;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ position: "relative", pt: 3, pb: 2 }}>
        <IconButton sx={{ position: "absolute", right: 12, top: 12 }} onClick={onClose}>
          <CloseIcon />
        </IconButton>
        <Typography variant="h6" fontWeight={600}>
          Change Plan for {companyDetail?.companyName || "Company"}
        </Typography>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pb: 4 }}>
        {isLoading ? (
          <Box sx={{ py: 2 }}>
            <CardShimmer height={180} lines={3} />
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* Plan Name */}
            <Grid container direction="column">
              <InputLabel required>Plan Name</InputLabel>
              <Select
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
                sx={{ mt: 1 }}
                disabled={submitting || plansData.length === 0}
              >
                <MenuItem value="" disabled>-- Select Plan --</MenuItem>
                {plansData.map((plan) => (
                  <MenuItem
                    key={plan._id || plan.planId || plan.plan}
                    value={plan.plan}
                  >
                    {getPlanDisplay(plan)}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            {/* Plan Type */}
            <Grid container direction="column">
              <InputLabel required>Plan Type</InputLabel>
              <Select
                value={selectedPlanType}
                onChange={(e) => setSelectedPlanType(e.target.value)}
                sx={{ mt: 1 }}
                disabled={submitting}
              >
                <MenuItem value="Monthly">Monthly</MenuItem>
                <MenuItem value="Yearly">Yearly</MenuItem>
              </Select>
            </Grid>
          </Box>
        )}

        <Stack direction="row" justifyContent="center" spacing={2} sx={{ mt: 5 }}>
          <PrimaryButton
            onClick={handleUpdate}
            disabled={submitting || isLoading || !selectedPlan}
            startIcon={submitting ? <ButtonShimmer width={72} height={14} radius={6} /> : <SwapHorizIcon />}
          >
            {submitting ? "Updating..." : "Change Plan"}
          </PrimaryButton>

          <ExportPdfButton onClick={onClose} disabled={submitting}>
            Cancel
          </ExportPdfButton>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

export default ChangePlanDialog;

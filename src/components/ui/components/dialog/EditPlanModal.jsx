// components/ui/components/dialog/EditPlanModal.jsx
import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Button, Stack, InputLabel, styled, FormControl, Select, MenuItem, TextField, Divider, Chip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { TextButton } from "../../base/buttons/TextButton";
import { ExportPdfButton, PrimaryButton } from "../../base/buttons";
import planService from "../../../../api/services/plan.service";
import { toastAPI } from "../../../../services/toastBridge";
import { getErrorMessage } from "../../../../utils/apiGuards";
import { buildActivationPayload } from "../../../../utils/statusFilters";


// Custom TextField styling
const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": {
      color: "var(--color-neutral-200)",
      opacity: 1,
    },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "var(--color-border-strong)",
      borderWidth: "1px",
    },
    "&:hover fieldset": {
      borderColor: "var(--color-black)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "var(--color-primary)",
      borderWidth: "1px",
      boxShadow: "none",
    },
  },
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus":
    {
      WebkitTextFillColor: "var(--color-black)",
      WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
      transition: "background-color 5000s ease-in-out 0s",
    },
});

const EditPlanModal = ({ open, onClose, plan, onSuccess }) => {
  const [error, setError] = useState(null);

  const [planName, setPlanName] = useState("");
  const [userLimit, setUserLimit] = useState("");
  const [priceMonthly, setPriceMonthly] = useState("");
  const [priceYearly, setPriceYearly] = useState("");
  const [status, setStatus] = useState("Active");

  const [existingFeatures, setExistingFeatures] = useState([]);
  const [newFeatures, setNewFeatures] = useState([""]);

  // Fetch plan details when modal opens
  useEffect(() => {
    if (open && plan?.planId) {
      const fetchPlan = async () => {
        setError(null);

        try {
          const res = await planService.getPlan(plan.planId);
          if (res?.success && res?.data) {
            const data = res.data;
            setPlanName(data.plan || "");
            setUserLimit(data.userLimit || "");
            setPriceMonthly(data.pricePerMonth || "");
            setPriceYearly(data.pricePerYear || "");
            setStatus(data.status || "Active");

            // Load existing features (these will be removable now)
            const loadedFeatures =
              data.features?.map((f) => f.featuresName || f) || [];
            setExistingFeatures(loadedFeatures);

            // Start with one empty input for new features
            setNewFeatures([""]);
          } else {
            setError("Failed to load plan details");
          }
        } catch (err) {
          toastAPI.error(getErrorMessage(err, "Failed to load plan details"));
        }
      };

      fetchPlan();
    }
  }, [open, plan?.planId]);

  // Remove an existing feature (from fetched list)
  const handleRemoveExistingFeature = (indexToRemove) => {
    setExistingFeatures((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleAddNewFeature = () => {
    setNewFeatures([...newFeatures, ""]);
  };

  const handleRemoveNewFeature = (index) => {
    if (newFeatures.length > 1) {
      setNewFeatures(newFeatures.filter((_, i) => i !== index));
    }
  };

  const handleNewFeatureChange = (index, value) => {
    const updated = [...newFeatures];
    updated[index] = value;
    setNewFeatures(updated);
  };

  const handleSubmit = async () => {
    // Combine remaining existing + new valid features
    const allFeatures = [
      ...existingFeatures,
      ...newFeatures.filter((f) => f.trim() !== ""),
    ];

    const payload = {
      userLimit: userLimit.trim() || "Unlimited",
      plan: planName.trim(),
      pricePerMonth: Number(priceMonthly) || 0,
      pricePerYear: Number(priceYearly) || 0,
      features: allFeatures,
      ...buildActivationPayload(status),
    };

    try {
      const res = await planService.updatePlan(plan.planId, payload);
      if (res?.success) {
        onSuccess?.();
        onClose();
      } else {
        console.error("Update failed:", res);
      }
    } catch (err) {
      toastAPI.error(getErrorMessage(err, "Failed to update plan"));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Edit Plan
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 12, top: 12 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />

      {error ? (
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography color="error">{error}</Typography>
        </Box>
      ) : (
        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            {/* Plan Name */}
            <Grid size={{ xs:12, md:6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Plan Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
              />
            </Grid>

            {/* User Limit */}
            <Grid size={{ xs:12, md:6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                User Limit
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                value={userLimit}
                onChange={(e) => setUserLimit(e.target.value)}
                placeholder="e.g. Unlimited or 50"
              />
            </Grid>

            {/* Price Monthly */}
            <Grid size={{ xs:12, md:6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Price (Monthly) <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                type="number"
                value={priceMonthly}
                onChange={(e) => setPriceMonthly(e.target.value)}
              />
            </Grid>

            {/* Price Yearly */}
            <Grid size={{ xs:12, md:6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Price (Yearly) <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                type="number"
                value={priceYearly}
                onChange={(e) => setPriceYearly(e.target.value)}
              />
            </Grid>

            {/* Features Section */}
            <Grid size={{ xs:12, md:6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Features</InputLabel>

              {/* New Features Inputs */}
              {newFeatures.map((feature, index) => (
                <React.Fragment key={index}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 2,
                      pb: 1,
                    }}
                  >
                    <CustomTextField
                      fullWidth
                      size="small"
                      placeholder="Enter Features"
                      value={feature}
                      onChange={(e) =>
                        handleNewFeatureChange(index, e.target.value)
                      }
                    />
                  </Box>

                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Box sx={{ minWidth: 110 }}>
                      {newFeatures.length > 1 &&
                        index === newFeatures.length - 1 && (
                          <TextButton
                            onClick={() => handleRemoveNewFeature(index)}
                          >
                            − Less More
                          </TextButton>
                        )}
                    </Box>

                    <Box sx={{ minWidth: 110, textAlign: "right" }}>
                      {index === newFeatures.length - 1 && (
                        <TextButton onClick={handleAddNewFeature}>
                          + Add More
                        </TextButton>
                      )}
                    </Box>
                  </Box>
                </React.Fragment>
              ))}

              {/* Existing Features (with remove cross) */}
              <Box sx={{ mt: 3, display: "flex", flexWrap: "wrap", gap: 1 }}>
                {existingFeatures
                  .filter((f) => f.trim())
                  .map((f, i) => (
                    <Box
                      key={i}
                      sx={{
                        border: "1px solid var(--color-neutral-50-alt2)",
                        width: "fit-content",
                        p: 1,
                        borderRadius: 0.5,
                        backgroundColor: "var(--color-surface)",
                        boxShadow: "0 1px 3px var(--color-black-alpha-10)",
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography
                          sx={{ whiteSpace: "nowrap", fontSize: "0.875rem" }}
                        >
                          {f}
                        </Typography>
                        <img
                          src="/assets/icons/No.svg"
                          alt="Remove feature"
                          style={{ width: 18, height: 18, cursor: "pointer" }}
                          onClick={() => handleRemoveExistingFeature(i)}
                        />
                      </Box>
                    </Box>
                  ))}
              </Box>
            </Grid>

            {/* Status */}
            <Grid size={{ xs:12, md:6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Status <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small">
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Action Buttons */}
          <Stack
            direction="row"
            justifyContent="center"
            spacing={2}
            sx={{ mt: 5 }}
          >
            <PrimaryButton onClick={handleSubmit}>Update Plan</PrimaryButton>
            <ExportPdfButton onClick={onClose}>Cancel</ExportPdfButton>
          </Stack>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default EditPlanModal;

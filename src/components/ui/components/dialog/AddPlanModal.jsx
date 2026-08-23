// components/ui/components/dialog/AddPlanModal.jsx
import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Button, Stack, InputLabel, styled, FormControl, Select, MenuItem, TextField, Divider } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { TextButton } from '../../base/buttons/TextButton';
import { ExportPdfButton, PrimaryButton } from '../../base/buttons';
import { toast } from 'react-toastify'; // ya jo bhi toast library use kar rahe ho
import planService from '../../../../api/services/plan.service';
import ButtonShimmer from "../../../common/shimmer/ButtonShimmer";
import { getErrorMessage } from "../../../../utils/apiGuards";
import { buildActivationPayload } from "../../../../utils/statusFilters";


const CustomSelect = styled(Select)({
    backgroundColor: 'var(--color-surface) !important',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-border-strong)' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-border-strong)' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-primary)' },
});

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


const AddPlanModal = ({ open, onClose, onSubmit, onSuccess }) => {
    const [loading, setLoading] = useState(false);

    const [planName, setPlanName] = useState('');
    const [planType, setPlanType] = useState('Monthly'); // Naya field
    const [userLimit, setUserLimit] = useState('');
    const [pricePerMonth, setPricePerMonth] = useState('');
    const [pricePerYear, setPricePerYear] = useState('');
    const [status, setStatus] = useState('Active');
    const [features, setFeatures] = useState(['']);

    // Validation errors
    const [errors, setErrors] = useState({});

    const handleAddFeature = () => setFeatures([...features, '']);

    const handleRemoveFeature = (index) => {
        if (features.length > 1) {
            setFeatures(features.filter((_, i) => i !== index));
        }
    };

    const handleFeatureChange = (index, value) => {
        const updated = [...features];
        updated[index] = value;
        setFeatures(updated);
    };

    const validateForm = () => {
        const newErrors = {};

        if (!planName.trim()) newErrors.planName = 'Plan Name is required';
        if (!userLimit || isNaN(userLimit) || userLimit <= 0)
            newErrors.userLimit = 'Valid User Limit is required';
        if (!pricePerMonth || isNaN(pricePerMonth) || pricePerMonth < 0)
            newErrors.pricePerMonth = 'Valid Monthly Price is required';
        if (!pricePerYear || isNaN(pricePerYear) || pricePerYear < 0)
            newErrors.pricePerYear = 'Valid Yearly Price is required';

        const validFeatures = features.filter(f => f.trim() !== '');
        if (validFeatures.length === 0)
            newErrors.features = 'At least one feature is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        const payload = {
            plan: planName.trim(),
            planType: planType, // Monthly or Yearly – aap change kar sakte ho agar alag field ho
            userLimit: Number(userLimit),
            pricePerMonth: Number(pricePerMonth),
            pricePerYear: Number(pricePerYear),
            ...buildActivationPayload(status),
            features: features
                .filter(f => f.trim() !== '')
                .map(f => f.trim()), // sirf non-empty features
        };

        // console.log('Sending to API:', payload); // Debug ke liye

        setLoading(true);
        try {
            const response = await planService.createPlan(payload); // <-- Yeh API method banao backend ke hisab se
            // console.log('Plan added successfully:', response);

            toast.success('Plan added successfully!');

            // Parent component ko refresh karne ke liye callback (optional)
            if (onSubmit) onSubmit(response);
            onSuccess();

            // Reset form
            setPlanName('');
            setUserLimit('');
            setPricePerMonth('');
            setPricePerYear('');
            setFeatures(['']);
            setErrors({});
        } catch (error) {
            console.error('Error adding plan:', error);
            toast.error(getErrorMessage(error, 'Failed to add plan'));
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            onClose();
            // Reset on close
            setPlanName('');
            setUserLimit('');
            setPricePerMonth('');
            setPricePerYear('');
            setFeatures(['']);
            setStatus('Active');
            setErrors({});
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Typography variant="h6" fontWeight={600}>
                    Add New Plan
                </Typography>
                <IconButton onClick={handleClose} disabled={loading} sx={{ position: 'absolute', right: 12, top: 12 }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <Divider />
            <DialogContent sx={{ pt: 3 }}>
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                            Plan Name: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                        </InputLabel>
                        <CustomTextField
                            fullWidth
                            size="small"
                            placeholder="e.g. Basic"
                            value={planName}
                            onChange={(e) => setPlanName(e.target.value)}
                            error={!!errors.planName}
                            helperText={errors.planName}
                            disabled={loading}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Plan Type</InputLabel>
                        <FormControl fullWidth size="small">
                            <CustomSelect
                                value={planType}
                                onChange={(e) => setPlanType(e.target.value)}
                                disabled={loading}
                            >
                                <MenuItem value="Monthly">Monthly</MenuItem>
                                <MenuItem value="Yearly">Yearly</MenuItem>
                            </CustomSelect>
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                            User Limit: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                        </InputLabel>
                        <CustomTextField
                            fullWidth
                            size="small"
                            type="number"
                            placeholder="30"
                            value={userLimit}
                            onChange={(e) => setUserLimit(e.target.value)}
                            error={!!errors.userLimit}
                            helperText={errors.userLimit}
                            disabled={loading}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                            Price (Per Month): <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                        </InputLabel>
                        <CustomTextField
                            fullWidth
                            size="small"
                            type="number"
                            placeholder="299"
                            value={pricePerMonth}
                            onChange={(e) => setPricePerMonth(e.target.value)}
                            error={!!errors.pricePerMonth}
                            helperText={errors.pricePerMonth}
                            disabled={loading}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                            Price (Per Year): <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                        </InputLabel>
                        <CustomTextField
                            fullWidth
                            size="small"
                            type="number"
                            placeholder="1999"
                            value={pricePerYear}
                            onChange={(e) => setPricePerYear(e.target.value)}
                            error={!!errors.pricePerYear}
                            helperText={errors.pricePerYear}
                            disabled={loading}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Status</InputLabel>
                        <FormControl fullWidth size="small">
                            <CustomSelect
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                disabled={loading}
                            >
                                <MenuItem value="Active">Active</MenuItem>
                                <MenuItem value="Inactive">Inactive</MenuItem>
                            </CustomSelect>
                        </FormControl>
                    </Grid>

                    {/* Features Section */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <InputLabel sx={{ mb: 1, fontWeight: 600, fontSize: '1rem' }}>
                            Features: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                        </InputLabel>

                        {features.map((feature, index) => (
                            <>
                                <Box
                                    key={index}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 2,
                                        pb: 1,
                                    }}
                                >

                                    <CustomTextField
                                        fullWidth
                                        size="small"
                                        placeholder={`e.g. New Feature ${index+1}`}
                                        value={feature}
                                        onChange={(e) => handleFeatureChange(index, e.target.value)}
                                        disabled={loading}
                                    />

                                </Box>
                                <Box display='flex' alignItems='center' justifyContent='space-between'>
                                    <Box sx={{ minWidth: 110 }}>
                                        {features.length > 1 && index === features.length - 1 && (
                                            <TextButton
                                                onClick={() => handleRemoveFeature(index)}
                                            >
                                                − Less More
                                            </TextButton>
                                        )}
                                    </Box>
                                    <Box sx={{ minWidth: 110, textAlign: 'right' }}>
                                        {index === features.length - 1 && (
                                            <TextButton
                                                onClick={handleAddFeature}
                                            >
                                                + Add More
                                            </TextButton>
                                        )}
                                    </Box>
                                </Box>
                            </>
                        ))}

                        {errors.features && (
                            <Typography color="error" variant="caption" sx={{ ml: 1 }}>
                                {errors.features}
                            </Typography>
                        )}

                    </Grid>
                </Grid>

                <Box sx={{ mt: 5, textAlign: 'center' }}>
                    <PrimaryButton
                        onClick={handleSubmit}
                        disabled={loading}
                        startIcon={loading ? <ButtonShimmer width={72} height={14} radius={6} /> : null}
                    >
                        {loading ? 'Adding...' : 'Add Plan'}
                    </PrimaryButton>
                    <ExportPdfButton
                        onClick={handleClose}
                        disabled={loading}
                        sx={{ ml: 2 }}
                    >
                        Cancel
                    </ExportPdfButton>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default AddPlanModal;

// src/components/offcanvas/EditCompanyOffcanvas.jsx
import { Drawer, Box, Typography, IconButton, Divider, Stack } from "@mui/material";
import { ChevronLeft } from '@mui/icons-material';
import EditCompanyForm from '../../../../pages/superadmin/EditCompany';
import { companyService } from '../../../../api';
import { useEffect, useState, useCallback } from 'react';
import { toastAPI } from "../../../../services/toastBridge";
import FormShimmer from "../../../common/shimmer/FormShimmer";

export default function EditCompanyOffcanvas({ open, onClose, companyId }) {
    const [companyData, setCompanyData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchCompanyById = useCallback(async (id) => {
        if (!id) return;

        // Prevent double fetch
        if (loading || companyData?._id) return;

        setLoading(true);
        setError(null);

        try {
            const res = await companyService.getCompany(id);
            if (res?.success && res?.data) {
                // We keep almost original structure → form will remap
                setCompanyData(res.data);
            } else {
                setError('Company not found');
            }
        } catch (err) {
            toastAPI.error(err.response.data.message);
            setError('Failed to load company data');
        } finally {
            setLoading(false);
        }
    }, [loading, companyData]);

    useEffect(() => {
        if (open && companyId) {
            fetchCompanyById(companyId);
        }
        // Reset when closing
        return () => {
            if (!open) {
                setCompanyData(null);
                setError(null);
            }
        };
    }, [open, companyId, fetchCompanyById]);

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: { width: { xs: '100%', sm: 480 }, bgcolor: 'var(--color-blue-50-alt13)' }
            }}
        >
            <Box sx={{ position: 'sticky', top: 0, bgcolor: 'var(--color-blue-50-alt13)', zIndex: 10 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" p={2}>
                    <IconButton onClick={onClose}><ChevronLeft /></IconButton>
                    <Typography variant="h6" fontWeight={600}>Edit Company</Typography>
                    <Box sx={{ width: 40 }} />
                </Stack>
                <Divider />
            </Box>

            <Box sx={{ p: 3, flex: 1, overflow: 'auto' }}>
                {loading ? (
                    <FormShimmer fields={6} columns={1} />
                ) : error ? (
                    <Typography color="error" align="center" my={6}>
                        {error}
                    </Typography>
                ) : companyData && (
                    <EditCompanyForm 
                        initialData={companyData} 
                        onClose={onClose} 
                        companyId={companyId}
                    />
                )}
            </Box>
        </Drawer>
    );
}

// components/ui/components/dialog/FeatureDetailsModal.jsx
import React from 'react';
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import GlobalTable from '../../../common/GlobalTable';

const FeatureDetailsModal = ({
    open,
    onClose,
    title = "Feature Details",
    mockData = [],
    columns = [],
}) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ pb: 1 }}>
                <Typography variant="h6" fontWeight={600} sx={{ color: 'var(--color-cyan-500-alt2)' }}>
                    {title}
                </Typography>
                <IconButton
                    onClick={onClose}
                    sx={{ position: 'absolute', right: 12, top: 12 }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p:2 }}>
                <GlobalTable
                    columns={columns}
                    data={mockData}
                    pagination={false}
                />
            </DialogContent>
        </Dialog>
    );
};

export default FeatureDetailsModal;

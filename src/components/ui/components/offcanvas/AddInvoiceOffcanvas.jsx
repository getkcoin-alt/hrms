// src/components/offcanvas/AddInvoiceOffcanvas.jsx
import { Drawer, Box, Typography, IconButton, Divider, Stack } from "@mui/material";
import { ChevronLeft } from '@mui/icons-material';
import AddInvoiceForm from '../../../../pages/superadmin/AddInvoice';

export default function AddInvoiceOffcanvas({ open, onClose }) {
    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            ModalProps={{ keepMounted: true }}
            PaperProps={{
                sx: {
                    width: { xs: '100%', sm: 470 },
                    bgcolor: 'var(--color-blue-50-alt13)',
                    display: 'flex',
                    flexDirection: 'column',
                    '&::-webkit-scrollbar': { display: 'none' },
                    '-ms-overflow-style': 'none',
                    scrollbarWidth: 'none',
                },
            }}
        >
            {/* Header */}
            <Box sx={{ flexShrink: 0, position: 'sticky', top: 0, bgcolor: 'var(--color-blue-50-alt13)', zIndex: 10, borderBottom: '1px solid var(--color-border)' }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" p={2}>
                    <IconButton onClick={onClose}>
                        <ChevronLeft />
                    </IconButton>
                    <Typography variant="h6" fontWeight={600}>
                        Add Invoice
                    </Typography>
                    <Box sx={{ width: 40 }} />
                </Stack>
                <Divider />
            </Box>

            {/* Form */}
            <AddInvoiceForm onClose={onClose} />
        </Drawer>
    );
}

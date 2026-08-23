import React, { useState } from 'react';
import { alpha, Box, Stack, Typography } from "@mui/material";
import GlobalBreadcrumb from '../../components/ui/base/Breadcrumb';
import GlobalTable from '../../components/common/GlobalTable';
import { ActiveButton, DeActiveButton, DeleteIconButton, ExportPdfButton, PrimaryButton } from '../../components/ui/base/buttons';
import { Link } from 'react-router-dom';
import DeleteIcon from "@mui/icons-material/Delete";
import DeleteConfirmDialog from '../../components/ui/components/dialog/DeleteConfirmDialog';

export default function ContactRequests() {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [orderBy, setOrderBy] = useState('name');
    const [order, setOrder] = useState('asc');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [companyToDelete, setCompanyToDelete] = useState(null);
    const mockData = [
        {
            name: "Rare Assembly",
            email: "RareAssembly@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "16-Jun-2024",
            status: "Active",
        },
        {
            name: "Olson-Howe",
            email: "Olson-Howe@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "18-Jul-2024",
            status: "Active",
        },
        {
            name: "Splashed Craft",
            email: "SplashedCraft@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "23-Jul-2024",
            status: "inactive",
        },
        {
            name: "Flashed Craft",
            email: "FlashedCraft@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "25-Jul-2024",
            status: "Active",
        },
        {
            name: "Hearty Home Décor",
            email: "HeartyHomeDécor@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "27-Jul-2024",
            status: "Active",
        },
        {
            name: "Enopia Solutions",
            email: "EnopiaSolutions@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "29-Jun-2024",
            status: "inactive",
        },
        {
            name: "Graph Matic",
            email: "GraphMatic@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "30-Jul-2024",
            status: "Active",
        },
        {
            name: "Wayne Enterprises",
            email: "WayneEnterprises@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "03-Aug-2024",
            status: "Active",
        },
        {
            name: "Homespun Co",
            email: "HomespunCo@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "07-Aug-2024",
            status: "Active",
        },
        {
            name: "The Bitter Dish",
            email: "TheBitterDish@gmail.com",
            category: "Sample Text",
            contact: "+91 9999999999",
            details: "Simple Text",
            createdAt: "10-Aug-2024",
            status: "Active",
        },
    ];

    const columns = [
        {
            id: "srNo",
            label: "Sr No.",
            renderCell: (row, index) => `${index + 1}.`,
        },
        { id: "name", label: "Name", sortable: false },
        { id: "email", label: "Email", sortable: false },
        { id: "category", label: "Category", sortable: false },
        { id: "contact", label: "Contact Details", sortable: false },
        { id: "details", label: "Details", sortable: false },
        {
            id: "createdAt",
            label: "Created at",
            sortable: true,
        },
        {
            id: "status",
            label: "Status",
            sortable: true,
            renderCell: (row) =>
                row.status === "Active" ? (
                    <ActiveButton>Active</ActiveButton>
                ) : (
                    <DeActiveButton>Deactivate</DeActiveButton>
                ),
        },
        {
            id: "action",
            label: "Action",
            sortable: false,
            renderCell: (row) => (
                <DeleteIconButton
                    onClick={() => {
                        setCompanyToDelete(row);
                        setDeleteDialogOpen(true);
                    }}
                    aria-label="delete"
                >
                    <DeleteIcon sx={{ color: "var(--color-red-600-alt4)" }} />
                </DeleteIconButton>
            ),
        },
    ];

    const handleSort = (column, newOrder) => {
        setOrderBy(column);
        setOrder(newOrder);
    };

    const handleDeleteConfirm = () => {
        if (companyToDelete) {
            // console.log('Deleting plan:', companyToDelete.companyName);

            // alert(`Deleted ${companyToDelete.companyName}`);
        }

        setDeleteDialogOpen(false);
        setCompanyToDelete(null);
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setCompanyToDelete(null);
    };

    const isComingSoon = true;

    if (isComingSoon) {
        return (
            <Box
                sx={{
                    position: 'relative',
                    width: '100%',
                    height: '100vh',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    background: `linear-gradient(135deg, 
                        var(--color-blue-300-alt2) 0%, 
                        var(--color-indigo-500-alt6) 50%, 
                        var(--color-indigo-300-alt5) 100%)`,
                    overflow: 'hidden',
                }}
            >
                {/* Animated background circles for depth */}
                <Box
                    sx={{
                        position: 'absolute',
                        width: '600px',
                        height: '600px',
                        borderRadius: '50%',
                        background: alpha('var(--color-surface)', 0.1),
                        top: '-200px',
                        left: '-200px',
                        animation: 'float 20s infinite ease-in-out',
                    }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        width: '800px',
                        height: '800px',
                        borderRadius: '50%',
                        background: alpha('var(--color-indigo-300-alt5)', 0.2),
                        bottom: '-300px',
                        right: '-300px',
                        animation: 'float 25s infinite ease-in-out reverse',
                    }}
                />

                {/* Main Content */}
                <Box sx={{ textAlign: 'center', zIndex: 1 }}>
                    {/* Big Heading with glow effect */}
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: 800,
                            color: 'var(--color-surface)',
                            mb: 3,
                            letterSpacing: '0.1em',
                            textShadow: '0 0 30px var(--color-white-alpha-50)',
                            animation: 'pulse 3s infinite',
                        }}
                    >
                        COMING SOON
                    </Typography>

                    {/* Subtitle */}
                    <Typography
                        variant="h6"
                        sx={{
                            color: 'var(--color-white-alpha-90)',
                            mb: 6,
                            fontWeight: 500,
                            maxWidth: '600px',
                            mx: 'auto',
                            lineHeight: 1.6,
                        }}
                    >
                        We're working hard to bring you an amazing Contact Requests management experience.
                        <br />
                        Stay tuned – something awesome is on the way!
                    </Typography>

                    {/* Small dots animation */}
                    <Box sx={{ mt: 6, display: 'flex', justifyContent: 'center', gap: 1 }}>
                        {[0, 1, 2].map((i) => (
                            <Box
                                key={i}
                                sx={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    background: 'var(--color-surface)',
                                    animation: `bounce 1.4s infinite ease-in-out both`,
                                    animationDelay: `${i * 0.2}s`,
                                }}
                            />
                        ))}
                    </Box>
                </Box>

                {/* CSS Animations */}
                <style jsx>{`
                    @keyframes float {
                        0%, 100% { transform: translateY(0) rotate(0deg); }
                        50% { transform: translateY(-40px) rotate(10deg); }
                    }
                    @keyframes pulse {
                        0%, 100% { opacity: 1; transform: scale(1); }
                        50% { opacity: 0.9; transform: scale(1.05); }
                    }
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                    @keyframes bounce {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-20px); }
                    }
                `}</style>
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', mb: 3 }}>
                <Box>
                    {/* <GlobalBreadcrumb /> */}
                    <Typography variant="h6" fontWeight={600} color="text.primary">
                        Contact Requests Details
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1.5} alignItems="center">
                    {/* Export to PDF Button */}
                    <ExportPdfButton
                        startIcon={<Box sx={{ display: 'flex', alignItems: 'center' }}><img src='/assets/icons/PDF.svg' alt='' /></Box>}
                    >
                        Export to PDF
                    </ExportPdfButton>

                    {/* Filter Button */}
                    {/* <PrimaryButton
                        startIcon={<Box sx={{ display: 'flex', alignItems: 'center' }}><img src='/assets/icons/filterIcon.svg' alt='' /></Box>}
                    >
                        Filter
                    </PrimaryButton> */}
                </Stack>
            </Box>

            <Box overflow='scroll'>
                {mockData.length > 0 ?
                    <>
                        <Box display='flex' justifyContent='center' alignItems='center' height='100%'>
                            <img src='/assets/images/NoData.svg' alt="" />
                        </Box>
                    </>
                    :
                    <GlobalTable
                        columns={columns}
                        data={mockData}
                        pagination={true}
                        totalCount={mockData.length}
                        page={page}
                        rowsPerPage={rowsPerPage}
                        onPageChange={setPage}
                        onRowsPerPageChange={setRowsPerPage}
                        onSort={handleSort}
                        orderBy={orderBy}
                        order={order}
                    />
                }
            </Box>

            {/* Delete Contact Request Dialog */}
            <DeleteConfirmDialog
                open={deleteDialogOpen}
                onClose={handleDeleteCancel}
                onConfirm={handleDeleteConfirm}
                message='Are you sure. You want to delete this Contact Request?'
            />

        </Box>
    );
}

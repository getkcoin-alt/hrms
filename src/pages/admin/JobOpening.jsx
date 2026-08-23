import { useState } from 'react';
import { Box, Typography, Stack, useMediaQuery, IconButton } from "@mui/material";
import GlobalBreadcrumb from '../../components/ui/base/Breadcrumb';
import GlobalTable from '../../components/common/GlobalTable';
import AddIcon from '@mui/icons-material/Add';
import { Link } from 'react-router-dom';
import { PrimaryButton } from '../../components/ui/base/buttons';
import DeleteConfirmDialog from '../../components/ui/components/dialog/DeleteConfirmDialog';
import jobOpeningService from '../../api/services/jobOpening.service';
import useInfinitePagination from "../../hooks/useInfinitePagination";
import { formatDateDMY } from "../../utils/dateFormat";

export default function JobOpeningPage() {
    const [orderBy, setOrderBy] = useState('postedDate');
    const [order, setOrder] = useState('desc');
    const [open, setOpen] = useState(false);
    const [searchKeyValue, setSearchKeyValue] = useState("");
    const isMobile = useMediaQuery("(max-width:800px)");
    const [openDelete, setOpenDelete] = useState(false);
    const [jobToDelete, setJobToDelete] = useState(null);

    const {
        items: jobs,
        loadingInitial: loading,
        loadingMore,
        hasMore,
        loadMore,
        reset,
    } = useInfinitePagination({
        pageSize: 10,
        resetDeps: [orderBy, order, searchKeyValue],
        fetchPage: async ({ page, pageSize, signal }) => {
            const res = await jobOpeningService.getAllJobOpenings(
                {
                    page,
                    limit: pageSize,
                    sortBy: orderBy,
                    sortOrder: order,
                    search: searchKeyValue?.trim() || undefined,
                },
                { signal },
            );
            return { items: res?.data || [], total: res?.totalJobs ?? res?.total ?? null };
        },
    });

    const handleDeleteClick = (job) => {
        setJobToDelete(job);
        setOpenDelete(true);
    };

    const handleDeleteConfirm = async () => {
        if (!jobToDelete?.jobId) return;
        try {
            const res = await jobOpeningService.deleteJobOpening(jobToDelete.jobId);
            if (res.success) {
                // toastAPI.success("Job opening deleted");
                reset();
            } else {
                // toastAPI.error("Failed to delete job opening");
            }
        } catch (error) {
            console.error("Error deleting job opening:", error);
        } finally {
            setOpenDelete(false);
            setJobToDelete(null);
        }
    };

    const columns = [
        { id: "srNo", label: "Sr No.", renderCell: (_, idx) => idx + 1 },
        { id: "position", label: "Position" },
        { id: "noOfPosition", label: "No. of Position" },
        { id: "expectedSalary", label: "Expected CTC", renderCell: (row) => `₹ ${row.expectedSalary?.toLocaleString() || 0}` },
        { id: "requestedBy", label: "Requested By" },
        {
            id: "jobDetails",
            label: "Job Details",
            renderCell: () => (
                <img src='/assets/icons/downloadJob.svg' alt="download" style={{ cursor: 'pointer' }} />
            ),
        },
        { id: "postedDate", label: "Posted Date", renderCell: (row) => formatDateDMY(row.postedDate) },
        { id: "lastDateApply", label: "Last Date Apply", renderCell: (row) => formatDateDMY(row.lastDateToApply) },
        { id: "closeDate", label: "Close Date", renderCell: (row) => formatDateDMY(row.closeDate) },
        { id: "status", label: "Status" },
        {
            id: "actions",
            label: "Actions",
            renderCell: (row) => (
                <Stack direction="row" spacing={1}>
                    <IconButton
                        size="small"
                        component={Link}
                        to={`/recruitment/job-opening/edit/${row.jobId}`}
                    >
                        <img src='/assets/icons/editIcon.svg' alt="edit" style={{ width: 18, height: 18 }} />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => handleDeleteClick(row)}
                    >
                        <img src='/assets/icons/deleteIcon.svg' alt="delete" style={{ width: 18, height: 18 }} />
                    </IconButton>
                </Stack>
            ),
        },
    ];

    return (
        <Box sx={{ position: "relative" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', mb: 3 }}>
                <Box>
                    {/* <GlobalBreadcrumb /> */}
                    <Typography variant="h6" fontWeight={600} color="text.primary">
                        Job Opening Details
                    </Typography>
                </Box>
                {!isMobile ? (
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <PrimaryButton
                            component={Link}
                            to="/recruitment/job-opening/addNewJob"
                            prefetch={false}
                            startIcon={<Box sx={{ display: 'flex', alignItems: 'center' }}><AddIcon /></Box>}
                        >
                            Add New Job
                        </PrimaryButton>
                    </Stack>
                ) : (
                    <IconButton
                        onClick={() => setOpen(!open)}
                        sx={{
                            border: "1px solid var(--color-neutral-200-alt7)", borderRadius: 2, position: 'relative',
                            zIndex: 20
                        }}
                    >
                        <AddIcon />
                    </IconButton>
                )}
            </Box>

            {isMobile && open && (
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
                        zIndex: 30
                    }}
                >
                    <Stack spacing={1.5} sx={{ p: open ? 2 : 0, opacity: open ? 1 : 0, transition: "0.3s" }}>
                        <PrimaryButton
                            component={Link}
                            to="/recruitment/job-opening/addNewJob"
                            prefetch={false}
                            startIcon={<Box sx={{ display: 'flex', alignItems: 'center' }}><AddIcon /></Box>}
                        >
                            Add New Job
                        </PrimaryButton>
                    </Stack>
                </Box>
            )}

            <Box overflow='scroll'>
                <GlobalTable
                    columns={columns}
                    data={jobs}
                    loading={loading}
                    infiniteScroll={{
                        enabled: true,
                        hasMore,
                        loading: loadingMore,
                        onLoadMore: loadMore,
                    }}
                    onSort={(col, dir) => {
                        setOrderBy(col);
                        setOrder(dir);
                    }}
                    orderBy={orderBy}
                    order={order}
                    onSearch={(value) => {
                        setSearchKeyValue(value);
                    }}
                    searchValue={searchKeyValue}
                    searchDebounceMs={700}
                    disableLocalSort={true}
                />
            </Box>

            <DeleteConfirmDialog
                open={openDelete}
                onClose={() => setOpenDelete(false)}
                onConfirm={handleDeleteConfirm}
                title="Delete Job Opening"
                message={`Are you sure you want to delete this job opening (${jobToDelete?.position})? This action cannot be undone.`}
            />
        </Box>
    );
}

import { useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    Box,
    Typography,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Breadcrumbs,
    styled,
} from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import AddIcon from "@mui/icons-material/Add";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import jobManagementService from "../../api/services/jobManagement.service";

const SearchInput = styled("input")({
    padding: "8px 14px",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "6px",
    fontSize: "0.875rem",
    width: 220,
    "&:focus": {
        outline: "none",
        borderColor: "var(--color-primary)",
    },
});

export default function ManageJobs() {
    const navigate = useNavigate();
    const [searchKeyValue, setSearchKeyValue] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const {
        items: jobs,
        loadingInitial,
        loadingMore,
        hasMore,
        loadMore,
        reset,
    } = useInfinitePagination({
        pageSize: 10,
        resetDeps: [searchKeyValue],
        fetchPage: async ({ signal }) => {
            const res = await jobManagementService.getAllJobs(
                { search: searchKeyValue?.trim() },
                { signal },
            );
            return {
                items: res?.data || [],
                total: res?.count ?? null,
            };
        },
    });

    const handleDelete = useCallback(async () => {
        if (!deleteId) return;
        setDeleting(true);
        try {
            await jobManagementService.deleteJob(deleteId);
            reset();
        } catch {
            // handled by httpClient
        } finally {
            setDeleting(false);
            setDeleteId(null);
        }
    }, [deleteId, reset]);

    const columns = [
        {
            id: "srNo",
            label: "S No.",
            minWidth: 60,
            renderCell: (_, idx) => `${idx + 1}.`,
        },
        {
            id: "title",
            label: "Job Titles",
            minWidth: 180,
            renderCell: (row) => (
                <Typography variant="body2" fontWeight={600}>
                    {row.title}
                </Typography>
            ),
        },
        {
            id: "description",
            label: "Description",
            minWidth: 120,
            renderCell: (row) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                        sx={{
                            width: 30,
                            height: 10,
                            borderRadius: 5,
                            bgcolor: "var(--color-primary)",
                        }}
                    />
                    <Typography variant="body2" noWrap sx={{ maxWidth: 100 }}>
                        {row.description
                            ? row.description.replace(/<[^>]*>/g, "").substring(0, 30)
                            : "-"}
                    </Typography>
                </Box>
            ),
        },
        {
            id: "applications",
            label: "Applications",
            minWidth: 100,
            renderCell: (row) => row.applicationCount ?? "-",
        },
        {
            id: "openings",
            label: "Total Vacancies",
            minWidth: 120,
            renderCell: (row) => row.openings ?? "-",
        },
        {
            id: "status",
            label: "Status",
            minWidth: 100,
            renderCell: (row) => (
                <Chip
                    label={row.isActive ? "ACTIVE" : "CLOSED"}
                    size="small"
                    sx={{
                        bgcolor: row.isActive ? "#e8f5e9" : "#f5f5f5",
                        color: row.isActive ? "#2e7d32" : "#666",
                        fontWeight: 600,
                        fontSize: "0.7rem",
                    }}
                />
            ),
        },
        {
            id: "action",
            label: "Action",
            minWidth: 120,
            renderCell: (row) => (
                <Box sx={{ display: "flex", gap: 0.5 }}>
                    <IconButton
                        size="small"
                        onClick={() =>
                            navigate(`/job-management/manage-jobs/view/${row._id}`)
                        }
                    >
                        <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() =>
                            navigate(`/job-management/manage-jobs/edit/${row._id}`)
                        }
                    >
                        <EditOutlinedIcon sx={{ fontSize: 18, color: "var(--color-primary)" }} />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => setDeleteId(row._id)}
                    >
                        <DeleteOutlineIcon sx={{ fontSize: 18, color: "#ef4444" }} />
                    </IconButton>
                </Box>
            ),
        },
    ];

    return (
        <Box>
            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                }}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Job Management
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Overview of all active and closed job positions across the
                        organization.
                    </Typography>
                </Box>
                <PrimaryButton
                    startIcon={<AddIcon />}
                    onClick={() => navigate("/job-management/create-job")}
                >
                    Create New Job
                </PrimaryButton>
            </Box>

            {/* Breadcrumb */}
            <Breadcrumbs
                separator={<NavigateNextIcon fontSize="small" />}
                sx={{ mb: 3 }}
            >
                <Link
                    to="/job-management/dashboard"
                    style={{ textDecoration: "none", color: "inherit" }}
                >
                    Job Dashboard
                </Link>
                <Typography color="var(--color-primary)" fontWeight={500}>
                    Manage Jobs
                </Typography>
            </Breadcrumbs>

            {/* Table */}
            <Box>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                    }}
                >
                    <Typography variant="subtitle1" fontWeight={600}>
                        Job Details
                    </Typography>
                    <SearchInput
                        placeholder="Search"
                        value={searchKeyValue}
                        onChange={(e) => setSearchKeyValue(e.target.value)}
                    />
                </Box>
                <GlobalTable
                    columns={columns}
                    data={jobs}
                    loading={loadingInitial}
                    infiniteScroll={{
                        enabled: true,
                        hasMore,
                        loading: loadingMore,
                        onLoadMore: loadMore,
                    }}
                />
            </Box>

            {/* Delete Confirmation */}
            <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
                <DialogTitle>Delete Job</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete this job? This action cannot be
                        undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteId(null)}>Cancel</Button>
                    <Button
                        onClick={handleDelete}
                        color="error"
                        variant="contained"
                        disabled={deleting}
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

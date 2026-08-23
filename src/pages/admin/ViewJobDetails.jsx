import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
    Box,
    Typography,
    Grid,
    Paper,
    Chip,
    Breadcrumbs,
    LinearProgress,
    Divider,
} from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { PrimaryButton, ExportPdfButton } from "../../components/ui/base/buttons";
import jobManagementService from "../../api/services/jobManagement.service";
import { toastAPI } from "../../services/toastBridge";

export default function ViewJobDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJob();
    }, [id]);

    const fetchJob = async () => {
        try {
            setLoading(true);
            const res = await jobManagementService.getAllJobs();
            if (res?.success) {
                const found = res.data?.find((j) => j._id === id);
                if (found) {
                    setJob(found);
                } else {
                    toastAPI.error("Job not found");
                    navigate("/job-management/manage-jobs");
                }
            }
        } catch {
            // handled
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box>
                <LinearProgress />
            </Box>
        );
    }

    if (!job) return null;

    const details = [
        {
            icon: LocationOnOutlinedIcon,
            label: "Location",
            value: job.location || "-",
        },
        {
            icon: BusinessOutlinedIcon,
            label: "Company",
            value: job.companyName || "-",
        },
        {
            icon: AttachMoneyIcon,
            label: "Salary (Annual)",
            value: job.salary ? `${job.salary.toLocaleString()}` : "-",
        },
        {
            icon: AccessTimeIcon,
            label: "Experience Required",
            value: job.experienceYears ? `${job.experienceYears} years` : "-",
        },
        {
            icon: PeopleOutlineIcon,
            label: "Total Openings",
            value: job.openings ?? "-",
        },
        {
            icon: CalendarTodayOutlinedIcon,
            label: "Posted On",
            value: job.createdAt
                ? new Date(job.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                })
                : "-",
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
                        Job Details
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        View complete details of the job position.
                    </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 1.5 }}>
                    <ExportPdfButton
                        onClick={() => navigate("/job-management/manage-jobs")}
                    >
                        Back
                    </ExportPdfButton>
                    <PrimaryButton
                        startIcon={<EditOutlinedIcon />}
                        onClick={() =>
                            navigate(`/job-management/manage-jobs/edit/${job._id}`)
                        }
                    >
                        Edit Job
                    </PrimaryButton>
                </Box>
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
                <Link
                    to="/job-management/manage-jobs"
                    style={{ textDecoration: "none", color: "inherit" }}
                >
                    Manage Jobs
                </Link>
                <Typography color="var(--color-primary)" fontWeight={500}>
                    {job.title}
                </Typography>
            </Breadcrumbs>

            {/* Job Title Card */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    borderRadius: 2,
                    border: "1px solid var(--color-border)",
                    mb: 3,
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Box
                            sx={{
                                width: 56,
                                height: 56,
                                borderRadius: 2,
                                bgcolor: "#f3e8ff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <WorkOutlineIcon sx={{ fontSize: 32, color: "#7c3aed" }} />
                        </Box>
                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                {job.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {job.companyName} &bull; {job.location}
                            </Typography>
                        </Box>
                    </Box>
                    <Chip
                        label={job.isActive ? "ACTIVE" : "CLOSED"}
                        sx={{
                            bgcolor: job.isActive ? "#e8f5e9" : "#f5f5f5",
                            color: job.isActive ? "#2e7d32" : "#666",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            px: 1,
                        }}
                    />
                </Box>
            </Paper>

            <Grid container spacing={3}>
                {/* Position Details */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                            mb: 3,
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Position Details
                        </Typography>
                        <Grid container spacing={3}>
                            {details.map((detail) => (
                                <Grid size={{ xs: 12, sm: 6 }} key={detail.label}>
                                    <Box
                                        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                                    >
                                        <detail.icon
                                            sx={{ color: "var(--color-primary)", fontSize: 20 }}
                                        />
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">
                                                {detail.label}
                                            </Typography>
                                            <Typography variant="body2" fontWeight={500}>
                                                {detail.value}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </Paper>

                    {/* Description */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Job Description
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        {job.description ? (
                            <Box
                                dangerouslySetInnerHTML={{ __html: job.description }}
                                sx={{
                                    "& p": { mb: 1 },
                                    "& ul, & ol": { pl: 3 },
                                    fontSize: "0.9rem",
                                    lineHeight: 1.7,
                                    color: "text.secondary",
                                }}
                            />
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                No description provided.
                            </Typography>
                        )}
                    </Paper>
                </Grid>

                {/* Right: Quick Info */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                            mb: 3,
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Quick Info
                        </Typography>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            <Box>
                                <Typography variant="caption" color="text.secondary">
                                    Status
                                </Typography>
                                <Box>
                                    <Chip
                                        label={job.isActive ? "Active" : "Closed"}
                                        size="small"
                                        sx={{
                                            bgcolor: job.isActive ? "#e8f5e9" : "#f5f5f5",
                                            color: job.isActive ? "#2e7d32" : "#666",
                                            fontWeight: 600,
                                        }}
                                    />
                                </Box>
                            </Box>
                            <Divider />
                            <Box>
                                <Typography variant="caption" color="text.secondary">
                                    Created
                                </Typography>
                                <Typography variant="body2" fontWeight={500}>
                                    {job.createdAt
                                        ? new Date(job.createdAt).toLocaleDateString("en-IN", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })
                                        : "-"}
                                </Typography>
                            </Box>
                            <Divider />
                            <Box>
                                <Typography variant="caption" color="text.secondary">
                                    Last Updated
                                </Typography>
                                <Typography variant="body2" fontWeight={500}>
                                    {job.updatedAt
                                        ? new Date(job.updatedAt).toLocaleDateString("en-IN", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })
                                        : "-"}
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>

                    <PrimaryButton
                        fullWidth
                        onClick={() =>
                            navigate("/job-management/application-details")
                        }
                    >
                        View Applications
                    </PrimaryButton>
                </Grid>
            </Grid>
        </Box>
    );
}

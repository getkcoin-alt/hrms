import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import { Link } from "react-router-dom";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { PrimaryButton } from "../../components/ui/base/buttons";
import httpClient from "../../api/httpClient";

export default function ViewJob() {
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
            const res = await httpClient.get("/admin/sdk/jobs");
            if (res?.success) {
                const found = res.data?.find((j) => j._id === id);
                if (found) {
                    setJob(found);
                } else {
                    navigate("/job-openings");
                }
            }
        } catch {
            navigate("/job-openings");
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
        { icon: LocationOnOutlinedIcon, label: "Location", value: job.location || "Remote" },
        { icon: BusinessOutlinedIcon, label: "Company", value: job.companyName || "-" },
        { icon: AttachMoneyIcon, label: "Salary (Annual)", value: job.salary ? `${Number(job.salary).toLocaleString("en-IN")}` : "Competitive" },
        { icon: AccessTimeIcon, label: "Experience", value: job.experienceYears ? `${job.experienceYears}+ years` : "Fresher friendly" },
        { icon: PeopleOutlineIcon, label: "Openings", value: job.openings ? `${job.openings} positions` : "-" },
        { icon: CalendarTodayOutlinedIcon, label: "Posted On", value: job.createdAt || "-" },
    ];

    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                <Typography variant="h5" fontWeight={700}>
                    Job Details
                </Typography>
                <PrimaryButton
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate("/job-openings")}
                    sx={{
                        bgcolor: "transparent",
                        color: "var(--color-primary)",
                        border: "1px solid var(--color-primary)",
                        "&:hover": { bgcolor: "var(--color-primary)", color: "#fff" },
                    }}
                >
                    Back to Openings
                </PrimaryButton>
            </Box>

            {/* Breadcrumb */}
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 3 }}>
                <Link to="/job-openings" style={{ textDecoration: "none", color: "inherit" }}>
                    Job Openings
                </Link>
                <Typography color="var(--color-primary)" fontWeight={500}>
                    {job.title}
                </Typography>
            </Breadcrumbs>

            {/* Title Card */}
            <Paper
                elevation={0}
                sx={{ p: 3, borderRadius: 2, border: "1px solid var(--color-border)", mb: 3 }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                        sx={{
                            width: 56, height: 56, borderRadius: 2, bgcolor: "#f3e8ff",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            overflow: "hidden", flexShrink: 0,
                        }}
                    >
                        {job.companyLogo ? (
                            <img src={job.companyLogo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 8 }} />
                        ) : (
                            <WorkOutlineIcon sx={{ fontSize: 32, color: "#7c3aed" }} />
                        )}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" fontWeight={700}>{job.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {job.companyName} &bull; {job.location}
                        </Typography>
                    </Box>
                    <Chip
                        label="Active"
                        sx={{ bgcolor: "#e8f5e9", color: "#2e7d32", fontWeight: 700, fontSize: "0.8rem", px: 1 }}
                    />
                </Box>
            </Paper>

            <Grid container spacing={3}>
                {/* Position Details */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Paper
                        elevation={0}
                        sx={{ p: 3, borderRadius: 2, border: "1px solid var(--color-border)", mb: 3 }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Position Details
                        </Typography>
                        <Grid container spacing={3}>
                            {details.map((d) => (
                                <Grid size={{ xs: 12, sm: 6 }} key={d.label}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                        <d.icon sx={{ color: "var(--color-primary)", fontSize: 20 }} />
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">{d.label}</Typography>
                                            <Typography variant="body2" fontWeight={500}>{d.value}</Typography>
                                        </Box>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </Paper>

                    {/* Description */}
                    <Paper
                        elevation={0}
                        sx={{ p: 3, borderRadius: 2, border: "1px solid var(--color-border)" }}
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

                {/* Sidebar */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper
                        elevation={0}
                        sx={{ p: 3, borderRadius: 2, border: "1px solid var(--color-border)" }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Quick Info
                        </Typography>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Status</Typography>
                                <Box>
                                    <Chip label="Active" size="small" sx={{ bgcolor: "#e8f5e9", color: "#2e7d32", fontWeight: 600 }} />
                                </Box>
                            </Box>
                            <Divider />
                            <Box>
                                <Typography variant="caption" color="text.secondary">Posted</Typography>
                                <Typography variant="body2" fontWeight={500}>{job.createdAt || "-"}</Typography>
                            </Box>
                            <Divider />
                            <Box>
                                <Typography variant="caption" color="text.secondary">Company</Typography>
                                <Typography variant="body2" fontWeight={500}>{job.companyName || "-"}</Typography>
                            </Box>
                            <Divider />
                            <Box>
                                <Typography variant="caption" color="text.secondary">Salary</Typography>
                                <Typography variant="body2" fontWeight={500}>
                                    {job.salary ? `${Number(job.salary).toLocaleString("en-IN")} / yr` : "Competitive"}
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}

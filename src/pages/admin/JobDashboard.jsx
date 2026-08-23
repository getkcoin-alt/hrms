import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Typography,
    Grid,
    Paper,
    Chip,
    IconButton,
    LinearProgress,
} from "@mui/material";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import DescriptionIcon from "@mui/icons-material/Description";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AddIcon from "@mui/icons-material/Add";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { PrimaryButton } from "../../components/ui/base/buttons";
import jobManagementService from "../../api/services/jobManagement.service";
import { toastAPI } from "../../services/toastBridge";

const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const statusColors = {
    APPLIED: { bg: "var(--color-blue-50-alt5)", color: "#1976d2" },
    SHORTLISTED: { bg: "#e8f5e9", color: "#2e7d32" },
    INTERVIEW_SCHEDULED: { bg: "#fff3e0", color: "#e65100" },
    REJECTED: { bg: "#fce4ec", color: "#c62828" },
};

export default function JobDashboard() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [dashboard, setDashboard] = useState(null);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const res = await jobManagementService.getDashboard();
            if (res?.success) {
                setDashboard(res.data);
            }
        } catch {
            // httpClient handles toast
        } finally {
            setLoading(false);
        }
    };

    const cards = dashboard?.cards || {};
    const overview = dashboard?.applicationOverview || {};
    const weekData = dashboard?.applicationsThisWeek || [];
    const recentApps = dashboard?.recentApplications || [];
    const recentJobs = dashboard?.recentJobs || [];

    const totalOverview =
        (overview.applied || 0) +
        (overview.interviewScheduled || 0) +
        (overview.shortlisted || 0);

    // Build bar chart data from weekly aggregation
    const chartData = dayLabels.map((label, idx) => {
        const dayNum = idx + 1; // MongoDB $dayOfWeek: 1=Sun, 2=Mon...
        const found = weekData.find((d) => d._id === dayNum);
        return { label, count: found?.count || 0 };
    });
    const maxCount = Math.max(...chartData.map((d) => d.count), 1);

    const statCards = [
        {
            label: "Total Jobs",
            value: cards.totalJobs ?? 0,
            icon: WorkOutlineIcon,
            color: "#6366f1",
        },
        {
            label: "Active Jobs",
            value: cards.activeJobs ?? 0,
            icon: BusinessCenterIcon,
            color: "#0ea5e9",
        },
        {
            label: "Total Applications",
            value: cards.totalApplications ?? 0,
            icon: DescriptionIcon,
            color: "#8b5cf6",
        },
        {
            label: "Shortlisted",
            value: cards.shortlistedApplications ?? 0,
            icon: CheckCircleOutlineIcon,
            color: "#10b981",
        },
    ];

    if (loading) {
        return (
            <Box>
                <LinearProgress />
                <Typography sx={{ mt: 2, textAlign: "center", color: "text.secondary" }}>
                    Loading dashboard...
                </Typography>
            </Box>
        );
    }

    return (
        <Box>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" fontWeight={700}>
                    Dashboard
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Welcome back, Admin! Here's what's happening today.
                </Typography>
            </Box>

            {/* Stat Cards */}
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                {statCards.map((card) => (
                    <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={card.label}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: 2,
                                border: "1px solid var(--color-border)",
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                            }}
                        >
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2,
                                    bgcolor: `${card.color}15`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <card.icon sx={{ color: card.color, fontSize: 24 }} />
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 0.5,
                                        mb: 0.3,
                                    }}
                                >
                                    {/* <TrendingUpIcon sx={{ fontSize: 14, color: "#10b981" }} />
                                    <Typography variant="caption" color="#10b981">
                                        12 from last week
                                    </Typography> */}
                                </Box>
                                <Typography variant="caption" color="text.secondary">
                                    {card.label}
                                </Typography>
                                <Typography variant="h5" fontWeight={700}>
                                    {card.value}
                                </Typography>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Middle Row: Overview, Chart, Quick Actions */}
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                {/* Application Overview - Donut Chart */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                            height: "100%",
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Application Overview
                        </Typography>
                        {/* Simple donut visualization */}
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                mb: 2,
                                position: "relative",
                            }}
                        >
                            <svg width="180" height="180" viewBox="0 0 180 180">
                                {(() => {
                                    const total = totalOverview || 1;
                                    const segments = [
                                        { value: overview.applied || 0, color: "#3b82f6" },
                                        {
                                            value: overview.interviewScheduled || 0,
                                            color: "#10b981",
                                        },
                                        { value: overview.shortlisted || 0, color: "#22c55e" },
                                    ];
                                    let cumulative = 0;
                                    const radius = 70;
                                    const cx = 90;
                                    const cy = 90;
                                    const circumference = 2 * Math.PI * radius;
                                    return segments.map((seg, i) => {
                                        const pct = seg.value / total;
                                        const dashLen = pct * circumference;
                                        const dashOffset = -cumulative * circumference;
                                        cumulative += pct;
                                        return (
                                            <circle
                                                key={i}
                                                cx={cx}
                                                cy={cy}
                                                r={radius}
                                                fill="none"
                                                stroke={seg.color}
                                                strokeWidth="24"
                                                strokeDasharray={`${dashLen} ${circumference - dashLen}`}
                                                strokeDashoffset={dashOffset}
                                                transform={`rotate(-90 ${cx} ${cy})`}
                                            />
                                        );
                                    });
                                })()}
                                <text
                                    x="90"
                                    y="82"
                                    textAnchor="middle"
                                    fill="#888"
                                    fontSize="12"
                                >
                                    Total Applications
                                </text>
                                <text
                                    x="90"
                                    y="105"
                                    textAnchor="middle"
                                    fill="#1a1a1a"
                                    fontSize="24"
                                    fontWeight="bold"
                                >
                                    {totalOverview}
                                </text>
                            </svg>
                        </Box>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Box
                                    sx={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: "50%",
                                        bgcolor: "#3b82f6",
                                    }}
                                />
                                <Typography variant="body2" sx={{ flex: 1 }}>
                                    Applied
                                </Typography>
                                <Typography variant="body2" fontWeight={600}>
                                    {overview.applied || 0} (
                                    {totalOverview
                                        ? Math.round(((overview.applied || 0) / totalOverview) * 100)
                                        : 0}
                                    %)
                                </Typography>
                            </Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Box
                                    sx={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: "50%",
                                        bgcolor: "#10b981",
                                    }}
                                />
                                <Typography variant="body2" sx={{ flex: 1 }}>
                                    Interview Scheduled
                                </Typography>
                                <Typography variant="body2" fontWeight={600}>
                                    {overview.interviewScheduled || 0} (
                                    {totalOverview
                                        ? Math.round(
                                            ((overview.interviewScheduled || 0) / totalOverview) *
                                            100,
                                        )
                                        : 0}
                                    %)
                                </Typography>
                            </Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Box
                                    sx={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: "50%",
                                        bgcolor: "#22c55e",
                                    }}
                                />
                                <Typography variant="body2" sx={{ flex: 1 }}>
                                    Shortlisted
                                </Typography>
                                <Typography variant="body2" fontWeight={600}>
                                    {overview.shortlisted || 0} (
                                    {totalOverview
                                        ? Math.round(
                                            ((overview.shortlisted || 0) / totalOverview) * 100,
                                        )
                                        : 0}
                                    %)
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>

                {/* Applications This Week - Bar Chart */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                            height: "100%",
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Applications This Week
                        </Typography>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "flex-end",
                                gap: 1,
                                height: 200,
                                pt: 2,
                            }}
                        >
                            {chartData.map((d) => (
                                <Box
                                    key={d.label}
                                    sx={{
                                        flex: 1,
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        height: "100%",
                                        justifyContent: "flex-end",
                                    }}
                                >
                                    <Typography variant="caption" sx={{ mb: 0.5 }}>
                                        {d.count || ""}
                                    </Typography>
                                    <Box
                                        sx={{
                                            width: "60%",
                                            height: `${(d.count / maxCount) * 70}%`,
                                            minHeight: d.count > 0 ? 8 : 2,
                                            bgcolor:
                                                d.count === maxCount
                                                    ? "var(--color-primary)"
                                                    : "var(--color-primary)",
                                            opacity: d.count === maxCount ? 1 : 0.5,
                                            borderRadius: "4px 4px 0 0",
                                            transition: "height 0.3s ease",
                                        }}
                                    />
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ mt: 0.5 }}
                                    >
                                        {d.label}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Paper>
                </Grid>

                {/* Quick Actions */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                            height: "100%",
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Quick Actions
                        </Typography>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            <PrimaryButton
                                fullWidth
                                startIcon={<AddIcon />}
                                onClick={() => navigate("/job-management/create-job")}
                                sx={{ py: 1.5, fontSize: "0.95rem" }}
                            >
                                Create New Job
                            </PrimaryButton>
                            <Box
                                onClick={() => navigate("/job-management/manage-jobs")}
                                sx={{
                                    p: 1.5,
                                    border: "1px solid var(--color-border)",
                                    borderRadius: 2,
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1.5,
                                    "&:hover": { bgcolor: "var(--color-neutral-50-alt5)" },
                                }}
                            >
                                <BusinessCenterIcon
                                    sx={{ color: "var(--color-primary)", fontSize: 20 }}
                                />
                                <Typography variant="body2" fontWeight={500}>
                                    Manage Jobs
                                </Typography>
                            </Box>
                            <Box
                                onClick={() => navigate("/job-management/application-details")}
                                sx={{
                                    p: 1.5,
                                    border: "1px solid var(--color-border)",
                                    borderRadius: 2,
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1.5,
                                    "&:hover": { bgcolor: "var(--color-neutral-50-alt5)" },
                                }}
                            >
                                <DescriptionIcon
                                    sx={{ color: "var(--color-primary)", fontSize: 20 }}
                                />
                                <Typography variant="body2" fontWeight={500}>
                                    View Applications
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* Bottom Row: Recent Applications & Recent Job Posts */}
            <Grid container spacing={2.5}>
                {/* Recent Applications */}
                <Grid size={{ xs: 12, lg: 7 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                mb: 2,
                            }}
                        >
                            <Typography variant="subtitle1" fontWeight={600}>
                                Recent Applications
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: "var(--color-primary)",
                                    cursor: "pointer",
                                    fontWeight: 500,
                                }}
                                onClick={() =>
                                    navigate("/job-management/application-details")
                                }
                            >
                                View All Applications &rarr;
                            </Typography>
                        </Box>
                        <Box sx={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr
                                        style={{
                                            borderBottom: "1px solid var(--color-border)",
                                        }}
                                    >
                                        {[
                                            "#",
                                            "Applicant Name",
                                            "Job Title",
                                            "Applied On",
                                            "Status",
                                            "Action",
                                        ].map((h) => (
                                            <th
                                                key={h}
                                                style={{
                                                    textAlign: "left",
                                                    padding: "10px 12px",
                                                    fontSize: "0.8rem",
                                                    color: "#666",
                                                    fontWeight: 600,
                                                    textTransform: "uppercase",
                                                }}
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentApps.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                style={{ textAlign: "center", padding: 24, color: "#999" }}
                                            >
                                                No recent applications
                                            </td>
                                        </tr>
                                    ) : (
                                        recentApps.map((app, idx) => (
                                            <tr
                                                key={app._id}
                                                style={{
                                                    borderBottom: "1px solid var(--color-border)",
                                                }}
                                            >
                                                <td style={{ padding: "12px" }}>{idx + 1}</td>
                                                <td style={{ padding: "12px", fontWeight: 500 }}>
                                                    {app.name}
                                                </td>
                                                <td style={{ padding: "12px" }}>
                                                    {app.jobId?.title || "-"}
                                                </td>
                                                <td style={{ padding: "12px" }}>
                                                    {app.createdAt
                                                        ? new Date(app.createdAt).toLocaleDateString(
                                                            "en-IN",
                                                            {
                                                                day: "2-digit",
                                                                month: "short",
                                                                year: "numeric",
                                                            },
                                                        )
                                                        : "-"}
                                                </td>
                                                <td style={{ padding: "12px" }}>
                                                    <Chip
                                                        label={app.status?.toUpperCase().replace("_", " ")}
                                                        size="small"
                                                        sx={{
                                                            bgcolor:
                                                                statusColors[app.status?.toUpperCase()]?.bg ||
                                                                "#f5f5f5",
                                                            color:
                                                                statusColors[app.status?.toUpperCase()]?.color ||
                                                                "#333",
                                                            fontWeight: 600,
                                                            fontSize: "0.7rem",
                                                        }}
                                                    />
                                                </td>
                                                <td style={{ padding: "12px" }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() =>
                                                            navigate(
                                                                `/job-management/application-details/view/${app._id}`,
                                                            )
                                                        }
                                                    >
                                                        <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
                                                    </IconButton>
                                                    <IconButton size="small">
                                                        <FileDownloadOutlinedIcon sx={{ fontSize: 18 }} />
                                                    </IconButton>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </Box>
                    </Paper>
                </Grid>

                {/* Recent Job Posts */}
                <Grid size={{ xs: 12, lg: 5 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                mb: 2,
                            }}
                        >
                            <Typography variant="subtitle1" fontWeight={600}>
                                Recent Job Posts
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: "var(--color-primary)",
                                    cursor: "pointer",
                                    fontWeight: 500,
                                }}
                                onClick={() => navigate("/job-management/manage-jobs")}
                            >
                                View All Jobs &rarr;
                            </Typography>
                        </Box>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                            {recentJobs.length === 0 ? (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ textAlign: "center", py: 3 }}
                                >
                                    No recent jobs
                                </Typography>
                            ) : (
                                recentJobs.map((job) => (
                                    <Box
                                        key={job._id}
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 2,
                                            p: 1.5,
                                            borderRadius: 1.5,
                                            "&:hover": { bgcolor: "var(--color-neutral-50-alt5)" },
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: 1,
                                                bgcolor: "var(--color-primary)",
                                                opacity: 0.8,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                            }}
                                        >
                                            <BusinessCenterIcon
                                                sx={{ color: "white", fontSize: 20 }}
                                            />
                                        </Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body2" fontWeight={600}>
                                                {job.title}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {job.createdAt
                                                    ? new Date(job.createdAt).toLocaleDateString("en-IN", {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric",
                                                    })
                                                    : ""}
                                            </Typography>
                                        </Box>
                                        <Chip
                                            label={job.isActive ? "Active" : "Closed"}
                                            size="small"
                                            sx={{
                                                bgcolor: job.isActive ? "#e8f5e9" : "#f5f5f5",
                                                color: job.isActive ? "#2e7d32" : "#666",
                                                fontWeight: 600,
                                                fontSize: "0.7rem",
                                            }}
                                        />
                                    </Box>
                                ))
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}

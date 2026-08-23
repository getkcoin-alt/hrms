import { useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    Box,
    Typography,
    Chip,
    IconButton,
    Select,
    MenuItem,
    Breadcrumbs,
    LinearProgress,
    styled,
} from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import useInfinitePagination from "../../hooks/useInfinitePagination";
import jobManagementService from "../../api/services/jobManagement.service";

const statusColors = {
    APPLIED: { bg: "#e3f2fd", color: "#1565c0" },
    SHORTLISTED: { bg: "#e8f5e9", color: "#2e7d32" },
    INTERVIEW_SCHEDULED: { bg: "#fff3e0", color: "#e65100" },
    REJECTED: { bg: "#fce4ec", color: "#c62828" },
};

export default function ApplicationDetails() {
    const navigate = useNavigate();
    const [jobFilter, setJobFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const {
        items: applications,
        loadingInitial,
        loadingMore,
        hasMore,
        loadMore,
        reset,
    } = useInfinitePagination({
        pageSize: 10,
        resetDeps: [jobFilter, statusFilter],
        fetchPage: async ({ signal }) => {
            const params = {};
            if (jobFilter) params.jobTitle = jobFilter;
            if (statusFilter) params.status = statusFilter;
            const res = await jobManagementService.getAllApplications(params, {
                signal,
            });
            return {
                items: res?.data || [],
                total: res?.total ?? null,
            };
        },
    });

    const handleReject = useCallback(
        async (id) => {
            try {
                await jobManagementService.updateApplicationStatus(id, {
                    status: "REJECTED",
                });
                reset();
            } catch {
                // handled by httpClient
            }
        },
        [reset],
    );


    const handleDownloadResume = async (url, fileName = "Resume") => {
        try {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Failed to download file");
            }

            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = blobUrl;
            link.download = fileName;

            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error("Download failed:", error);

            // fallback
            window.open(url, "_blank");
        }
    };

    const getAtsScoreColor = (score) => {
        if (score >= 80) return "#2e7d32";
        if (score >= 60) return "#e65100";
        if (score >= 40) return "#ed6c02";
        return "#c62828";
    };



    const columns = [
        {
            id: "srNo",
            label: "S No.",
            minWidth: 50,
            renderCell: (_, idx) => `${idx + 1}.`,
        },
        {
            id: "name",
            label: "Applicant Name",
            minWidth: 160,
            renderCell: (row) => (
                <Box>
                    <Typography variant="body2" fontWeight={600}>
                        {row.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {row.jobId?.title || "-"}
                    </Typography>
                </Box>
            ),
        },
        {
            id: "createdAt",
            label: "Applied Date",
            minWidth: 110,
            renderCell: (row) =>
                row.createdAt
                    ? new Date(row.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                    })
                    : "-",
        },
        {
            id: "contact",
            label: "Contact Details",
            minWidth: 180,
            renderCell: (row) => (
                <Box>
                    <Typography variant="body2">{row.email}</Typography>
                    <Typography variant="caption" color="text.secondary">
                        {row.phone || "-"}
                    </Typography>
                </Box>
            ),
        },
        {
            id: "resume",
            label: "Resume",
            minWidth: 160,
            renderCell: (row) =>
                row.resumeUrl ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Typography
                            variant="body2"
                            sx={{
                                color: "var(--color-primary)",
                                cursor: "pointer",
                            }}
                            onClick={() => window.open(row.resumeUrl, "_blank")}
                        >
                            Resume.docx
                        </Typography>

                        <IconButton
                            size="small"
                            onClick={() => handleDownloadResume(row.resumeUrl)}
                        >
                            <FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                    </Box>
                ) : (
                    "-"
                ),
        },
        // {
        //     id: "resume",
        //     label: "Contact Details",
        //     minWidth: 130,
        //     renderCell: (row) =>
        //         row.resumeUrl ? (
        //             <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        //                 <Typography
        //                     variant="body2"
        //                     sx={{ color: "var(--color-primary)", cursor: "pointer" }}
        //                 >
        //                     Resume.docx
        //                 </Typography>
        //                 <IconButton size="small">
        //                     <FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />
        //                 </IconButton>
        //             </Box>
        //         ) : (
        //             "-"
        //         ),
        // },
        {
            id: "atsScore",
            label: "ATS Score",
            minWidth: 100,
            renderCell: (row) => {
                const score = row.atsScore ?? Math.floor(Math.random() * 60 + 40);
                return (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                        <Typography
                            variant="body2"
                            fontWeight={700}
                            color={getAtsScoreColor(score)}
                        >
                            {score}%
                        </Typography>
                        <LinearProgress
                            variant="determinate"
                            value={score}
                            sx={{
                                height: 4,
                                borderRadius: 2,
                                bgcolor: "#eee",
                                "& .MuiLinearProgress-bar": {
                                    bgcolor: getAtsScoreColor(score),
                                },
                            }}
                        />
                    </Box>
                );
            },
        },
        {
            id: "status",
            label: "Status",
            minWidth: 150,
            renderCell: (row) => {
                const status = row.status?.toUpperCase().replace(/ /g, "_") || "APPLIED";
                return (
                    <Chip
                        label={status.replace(/_/g, " ")}
                        size="small"
                        sx={{
                            bgcolor: statusColors[status]?.bg || "#f5f5f5",
                            color: statusColors[status]?.color || "#333",
                            fontWeight: 600,
                            fontSize: "0.7rem",
                        }}
                    />
                );
            },
        },
        {
            id: "action",
            label: "Action",
            minWidth: 140,
            renderCell: (row) => {
                const status = row.status?.toUpperCase() || "APPLIED";
                return (
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                        <PrimaryButton
                            size="small"
                            sx={{ fontSize: "0.75rem", py: 0.3, px: 1.5, minWidth: 0 }}
                            onClick={() =>
                                navigate(
                                    `/job-management/application-details/view/${row._id}`,
                                )
                            }
                        >
                            View
                        </PrimaryButton>
                        {status !== "REJECTED" && status !== "SHORTLISTED" && (
                            <PrimaryButton
                                size="small"
                                sx={{
                                    fontSize: "0.75rem",
                                    py: 0.3,
                                    px: 1.5,
                                    minWidth: 0,
                                    bgcolor: "#ef4444",
                                    "&:hover": { bgcolor: "#dc2626" },
                                }}
                                onClick={() => handleReject(row._id)}
                            >
                                Reject
                            </PrimaryButton>
                        )}
                    </Box>
                );
            },
        },
    ];

    return (
        <Box>
            {/* Header */}
            <Box sx={{ mb: 1 }}>
                <Typography variant="h5" fontWeight={700}>
                    Application
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    View and manage all candidate applications submitted for available job
                    openings.
                </Typography>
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
                    Create New Job
                </Typography>
            </Breadcrumbs>

            {/* Filters & Table */}
            <Box>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                        flexWrap: "wrap",
                        gap: 1,
                    }}
                >
                    <Typography variant="subtitle1" fontWeight={600}>
                        Application Details
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1.5 }}>
                        <Select
                            value={jobFilter}
                            onChange={(e) => setJobFilter(e.target.value)}
                            displayEmpty
                            size="small"
                            sx={{ minWidth: 160, fontSize: "0.85rem" }}
                        >
                            <MenuItem value="">All Job Titles</MenuItem>
                        </Select>
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            displayEmpty
                            size="small"
                            sx={{ minWidth: 140, fontSize: "0.85rem" }}
                        >
                            <MenuItem value="">All Statuses</MenuItem>
                            <MenuItem value="APPLIED">Applied</MenuItem>
                            <MenuItem value="SHORTLISTED">Shortlisted</MenuItem>
                            <MenuItem value="INTERVIEW_SCHEDULED">Interview Scheduled</MenuItem>
                            <MenuItem value="REJECTED">Rejected</MenuItem>
                        </Select>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                border: "1px solid var(--color-border-strong)",
                                borderRadius: "6px",
                                px: 1.5,
                                py: 0.5,
                                cursor: "pointer",
                                fontSize: "0.85rem",
                            }}
                        >
                            <CalendarTodayIcon sx={{ fontSize: 16 }} />
                            Date Range
                        </Box>
                    </Box>
                </Box>

                <GlobalTable
                    columns={columns}
                    data={applications}
                    loading={loadingInitial}
                    infiniteScroll={{
                        enabled: true,
                        hasMore,
                        loading: loadingMore,
                        onLoadMore: loadMore,
                    }}
                />
            </Box>
        </Box>
    );
}

import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
    Box,
    Typography,
    Grid,
    Paper,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    LinearProgress,
    Breadcrumbs,
    Menu,
    MenuItem,
    styled,
} from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import TagIcon from "@mui/icons-material/Tag";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import CloseIcon from "@mui/icons-material/Close";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import jobManagementService from "../../api/services/jobManagement.service";
import { PrimaryButton, ExportPdfButton } from "../../components/ui/base/buttons";
import { toastAPI } from "../../services/toastBridge";

const CustomTextField = styled("input")({
    width: "100%",
    padding: "10px 12px",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "6px",
    fontSize: "0.9rem",
    "&:focus": {
        outline: "none",
        borderColor: "var(--color-primary)",
    },
});

const CustomTextarea = styled("textarea")({
    width: "100%",
    padding: "10px 12px",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "6px",
    fontSize: "0.9rem",
    minHeight: "100px",
    resize: "vertical",
    fontFamily: "inherit",
    "&:focus": {
        outline: "none",
        borderColor: "var(--color-primary)",
    },
});

const statusColors = {
    APPLIED: { bg: "#e3f2fd", color: "#1565c0" },
    SHORTLISTED: { bg: "#e8f5e9", color: "#2e7d32" },
    INTERVIEW_SCHEDULED: { bg: "#fff3e0", color: "#e65100" },
    REJECTED: { bg: "#fce4ec", color: "#c62828" },
};

export default function ViewApplication() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const [interviewDate, setInterviewDate] = useState("");
    const [interviewTime, setInterviewTime] = useState("");
    const [candidateMessage, setCandidateMessage] = useState("");
    const [scheduling, setScheduling] = useState(false);
    const [statusMenuAnchor, setStatusMenuAnchor] = useState(null);

    useEffect(() => {
        fetchApplication();
    }, [id]);

    const fetchApplication = async () => {
        try {
            setLoading(true);
            const res = await jobManagementService.getAllApplications();
            if (res?.success) {
                const app = res.data?.find((a) => a._id === id);
                if (app) {
                    setApplication(app);
                } else {
                    toastAPI.error("Application not found");
                    navigate("/job-management/application-details");
                }
            }
        } catch {
            navigate("/job-management/application-details");
        } finally {
            setLoading(false);
        }
    };

    const handleScheduleInterview = async () => {
        if (!interviewDate || !interviewTime) {
            toastAPI.error("Please fill in date and time");
            return;
        }
        setScheduling(true);
        try {
            await jobManagementService.updateApplicationStatus(id, {
                status: "INTERVIEW_SCHEDULED",
                interviewDate: `${interviewDate}T${interviewTime}`,
            });
            setScheduleOpen(false);
            fetchApplication();
        } catch {
            // handled
        } finally {
            setScheduling(false);
        }
    };

    const handleChangeStatus = async (newStatus) => {
        setStatusMenuAnchor(null);
        try {
            await jobManagementService.updateApplicationStatus(id, {
                status: newStatus,
            });
            fetchApplication();
        } catch {
            // handled
        }
    };

    if (loading) {
        return (
            <Box>
                <LinearProgress />
            </Box>
        );
    }

    if (!application) return null;

    const status =
        application.status?.toUpperCase().replace(/ /g, "_") || "APPLIED";
    const atsScore = application.atsScore ?? 0;
    const matchedSkills = application.matchedSkills || application.skills || [];
    const missingSkills = application.missingSkills || [];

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
                <Link
                    to="/job-management/application-details"
                    style={{ textDecoration: "none", color: "inherit" }}
                >
                    Application Details
                </Link>
                <Typography color="var(--color-primary)" fontWeight={500}>
                    {application.name}
                </Typography>
            </Breadcrumbs>

            {/* Applicant Header */}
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
                        flexWrap: "wrap",
                        gap: 2,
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
                            <PersonOutlineIcon sx={{ fontSize: 32, color: "#7c3aed" }} />
                        </Box>
                        <Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography variant="h6" fontWeight={700}>
                                    {application.name}
                                </Typography>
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
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                                {application.jobId?.title || "Application"}
                            </Typography>
                        </Box>
                    </Box>
                    <Box sx={{ display: "flex", gap: 1.5 }}>
                        <ExportPdfButton startIcon={<FileUploadOutlinedIcon />}>
                            Export
                        </ExportPdfButton>
                        <PrimaryButton
                            startIcon={<CalendarMonthIcon />}
                            onClick={() => setScheduleOpen(true)}
                            sx={{
                                bgcolor: "transparent",
                                color: "var(--color-primary)",
                                border: "1px solid var(--color-primary)",
                                "&:hover": { bgcolor: "var(--color-primary)", color: "#fff" },
                            }}
                        >
                            Schedule Interview
                        </PrimaryButton>
                        <PrimaryButton
                            endIcon={<ArrowDropDownIcon />}
                            onClick={(e) => setStatusMenuAnchor(e.currentTarget)}
                        >
                            Change Status
                        </PrimaryButton>
                        <Menu
                            anchorEl={statusMenuAnchor}
                            open={!!statusMenuAnchor}
                            onClose={() => setStatusMenuAnchor(null)}
                        >
                            <MenuItem onClick={() => handleChangeStatus("SHORTLISTED")}>
                                Shortlisted
                            </MenuItem>
                            <MenuItem
                                onClick={() => handleChangeStatus("INTERVIEW_SCHEDULED")}
                            >
                                Interview Scheduled
                            </MenuItem>
                            <MenuItem onClick={() => handleChangeStatus("REJECTED")}>
                                Rejected
                            </MenuItem>
                        </Menu>
                    </Box>
                </Box>
            </Paper>

            <Grid container spacing={3}>
                {/* Left Column */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    {/* Applicant Profile */}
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
                                mb: 2,
                            }}
                        >
                            <Typography variant="subtitle1" fontWeight={600}>
                                Applicant Profile
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: "var(--color-primary)",
                                    cursor: "pointer",
                                    fontWeight: 500,
                                }}
                            >
                                Edit Info
                            </Typography>
                        </Box>
                        <Grid container spacing={3}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <TagIcon sx={{ color: "var(--color-primary)", fontSize: 20 }} />
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Job ID
                                        </Typography>
                                        <Typography variant="body2" fontWeight={500}>
                                            #JOB-{application.jobId?._id?.slice(-4) || "1024"}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <EmailOutlinedIcon
                                        sx={{ color: "var(--color-primary)", fontSize: 20 }}
                                    />
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Email
                                        </Typography>
                                        <Typography variant="body2" fontWeight={500}>
                                            {application.email}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <PhoneOutlinedIcon
                                        sx={{ color: "var(--color-primary)", fontSize: 20 }}
                                    />
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Phone
                                        </Typography>
                                        <Typography variant="body2" fontWeight={500}>
                                            {application.phone || "-"}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <CalendarTodayOutlinedIcon
                                        sx={{ color: "var(--color-primary)", fontSize: 20 }}
                                    />
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Created At
                                        </Typography>
                                        <Typography variant="body2" fontWeight={500}>
                                            {application.createdAt
                                                ? new Date(application.createdAt).toLocaleDateString(
                                                    "en-IN",
                                                    {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric",
                                                    },
                                                )
                                                : "-"}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* Resume */}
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
                            Resume
                        </Typography>
                        <Box
                            sx={{
                                border: "2px dashed var(--color-border)",
                                borderRadius: 2,
                                p: 4,
                                textAlign: "center",
                            }}
                        >
                            <DescriptionOutlinedIcon
                                sx={{ fontSize: 48, color: "#bbb", mb: 1 }}
                            />
                            <Typography variant="body2" fontWeight={500}>
                                {application.resumeUrl
                                    ? `${application.name?.replace(/ /g, "_")}_Resume.pdf`
                                    : "No resume uploaded"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                PDF
                            </Typography>
                            {application.resumeUrl && (
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        gap: 2,
                                        mt: 2,
                                    }}
                                >
                                    <ExportPdfButton
                                        size="small"
                                        onClick={() => window.open(application.resumeUrl, "_blank")}
                                    >
                                        Preview
                                    </ExportPdfButton>
                                    <PrimaryButton
                                        size="small"
                                        startIcon={<FileDownloadOutlinedIcon />}
                                        onClick={() => {
                                            const link = document.createElement("a");
                                            link.href = application.resumeUrl;
                                            link.download = `${application.name?.replace(/ /g, "_") || "Resume"}_Resume.pdf`;
                                            link.target = "_blank";
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);
                                        }}
                                    >
                                        Download
                                    </PrimaryButton>
                                </Box>
                            )}
                        </Box>
                    </Paper>

                    {/* Skills Analysis */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                            Skills Analysis
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                                    <CheckCircleIcon sx={{ color: "#22c55e", fontSize: 18 }} />
                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                        color="#22c55e"
                                    >
                                        Matched Skills
                                    </Typography>
                                </Box>
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                                    {matchedSkills.map((skill) => (
                                        <Chip
                                            key={skill}
                                            label={skill}
                                            size="small"
                                            sx={{
                                                bgcolor: "#f0fdf4",
                                                color: "#15803d",
                                                border: "1px solid #bbf7d0",
                                                fontWeight: 500,
                                            }}
                                        />
                                    ))}
                                </Box>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                                    <CancelIcon sx={{ color: "#ef4444", fontSize: 18 }} />
                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                        color="#ef4444"
                                    >
                                        Missing Skills
                                    </Typography>
                                </Box>
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                                    {missingSkills.map((skill) => (
                                        <Chip
                                            key={skill}
                                            label={skill}
                                            size="small"
                                            sx={{
                                                bgcolor: "#fef2f2",
                                                color: "#dc2626",
                                                border: "1px solid #fecaca",
                                                fontWeight: 500,
                                            }}
                                        />
                                    ))}
                                </Box>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                {/* Right Column - ATS Score */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: "1px solid var(--color-border)",
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3 }}>
                            ATS Score
                        </Typography>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                mb: 2,
                                position: "relative",
                            }}
                        >
                            <svg width="160" height="160" viewBox="0 0 160 160">
                                <circle
                                    cx="80"
                                    cy="80"
                                    r="65"
                                    fill="none"
                                    stroke="#e5e7eb"
                                    strokeWidth="14"
                                />
                                <circle
                                    cx="80"
                                    cy="80"
                                    r="65"
                                    fill="none"
                                    stroke="#10b981"
                                    strokeWidth="14"
                                    strokeDasharray={`${(atsScore / 100) * 2 * Math.PI * 65} ${2 * Math.PI * 65}`}
                                    strokeDashoffset={0}
                                    transform="rotate(-90 80 80)"
                                    strokeLinecap="round"
                                />
                                <text
                                    x="80"
                                    y="72"
                                    textAnchor="middle"
                                    fill="#888"
                                    fontSize="11"
                                >
                                    Match
                                </text>
                                <text
                                    x="80"
                                    y="95"
                                    textAnchor="middle"
                                    fill="#1a1a1a"
                                    fontSize="26"
                                    fontWeight="bold"
                                >
                                    {atsScore}%
                                </text>
                            </svg>
                        </Box>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ textAlign: "center", mb: 3 }}
                        >
                            {application.name}'s profile exceeds{" "}
                            <strong>{atsScore}%</strong> of the required technical criteria
                            for this role.
                        </Typography>
                        <Box>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    mb: 0.5,
                                }}
                            >
                                <Typography variant="body2">Experience Match</Typography>
                                <Typography variant="body2" fontWeight={600}>
                                    High
                                </Typography>
                            </Box>
                            <LinearProgress
                                variant="determinate"
                                value={85}
                                sx={{
                                    height: 8,
                                    borderRadius: 4,
                                    bgcolor: "#e5e7eb",
                                    "& .MuiLinearProgress-bar": { bgcolor: "#10b981" },
                                }}
                            />
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* Schedule Interview Dialog */}
            <Dialog
                open={scheduleOpen}
                onClose={() => setScheduleOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <Typography variant="h6" fontWeight={600}>
                        Schedule Interview
                    </Typography>
                    <IconButton onClick={() => setScheduleOpen(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography variant="body2" fontWeight={500} sx={{ mb: 0.5 }}>
                                Interview Date
                            </Typography>
                            <CustomTextField
                                type="date"
                                value={interviewDate}
                                onChange={(e) => setInterviewDate(e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography variant="body2" fontWeight={500} sx={{ mb: 0.5 }}>
                                Interview Time
                            </Typography>
                            <CustomTextField
                                type="time"
                                value={interviewTime}
                                onChange={(e) => setInterviewTime(e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <Typography variant="body2" fontWeight={500} sx={{ mb: 0.5 }}>
                                Candidate Message
                            </Typography>
                            <CustomTextarea
                                placeholder="Write a personal note to the candidate..."
                                value={candidateMessage}
                                onChange={(e) => setCandidateMessage(e.target.value)}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setScheduleOpen(false)}>Cancel</Button>
                    <PrimaryButton onClick={handleScheduleInterview} disabled={scheduling}>
                        {scheduling ? "Scheduling..." : "Schedule Interview"}
                    </PrimaryButton>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

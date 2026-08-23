import { useState } from "react";
import {
    Box,
    Typography,
    Grid,
    Paper,
    IconButton,
    Chip,
    LinearProgress,
    styled,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import LanguageIcon from "@mui/icons-material/Language";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SpeedIcon from "@mui/icons-material/Speed";
import { PrimaryButton } from "../../components/ui/base/buttons";
import healthMonitorService from "../../api/services/healthMonitor.service";
import { toastAPI } from "../../services/toastBridge";

const UrlInput = styled("input")({
    width: "100%",
    padding: "12px 14px",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "8px",
    fontSize: "0.9rem",
    backgroundColor: "var(--color-surface)",
    "&:focus": {
        outline: "none",
        borderColor: "var(--color-primary)",
    },
    "&::placeholder": {
        color: "#aaa",
    },
});

export default function HealthMonitor() {
    const [urls, setUrls] = useState([""]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [lastChecked, setLastChecked] = useState(null);

    const addUrl = () => {
        setUrls((prev) => [...prev, ""]);
    };

    const removeUrl = (index) => {
        setUrls((prev) => prev.filter((_, i) => i !== index));
    };

    const updateUrl = (index, value) => {
        setUrls((prev) => prev.map((u, i) => (i === index ? value : u)));
    };

    const checkHealth = async () => {
        const validUrls = urls.filter((u) => u.trim());
        if (validUrls.length === 0) {
            toastAPI.error("Please enter at least one URL");
            return;
        }

        // Normalize URLs - add https:// if no protocol
        const normalizedUrls = validUrls.map((u) => {
            const trimmed = u.trim();
            if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
                return `https://${trimmed}`;
            }
            return trimmed;
        });

        setLoading(true);
        try {
            const res = await healthMonitorService.checkHealth(normalizedUrls);
            if (res?.success) {
                setResults(res.data || []);
                setLastChecked(new Date());
            }
        } catch {
            // handled by httpClient
        } finally {
            setLoading(false);
        }
    };

    const upCount = results.filter((r) => r.status === "UP").length;
    const downCount = results.filter((r) => r.status === "DOWN").length;
    const avgResponseTime = results.length
        ? Math.round(
            results
                .filter((r) => r.responseTime)
                .reduce((sum, r) => sum + r.responseTime, 0) /
            results.filter((r) => r.responseTime).length || 0,
        )
        : 0;

    return (
        <Box>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" fontWeight={700}>
                    Health Monitor
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Monitor the health and uptime of your websites and services.
                </Typography>
            </Box>

            {/* URL Input Section */}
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
                    Add Websites to Monitor
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    {urls.map((url, index) => (
                        <Box
                            key={index}
                            sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                            <LanguageIcon sx={{ color: "#999", fontSize: 20 }} />
                            <UrlInput
                                placeholder="e.g. https://example.com"
                                value={url}
                                onChange={(e) => updateUrl(index, e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        checkHealth();
                                    }
                                }}
                            />
                            {urls.length > 1 && (
                                <IconButton
                                    size="small"
                                    onClick={() => removeUrl(index)}
                                    sx={{ color: "#ef4444" }}
                                >
                                    <DeleteOutlineIcon sx={{ fontSize: 20 }} />
                                </IconButton>
                            )}
                        </Box>
                    ))}
                </Box>
                <Box sx={{ display: "flex", gap: 1.5, mt: 2 }}>
                    <PrimaryButton
                        startIcon={<AddIcon />}
                        onClick={addUrl}
                        sx={{
                            bgcolor: "transparent",
                            color: "var(--color-primary)",
                            border: "1px solid var(--color-primary)",
                            "&:hover": { bgcolor: "var(--color-primary)", color: "#fff" },
                        }}
                    >
                        Add URL
                    </PrimaryButton>
                    <PrimaryButton
                        startIcon={loading ? null : <RefreshIcon />}
                        onClick={checkHealth}
                        disabled={loading}
                    >
                        {loading ? "Checking..." : "Check Health"}
                    </PrimaryButton>
                </Box>
                {loading && <LinearProgress sx={{ mt: 2 }} />}
            </Paper>

            {/* Stats Summary */}
            {results.length > 0 && (
                <>
                    <Grid container spacing={2.5} sx={{ mb: 3 }}>
                        <Grid size={{ xs: 12, sm: 4 }}>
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
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: "#dcfce7",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <CheckCircleIcon sx={{ color: "#22c55e" }} />
                                </Box>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">
                                        Healthy
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} color="#22c55e">
                                        {upCount}
                                    </Typography>
                                </Box>
                            </Paper>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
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
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: "#fef2f2",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <ErrorIcon sx={{ color: "#ef4444" }} />
                                </Box>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">
                                        Down
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} color="#ef4444">
                                        {downCount}
                                    </Typography>
                                </Box>
                            </Paper>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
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
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: "#f3e8ff",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <SpeedIcon sx={{ color: "#7c3aed" }} />
                                </Box>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">
                                        Avg Response Time
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700}>
                                        {avgResponseTime}ms
                                    </Typography>
                                </Box>
                            </Paper>
                        </Grid>
                    </Grid>

                    {/* Last Checked */}
                    {lastChecked && (
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 2,
                            }}
                        >
                            <AccessTimeIcon sx={{ fontSize: 16, color: "#999" }} />
                            <Typography variant="caption" color="text.secondary">
                                Last checked:{" "}
                                {lastChecked.toLocaleString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit",
                                })}
                            </Typography>
                        </Box>
                    )}

                    {/* Results */}
                    <Grid container spacing={2}>
                        {results.map((result, idx) => (
                            <Grid size={{ xs: 12, md: 6 }} key={idx}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 2.5,
                                        borderRadius: 2,
                                        border: `1px solid ${result.status === "UP" ? "#bbf7d0" : "#fecaca"}`,
                                        bgcolor:
                                            result.status === "UP" ? "#f0fdf4" : "#fef2f2",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "flex-start",
                                            mb: 1.5,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 1,
                                                flex: 1,
                                                minWidth: 0,
                                            }}
                                        >
                                            {result.status === "UP" ? (
                                                <CheckCircleIcon
                                                    sx={{ color: "#22c55e", fontSize: 22 }}
                                                />
                                            ) : (
                                                <ErrorIcon sx={{ color: "#ef4444", fontSize: 22 }} />
                                            )}
                                            <Typography
                                                variant="body2"
                                                fontWeight={600}
                                                noWrap
                                                sx={{ flex: 1, minWidth: 0 }}
                                            >
                                                {result.url}
                                            </Typography>
                                        </Box>
                                        <Chip
                                            label={result.status}
                                            size="small"
                                            sx={{
                                                bgcolor:
                                                    result.status === "UP" ? "#22c55e" : "#ef4444",
                                                color: "#fff",
                                                fontWeight: 700,
                                                fontSize: "0.7rem",
                                            }}
                                        />
                                    </Box>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            gap: 3,
                                        }}
                                    >
                                        <Box>
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                Status Code
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                                {result.statusCode || "-"}
                                            </Typography>
                                        </Box>
                                        <Box>
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                Response Time
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                                {result.responseTime
                                                    ? `${result.responseTime}`
                                                    : "-"}
                                            </Typography>
                                        </Box>
                                        {result.error && (
                                            <Box>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    Error
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={500}
                                                    color="error"
                                                >
                                                    {result.error}
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                </>
            )}

            {/* Empty State */}
            {results.length === 0 && !loading && (
                <Paper
                    elevation={0}
                    sx={{
                        p: 6,
                        borderRadius: 2,
                        border: "1px solid var(--color-border)",
                        textAlign: "center",
                    }}
                >
                    <LanguageIcon sx={{ fontSize: 64, color: "#ddd", mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                        No Health Checks Yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Add website URLs above and click "Check Health" to monitor their
                        status.
                    </Typography>
                </Paper>
            )}
        </Box>
    );
}

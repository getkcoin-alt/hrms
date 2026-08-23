import {
    Avatar,
    Box,
    Chip,
    CircularProgress,
    Fade,
    IconButton,
    InputBase,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import SearchIcon from "@mui/icons-material/Search";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PersonSearchIcon from "@mui/icons-material/PersonSearch";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useCallback, useEffect, useRef, useState } from "react";
import { SCRIZA_AI_PREDEFINED_QUESTIONS } from "./chatConstants";
import httpClient from "../../api/httpClient";
import { chatService } from "../../api";

/* ─── Scriza AI avatar icon ─── */
const ScrizaAIIcon = ({ size = 40 }) => (
    <Box
        sx={{
            width: size,
            height: size,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #3347e0 0%, #4f5bf7 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 2px 8px rgba(51,71,224,0.25)",
        }}
    >
        <SendIcon sx={{ fontSize: size * 0.42, color: "#fff", transform: "rotate(-30deg)" }} />
    </Box>
);

const formatTime = (date) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true });

/* ─── Prettify camelCase keys ─── */
const formatLabel = (key) =>
    key
        .replace(/([A-Z])/g, " $1")
        .replace(/[_-]/g, " ")
        .replace(/^\w/, (c) => c.toUpperCase())
        .trim();

/* ─── Format values for display ─── */
const formatValue = (key, value) => {
    if (value == null) return "—";
    const str = String(value);

    // Detect ISO dates
    if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
        try {
            return new Date(str).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
            });
        } catch {
            return str;
        }
    }

    // Detect day-date strings like "Thu Jan 01 2026"
    if (/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s/.test(str)) return str;

    return str;
};

/* ─── Single record card (for employee details, attendance) ─── */
function DataCard({ data, extraFields }) {
    if (!data) return null;
    const record = Array.isArray(data) ? data[0] : data;
    if (!record || typeof record !== "object" || Object.keys(record).length === 0) return null;

    const entries = Object.entries(record);

    return (
        <Box sx={{ mt: 1.5 }}>
            {extraFields && Object.entries(extraFields).map(([k, v]) => (
                <Chip
                    key={k}
                    icon={<InfoOutlinedIcon sx={{ fontSize: 14 }} />}
                    label={`${formatLabel(k)}: ${v}`}
                    size="small"
                    sx={{
                        mb: 1,
                        backgroundColor: "rgba(255,255,255,0.15)",
                        color: "#fff",
                        fontWeight: 500,
                        fontSize: "0.72rem",
                        borderRadius: 99,
                        "& .MuiChip-icon": { color: "rgba(255,255,255,0.7)" },
                    }}
                />
            ))}

            <Box
                sx={{
                    borderRadius: 2.5,
                    overflow: "hidden",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.12)",
                }}
            >
                {entries.map(([key, val], idx) => (
                    <Box
                        key={key}
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            px: 1.75,
                            py: 1,
                            borderBottom: idx < entries.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
                        }}
                    >
                        <Typography sx={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.6)", fontWeight: 500 }}>
                            {formatLabel(key)}
                        </Typography>
                        <Typography sx={{ fontSize: "0.8rem", color: "#fff", fontWeight: 600, textAlign: "right", maxWidth: "60%" }} noWrap title={formatValue(key, val)}>
                            {formatValue(key, val)}
                        </Typography>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

/* ─── Multi-record table (for lists like holidays, attendance) ─── */
function DataTable({ data, extraFields }) {
    if (!data || data.length === 0) return null;
    const sample = data.find((row) => row && Object.keys(row).length > 0);
    if (!sample) return null;
    const columns = Object.keys(sample);

    return (
        <Box sx={{ mt: 1.5 }}>
            {extraFields && Object.entries(extraFields).map(([k, v]) => (
                <Chip
                    key={k}
                    icon={<InfoOutlinedIcon sx={{ fontSize: 14 }} />}
                    label={`${formatLabel(k)}: ${v}`}
                    size="small"
                    sx={{
                        mb: 1,
                        backgroundColor: "rgba(255,255,255,0.15)",
                        color: "#fff",
                        fontWeight: 500,
                        fontSize: "0.72rem",
                        borderRadius: 99,
                        "& .MuiChip-icon": { color: "rgba(255,255,255,0.7)" },
                    }}
                />
            ))}

            <Box
                sx={{
                    borderRadius: 2.5,
                    overflow: "hidden",
                    backgroundColor: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: `repeat(${columns.length}, 1fr)`,
                        backgroundColor: "rgba(255,255,255,0.1)",
                        borderBottom: "1px solid rgba(255,255,255,0.1)",
                    }}
                >
                    {columns.map((col) => (
                        <Box key={col} sx={{ px: 1.25, py: 0.85 }}>
                            <Typography sx={{ fontSize: "0.65rem", fontWeight: 700, color: "rgba(255,255,255,0.85)", textTransform: "uppercase", letterSpacing: 0.5 }} noWrap>
                                {formatLabel(col)}
                            </Typography>
                        </Box>
                    ))}
                </Box>

                {/* Rows */}
                {data.map((row, idx) => {
                    if (!row || Object.keys(row).length === 0) return null;
                    return (
                        <Box
                            key={idx}
                            sx={{
                                display: "grid",
                                gridTemplateColumns: `repeat(${columns.length}, 1fr)`,
                                borderBottom: idx < data.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                                transition: "background-color 150ms",
                                "&:hover": { backgroundColor: "rgba(255,255,255,0.04)" },
                            }}
                        >
                            {columns.map((col) => (
                                <Box key={col} sx={{ px: 1.25, py: 0.85 }}>
                                    <Typography sx={{ fontSize: "0.76rem", color: "#fff", fontWeight: 400 }} noWrap title={formatValue(col, row[col])}>
                                        {formatValue(col, row[col])}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    );
                })}
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.75 }}>
                <TableChartOutlinedIcon sx={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }} />
                <Typography sx={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.4)" }}>
                    {data.length} {data.length === 1 ? "record" : "records"}
                </Typography>
            </Box>
        </Box>
    );
}

/* ─── Smart data renderer — picks card or table ─── */
function ChatDataDisplay({ data, extraFields }) {
    if (!data || !data.length) return null;
    const nonEmpty = data.filter((r) => r && Object.keys(r).length > 0);
    if (!nonEmpty.length) return null;

    // Single record → show as detail card
    if (nonEmpty.length === 1) {
        return <DataCard data={nonEmpty} extraFields={extraFields} />;
    }

    // Multiple records → show as table
    return <DataTable data={nonEmpty} extraFields={extraFields} />;
}

/* ─── Employee search picker ─── */
function EmployeePickerCard({ onSelect, onCancel }) {
    const [search, setSearch] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await chatService.searchCompanyUsers((search || "").trim());
                const list = res?.data ?? [];
                setResults(
                    (Array.isArray(list) ? list : []).filter(
                        (u) => u.role === "employee" || u.role === "admin"
                    )
                );
            } catch {
                setResults([]);
            } finally {
                setLoading(false);
            }
        }, 300);
        return () => clearTimeout(timerRef.current);
    }, [search]);

    return (
        <Box
            sx={{
                borderRadius: 3,
                overflow: "hidden",
                maxWidth: { xs: "90%", md: "380px" },
                mb: 1.5,
                boxShadow: "0 4px 20px rgba(51,71,224,0.12)",
                border: "1px solid rgba(51,71,224,0.1)",
                backgroundColor: "#fff",
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    background: "linear-gradient(135deg, #3347e0 0%, #4f5bf7 100%)",
                    px: 2,
                    py: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                }}
            >
                <PersonSearchIcon sx={{ color: "#fff", fontSize: 20 }} />
                <Box>
                    <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "0.88rem", lineHeight: 1.2 }}>
                        Select an Employee
                    </Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "0.7rem" }}>
                        Search and pick to continue
                    </Typography>
                </Box>
            </Box>

            {/* Search */}
            <Box sx={{ px: 1.5, pt: 1.25, pb: 0.75 }}>
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        backgroundColor: "#f8f9fb",
                        borderRadius: 2.5,
                        px: 1.5,
                        py: 0.6,
                        border: "1px solid #e2e8f0",
                        transition: "border-color 200ms",
                        "&:focus-within": { borderColor: "#6366f1" },
                    }}
                >
                    <SearchIcon sx={{ fontSize: 18, color: "#94a3b8" }} />
                    <InputBase
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Type employee name..."
                        sx={{ flex: 1, fontSize: "0.82rem" }}
                        autoFocus
                    />
                    {search && (
                        <CloseIcon
                            onClick={() => setSearch("")}
                            sx={{ fontSize: 16, color: "#94a3b8", cursor: "pointer", "&:hover": { color: "#64748b" } }}
                        />
                    )}
                </Box>
            </Box>

            {/* Results */}
            <Box sx={{ maxHeight: 240, overflowY: "auto", px: 0.75, pb: 0.75 }}>
                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                        <CircularProgress size={22} sx={{ color: "#6366f1" }} />
                    </Box>
                ) : results.length > 0 ? (
                    results.slice(0, 8).map((u) => (
                        <Box
                            key={u.userId}
                            onClick={() => onSelect(u)}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                px: 1.25,
                                py: 1,
                                mx: 0.5,
                                borderRadius: 2,
                                cursor: "pointer",
                                transition: "all 150ms",
                                "&:hover": {
                                    backgroundColor: "rgba(99,102,241,0.06)",
                                    transform: "translateX(2px)",
                                },
                            }}
                        >
                            <Avatar
                                src={u.photo || undefined}
                                sx={{
                                    width: 36,
                                    height: 36,
                                    bgcolor: "#eef2ff",
                                    color: "#6366f1",
                                    fontSize: 13,
                                    fontWeight: 700,
                                }}
                            >
                                {(u.name || "U")[0]?.toUpperCase()}
                            </Avatar>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#1e293b", lineHeight: 1.3 }} noWrap>
                                    {u.name || "Unknown"}
                                </Typography>
                                <Typography sx={{ fontSize: "0.7rem", color: "#94a3b8", lineHeight: 1.3 }} noWrap>
                                    {u.email || ""}
                                </Typography>
                            </Box>
                            <Box
                                sx={{
                                    px: 1,
                                    py: 0.3,
                                    borderRadius: 99,
                                    backgroundColor: "#eef2ff",
                                    color: "#6366f1",
                                    fontSize: "0.65rem",
                                    fontWeight: 600,
                                }}
                            >
                                Select
                            </Box>
                        </Box>
                    ))
                ) : (
                    <Box sx={{ textAlign: "center", py: 3, px: 2 }}>
                        <PersonSearchIcon sx={{ fontSize: 32, color: "#cbd5e1", mb: 1 }} />
                        <Typography sx={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 500 }}>
                            {search.trim() ? "No employees found" : "Start typing to search"}
                        </Typography>
                    </Box>
                )}
            </Box>

            {/* Cancel */}
            <Box
                onClick={onCancel}
                sx={{
                    px: 2,
                    py: 1,
                    textAlign: "center",
                    borderTop: "1px solid #f1f5f9",
                    cursor: "pointer",
                    transition: "background-color 150ms",
                    "&:hover": { backgroundColor: "#fafbfc" },
                }}
            >
                <Typography sx={{ fontSize: "0.78rem", color: "#94a3b8", fontWeight: 500 }}>
                    Cancel
                </Typography>
            </Box>
        </Box>
    );
}

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════ */

export default function ScrizaAIChatPane({ isMobile, onBack, onClose }) {
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [pendingEmployeeQuery, setPendingEmployeeQuery] = useState(null);
    const bottomRef = useRef(null);

    const scrollToBottom = useCallback((behavior = "smooth") => {
        bottomRef.current?.scrollIntoView({ behavior, block: "end" });
    }, []);

    useEffect(() => {
        scrollToBottom("auto");
    }, [messages.length, scrollToBottom]);

    /* ─── Call chatbot API ─── */
    const callChatbotAPI = useCallback(async (message, employeeId) => {
        const body = { message };
        if (employeeId) body.employeeId = employeeId;

        const res = await httpClient.post("/chatbot/message", body, {
            showSuccessToast: false,
            showErrorToast: false,
        });

        const payload = res || {};
        const reply =
            payload?.reply || payload?.message || payload?.response ||
            payload?.data?.reply || (typeof payload?.data === "string" ? payload.data : null) ||
            "Sorry, I could not process your request.";

        let rawData = payload?.data ?? null;
        if (rawData && !Array.isArray(rawData) && typeof rawData === "object") {
            rawData = [rawData];
        }
        const tableData =
            Array.isArray(rawData) && rawData.length > 0 && typeof rawData[0] === "object" && Object.keys(rawData[0]).length > 0
                ? rawData
                : null;

        const extraFields = {};
        for (const [k, v] of Object.entries(payload)) {
            if (!["success", "reply", "message", "response", "data"].includes(k) && typeof v !== "object") {
                extraFields[k] = v;
            }
        }

        return {
            success: payload?.success !== false,
            reply,
            tableData,
            extraFields: Object.keys(extraFields).length > 0 ? extraFields : null,
        };
    }, []);

    /* ─── Send message ─── */
    const handleSendMessage = useCallback(
        async (text) => {
            const trimmed = (text || "").trim();
            if (!trimmed || isLoading) return;

            setMessages((prev) => [
                ...prev,
                { id: `user-${Date.now()}`, type: "user", text: trimmed, time: new Date() },
            ]);
            setInputText("");
            setIsLoading(true);

            try {
                const result = await callChatbotAPI(trimmed);

                // Needs employee ID → show picker
                if (!result.success && result.reply.toLowerCase().includes("employee id is required")) {
                    setMessages((prev) => [
                        ...prev,
                        { id: `picker-${Date.now()}`, type: "employee-picker", time: new Date() },
                    ]);
                    setPendingEmployeeQuery(trimmed);
                    return;
                }

                setMessages((prev) => [
                    ...prev,
                    {
                        id: `ai-${Date.now()}`,
                        type: "ai",
                        text: result.reply,
                        time: new Date(),
                        tableData: result.tableData,
                        extraFields: result.extraFields,
                    },
                ]);
            } catch (err) {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: `ai-err-${Date.now()}`,
                        type: "ai",
                        text: err?.response?.data?.message || err?.message || "Something went wrong. Please try again.",
                        time: new Date(),
                        isError: true,
                    },
                ]);
            } finally {
                setIsLoading(false);
            }
        },
        [isLoading, callChatbotAPI],
    );

    /* ─── Employee selected from picker ─── */
    const handleEmployeeSelected = useCallback(
        async (employee) => {
            const query = pendingEmployeeQuery;
            setPendingEmployeeQuery(null);
            setMessages((prev) => prev.filter((m) => m.type !== "employee-picker"));

            setMessages((prev) => [
                ...prev,
                {
                    id: `user-sel-${Date.now()}`,
                    type: "user",
                    text: `${query} — ${employee.name}`,
                    time: new Date(),
                },
            ]);
            setIsLoading(true);

            try {
                const result = await callChatbotAPI(query, employee.userId);
                setMessages((prev) => [
                    ...prev,
                    {
                        id: `ai-${Date.now()}`,
                        type: "ai",
                        text: result.reply,
                        time: new Date(),
                        tableData: result.tableData,
                        extraFields: result.extraFields,
                    },
                ]);
            } catch (err) {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: `ai-err-${Date.now()}`,
                        type: "ai",
                        text: err?.response?.data?.message || err?.message || "Something went wrong.",
                        time: new Date(),
                        isError: true,
                    },
                ]);
            } finally {
                setIsLoading(false);
            }
        },
        [pendingEmployeeQuery, callChatbotAPI],
    );

    const handleCancelPicker = useCallback(() => {
        setPendingEmployeeQuery(null);
        setMessages((prev) => prev.filter((m) => m.type !== "employee-picker"));
    }, []);

    const canSend = inputText.trim().length > 0 && !isLoading;

    return (
        <Box
            sx={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
                backgroundColor: "#ffffff",
            }}
        >
            {/* ═══ Header ═══ */}
            <Box
                sx={{
                    px: 2.5,
                    py: 1.25,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    backgroundColor: "#fafbfc",
                    borderBottom: "1px solid rgba(0,0,0,0.06)",
                }}
            >
                {isMobile && (
                    <IconButton onClick={onBack} sx={{ color: "#64748b" }}>
                        <ArrowBackIcon />
                    </IconButton>
                )}
                <Box sx={{ position: "relative" }}>
                    <ScrizaAIIcon size={38} />
                    <Box
                        sx={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            backgroundColor: "#22c55e",
                            border: "2px solid #fafbfc",
                        }}
                    />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700, color: "#1e293b", fontSize: "0.9rem" }}>
                        Scriza AI
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#94a3b8", fontSize: "0.72rem" }}>
                        Your Personalised AI Assistant
                    </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Tooltip title="More options">
                        <IconButton size="small" sx={{ color: "#94a3b8" }}>
                            <MoreVertIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Close chat">
                        <IconButton onClick={onClose} size="small" sx={{ color: "#94a3b8", "&:hover": { color: "#ef4444", backgroundColor: "rgba(239,68,68,0.06)" } }}>
                            <CloseIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* ═══ Messages Area ═══ */}
            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    py: 2,
                    px: 2,
                    background: "linear-gradient(180deg, #fafbfc 0%, #ffffff 40%)",
                    "&::-webkit-scrollbar": { width: 5 },
                    "&::-webkit-scrollbar-track": { background: "transparent" },
                    "&::-webkit-scrollbar-thumb": { background: "rgba(0,0,0,0.08)", borderRadius: 4 },
                }}
            >
                {/* Welcome + Predefined Questions */}
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 2.5 }}>
                    <ScrizaAIIcon size={32} />
                    <Box
                        sx={{
                            borderRadius: 3,
                            overflow: "hidden",
                            border: "1px solid rgba(51,71,224,0.12)",
                            maxWidth: { xs: "88%", md: "70%" },
                            boxShadow: "0 2px 12px rgba(51,71,224,0.06)",
                        }}
                    >
                        <Box
                            sx={{
                                background: "linear-gradient(135deg, #3347e0 0%, #4f5bf7 100%)",
                                px: 2.5,
                                py: 1.75,
                            }}
                        >
                            <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "0.92rem", lineHeight: 1.3 }}>
                                Welcome to your Smart HR Assistant
                            </Typography>
                            <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "0.72rem", mt: 0.5 }}>
                                Ask me anything about your HR data
                            </Typography>
                        </Box>
                        <Box>
                            {SCRIZA_AI_PREDEFINED_QUESTIONS.map((question, idx) => (
                                <Box
                                    key={idx}
                                    onClick={() => handleSendMessage(question)}
                                    sx={{
                                        px: 2.5,
                                        py: 1.15,
                                        cursor: "pointer",
                                        borderBottom:
                                            idx < SCRIZA_AI_PREDEFINED_QUESTIONS.length - 1
                                                ? "1px solid rgba(51,71,224,0.06)"
                                                : "none",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        transition: "all 150ms ease",
                                        "&:hover": {
                                            backgroundColor: "rgba(51,71,224,0.04)",
                                            paddingLeft: "24px",
                                        },
                                    }}
                                >
                                    <Box sx={{ width: 4, height: 4, borderRadius: "50%", backgroundColor: "#6366f1", flexShrink: 0 }} />
                                    <Typography sx={{ color: "#3347e0", fontSize: "0.84rem", fontWeight: 500 }}>
                                        {question}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </Box>

                {/* ═══ Chat Messages ═══ */}
                {messages.map((msg) => {
                    if (msg.type === "employee-picker") {
                        return (
                            <Fade in key={msg.id}>
                                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 1.5 }}>
                                    <ScrizaAIIcon size={28} />
                                    <EmployeePickerCard onSelect={handleEmployeeSelected} onCancel={handleCancelPicker} />
                                </Box>
                            </Fade>
                        );
                    }

                    const isAI = msg.type === "ai";
                    const isUser = msg.type === "user";

                    return (
                        <Fade in key={msg.id}>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: isUser ? "flex-end" : "flex-start",
                                    alignItems: "flex-end",
                                    gap: 1,
                                    mb: 1.75,
                                }}
                            >
                                {isAI && <ScrizaAIIcon size={28} />}
                                <Box sx={{ maxWidth: msg.tableData ? { xs: "95%", md: "540px" } : { xs: "85%", md: "420px" } }}>
                                    <Box
                                        sx={{
                                            px: 2,
                                            py: 1.25,
                                            borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                                            ...(isAI
                                                ? {
                                                    background: msg.isError
                                                        ? "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)"
                                                        : "linear-gradient(135deg, #3347e0 0%, #4f5bf7 100%)",
                                                    color: "#fff",
                                                    boxShadow: "0 2px 10px rgba(51,71,224,0.15)",
                                                }
                                                : {
                                                    backgroundColor: "#f0f1ff",
                                                    color: "#1e293b",
                                                    border: "1px solid rgba(99,102,241,0.12)",
                                                }),
                                        }}
                                    >
                                        <Typography
                                            sx={{
                                                fontSize: "0.85rem",
                                                fontWeight: isAI ? 500 : 400,
                                                whiteSpace: "pre-wrap",
                                                wordBreak: "break-word",
                                                lineHeight: 1.6,
                                            }}
                                        >
                                            {msg.text}
                                        </Typography>
                                        {msg.tableData && (
                                            <ChatDataDisplay data={msg.tableData} extraFields={msg.extraFields} />
                                        )}
                                    </Box>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.4, px: 0.5, justifyContent: isUser ? "flex-end" : "flex-start" }}>
                                        <AccessTimeIcon sx={{ fontSize: 10, color: "#c0c7d0" }} />
                                        <Typography sx={{ fontSize: "0.62rem", color: "#b0b8c4" }}>
                                            {formatTime(msg.time)}
                                        </Typography>
                                        {isUser && <CheckCircleOutlineIcon sx={{ fontSize: 10, color: "#94a3b8" }} />}
                                    </Box>
                                </Box>
                            </Box>
                        </Fade>
                    );
                })}

                {/* Typing indicator */}
                {isLoading && (
                    <Fade in>
                        <Box sx={{ display: "flex", alignItems: "flex-end", gap: 1, mb: 1.5 }}>
                            <ScrizaAIIcon size={28} />
                            <Box
                                sx={{
                                    px: 2,
                                    py: 1.25,
                                    borderRadius: "18px 18px 18px 4px",
                                    background: "linear-gradient(135deg, #3347e0 0%, #4f5bf7 100%)",
                                    display: "flex",
                                    gap: 0.5,
                                    alignItems: "center",
                                    boxShadow: "0 2px 10px rgba(51,71,224,0.15)",
                                }}
                            >
                                {[0, 1, 2].map((i) => (
                                    <Box
                                        key={i}
                                        sx={{
                                            width: 7,
                                            height: 7,
                                            borderRadius: "50%",
                                            backgroundColor: "rgba(255,255,255,0.7)",
                                            animation: "scrizaDots 1.2s infinite",
                                            animationDelay: `${i * 0.2}s`,
                                            "@keyframes scrizaDots": {
                                                "0%, 60%, 100%": { transform: "translateY(0)", opacity: 0.5 },
                                                "30%": { transform: "translateY(-5px)", opacity: 1 },
                                            },
                                        }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    </Fade>
                )}

                <div ref={bottomRef} />
            </Box>

            {/* ═══ Input ═══ */}
            {/* <Box
                sx={{
                    p: 1.5,
                    borderTop: "1px solid rgba(0,0,0,0.06)",
                    backgroundColor: "#fafbfc",
                }}
            >
                <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
                    <TextField
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Ask me anything..."
                        fullWidth
                        multiline
                        maxRows={4}
                        size="small"
                        disabled={isLoading}
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 3,
                                backgroundColor: "#fff",
                                fontSize: "0.875rem",
                                "& fieldset": { borderColor: "rgba(0,0,0,0.08)" },
                                "&:hover fieldset": { borderColor: "rgba(51,71,224,0.3)" },
                                "&.Mui-focused fieldset": { borderColor: "#3347e0", borderWidth: 1.5 },
                            },
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage(inputText);
                            }
                        }}
                    />
                    <IconButton
                        onClick={() => handleSendMessage(inputText)}
                        disabled={!canSend}
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            background: canSend
                                ? "linear-gradient(135deg, #3347e0 0%, #4f5bf7 100%)"
                                : "rgba(0,0,0,0.06)",
                            color: canSend ? "#fff" : "#cbd5e1",
                            transition: "all 200ms ease",
                            boxShadow: canSend ? "0 3px 12px rgba(51,71,224,0.3)" : "none",
                            "&:hover": canSend
                                ? { boxShadow: "0 5px 18px rgba(51,71,224,0.4)", transform: "scale(1.05)" }
                                : {},
                            "&:disabled": { background: "rgba(0,0,0,0.06)", color: "#cbd5e1" },
                        }}
                    >
                        <SendIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                </Box>
            </Box> */}
        </Box>
    );
}

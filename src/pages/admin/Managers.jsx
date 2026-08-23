import { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Chip,
    Avatar,
    IconButton,
    Collapse,
    Stack,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import GlobalTable from "../../components/common/GlobalTable";
import hierarchyService from "../../api/services/hierarchy.service";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import Employee1 from "/assets/images/dummy-user.png";

export default function ManagersPage() {
    const [managers, setManagers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedManager, setExpandedManager] = useState(null);

    const fetchManagers = async () => {
        setLoading(true);
        try {
            const res = await hierarchyService.getAllManagers();
            if (res?.success) {
                setManagers(res.data || []);
            } else {
                setManagers([]);
            }
        } catch {
            setManagers([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchManagers();
    }, []);

    const toggleExpand = (userId) => {
        setExpandedManager((prev) => (prev === userId ? null : userId));
    };

    const columns = [
        {
            id: "index",
            label: "#",
            renderCell: (_, index) => index + 1,
        },
        {
            id: "name",
            label: "Manager",
            renderCell: (row) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <img
                        src={row.image || Employee1}
                        alt="avatar"
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            objectFit: "cover",
                        }}
                        onError={(e) => (e.target.src = Employee1)}
                    />
                    <Box>
                        <Typography variant="body2" fontWeight={600}>
                            {row.name || "—"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {row.employeeId || ""}
                        </Typography>
                    </Box>
                </Box>
            ),
        },
        {
            id: "designation",
            label: "Designation",
            render: (row) => row.designation || "—",
        },
        {
            id: "department",
            label: "Department",
            render: (row) => row.department || "—",
        },
        {
            id: "email",
            label: "Email",
            render: (row) => row.email || "—",
        },
        {
            id: "reporteeCount",
            label: "Team Size",
            renderCell: (row) => (
                <Chip
                    icon={<GroupsOutlinedIcon sx={{ fontSize: 16 }} />}
                    label={row.reporteeCount || 0}
                    size="small"
                    color="primary"
                    variant="outlined"
                />
            ),
        },
        {
            id: "reportees",
            label: "Reportees",
            renderCell: (row) => (
                <IconButton
                    size="small"
                    onClick={() => toggleExpand(row.userId)}
                    disabled={!row.reportees?.length}
                >
                    {expandedManager === row.userId ? (
                        <ExpandLessIcon />
                    ) : (
                        <ExpandMoreIcon />
                    )}
                </IconButton>
            ),
        },
    ];

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 4,
                }}
            >
                <Box>
                    <Typography variant="h5" fontWeight={600} color="text.primary">
                        Managers
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Employees who have team members reporting to them
                    </Typography>
                </Box>
                {!loading && (
                    <Chip
                        label={`${managers.length} Manager${managers.length !== 1 ? "s" : ""}`}
                        color="primary"
                        variant="outlined"
                    />
                )}
            </Box>

            {loading ? (
                <TableShimmer rows={5} columns={6} />
            ) : managers.length === 0 ? (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: "300px",
                        gap: 2,
                        textAlign: "center",
                    }}
                >
                    <img
                        src="/assets/images/NoData.svg"
                        alt="No managers"
                        style={{ maxWidth: "250px", height: "auto" }}
                    />
                    <Typography variant="body1" color="text.secondary">
                        No managers assigned yet. Assign reporting managers to employees to see them here.
                    </Typography>
                </Box>
            ) : (
                <Box>
                    {managers.map((manager, index) => (
                        <Box key={manager.userId} sx={{ mb: 2 }}>
                            {/* Manager Row */}
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 2,
                                    p: 2,
                                    bgcolor: "var(--color-surface)",
                                    borderRadius: 2,
                                    border: "1px solid var(--color-border)",
                                    cursor: "pointer",
                                    "&:hover": {
                                        bgcolor: "var(--color-surface-muted)",
                                    },
                                }}
                                onClick={() => toggleExpand(manager.userId)}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ minWidth: 30 }}
                                >
                                    {index + 1}.
                                </Typography>
                                <img
                                    src={manager.image || Employee1}
                                    alt="avatar"
                                    style={{
                                        width: 40,
                                        height: 40,
                                        borderRadius: "50%",
                                        objectFit: "cover",
                                    }}
                                    onError={(e) => (e.target.src = Employee1)}
                                />
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="body1" fontWeight={600}>
                                        {manager.name || "—"}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {[manager.designation, manager.department]
                                            .filter(Boolean)
                                            .join(" — ")}
                                    </Typography>
                                </Box>
                                <Chip
                                    icon={<GroupsOutlinedIcon sx={{ fontSize: 16 }} />}
                                    label={`${manager.reporteeCount} reportee${manager.reporteeCount !== 1 ? "s" : ""}`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                />
                                <IconButton size="small">
                                    {expandedManager === manager.userId ? (
                                        <ExpandLessIcon />
                                    ) : (
                                        <ExpandMoreIcon />
                                    )}
                                </IconButton>
                            </Box>

                            {/* Reportees List (Expandable) */}
                            <Collapse in={expandedManager === manager.userId}>
                                <Box
                                    sx={{
                                        ml: 6,
                                        mt: 1,
                                        pl: 2,
                                        borderLeft: "2px solid var(--color-primary)",
                                    }}
                                >
                                    {manager.reportees?.map((reportee) => (
                                        <Box
                                            key={reportee.userId}
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 1.5,
                                                py: 1,
                                                px: 2,
                                                mb: 0.5,
                                                borderRadius: 1,
                                                bgcolor: "var(--color-surface)",
                                            }}
                                        >
                                            <img
                                                src={reportee.image || Employee1}
                                                alt="avatar"
                                                style={{
                                                    width: 28,
                                                    height: 28,
                                                    borderRadius: "50%",
                                                    objectFit: "cover",
                                                }}
                                                onError={(e) => (e.target.src = Employee1)}
                                            />
                                            <Box>
                                                <Typography variant="body2">
                                                    {reportee.name || "—"}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {reportee.employeeId || ""}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>
                            </Collapse>
                        </Box>
                    ))}
                </Box>
            )}
        </Box>
    );
}

import { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Chip,
    Avatar,
} from "@mui/material";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import hierarchyService from "../../api/services/hierarchy.service";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import GlobalTable from "../../components/common/GlobalTable";
import Employee1 from "/assets/images/dummy-user.png";

export default function MyTeam() {
    const [reportees, setReportees] = useState([]);
    const [manager, setManager] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [reporteesRes, managerRes] = await Promise.all([
                    hierarchyService.getMyReportees(),
                    hierarchyService.getMyManager(),
                ]);

                if (reporteesRes?.success) {
                    setReportees(reporteesRes.data || []);
                }
                if (managerRes?.success) {
                    setManager(managerRes.data || null);
                }
            } catch {
                setReportees([]);
                setManager(null);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const columns = [
        {
            id: "index",
            label: "#",
            renderCell: (_, index) => index + 1,
        },
        {
            id: "name",
            label: "Name",
            renderCell: (row) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <img
                        src={row.image || Employee1}
                        alt="avatar"
                        style={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            objectFit: "cover",
                        }}
                        onError={(e) => (e.target.src = Employee1)}
                    />
                    <Typography variant="body2" fontWeight={600}>
                        {`${row.firstName || ""} ${row.lastName || ""}`.trim() || "—"}
                    </Typography>
                </Box>
            ),
        },
        {
            id: "employeeId",
            label: "Employee ID",
            render: (row) => row.employeeId || "—",
        },
        {
            id: "email",
            label: "Email",
            render: (row) => row.email || "—",
        },
        {
            id: "status",
            label: "Status",
            renderCell: (row) => (
                <Chip
                    label={row.status || "Active"}
                    size="small"
                    color={row.status === "Active" ? "success" : "default"}
                    variant="outlined"
                />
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
                        My Team
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Your reporting structure and team members
                    </Typography>
                </Box>
            </Box>

            {/* My Manager Section */}
            {manager && (
                <Box
                    sx={{
                        p: 2.5,
                        mb: 4,
                        bgcolor: "var(--color-surface)",
                        borderRadius: 2,
                        border: "1px solid var(--color-border)",
                    }}
                >
                    <Typography variant="subtitle2" color="text.secondary" mb={1.5}>
                        My Reporting Manager
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <img
                            src={manager.image || Employee1}
                            alt="manager"
                            style={{
                                width: 48,
                                height: 48,
                                borderRadius: "50%",
                                objectFit: "cover",
                                border: "2px solid var(--color-primary)",
                            }}
                            onError={(e) => (e.target.src = Employee1)}
                        />
                        <Box>
                            <Typography variant="body1" fontWeight={600}>
                                {`${manager.firstName || ""} ${manager.lastName || ""}`.trim() || "—"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {manager.email || ""}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}

            {/* No Manager */}
            {!loading && !manager && (
                <Box
                    sx={{
                        p: 2,
                        mb: 4,
                        bgcolor: "var(--color-surface-muted)",
                        borderRadius: 2,
                        border: "1px solid var(--color-border)",
                    }}
                >
                    <Typography variant="body2" color="text.secondary">
                        No reporting manager assigned to you
                    </Typography>
                </Box>
            )}

            {/* My Reportees Section */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                }}
            >
                <Typography variant="h6" fontWeight={600} color="text.primary">
                    My Reportees
                </Typography>
                {!loading && reportees.length > 0 && (
                    <Chip
                        icon={<GroupsOutlinedIcon sx={{ fontSize: 16 }} />}
                        label={`${reportees.length} member${reportees.length !== 1 ? "s" : ""}`}
                        size="small"
                        color="primary"
                        variant="outlined"
                    />
                )}
            </Box>

            {loading ? (
                <TableShimmer rows={4} columns={5} />
            ) : reportees.length === 0 ? (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: "200px",
                        gap: 2,
                        textAlign: "center",
                    }}
                >
                    <img
                        src="/assets/images/NoData.svg"
                        alt="No reportees"
                        style={{ maxWidth: "200px", height: "auto" }}
                    />
                    <Typography variant="body1" color="text.secondary">
                        No team members report to you
                    </Typography>
                </Box>
            ) : (
                <GlobalTable
                    columns={columns}
                    data={reportees}
                    loading={loading}
                />
            )}
        </Box>
    );
}

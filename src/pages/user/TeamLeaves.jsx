import { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
} from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import {
    ApproveButton,
    RejectedButton,
} from "../../components/ui/base/buttons";
import leaveService from "../../api/services/leave.service";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY } from "../../utils/dateFormat";
import TableShimmer from "../../components/common/shimmer/TableShimmer";

export default function TeamLeaves() {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [selectedLeaveId, setSelectedLeaveId] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    const fetchPendingLeaves = async () => {
        setLoading(true);
        try {
            const res = await leaveService.getManagerPendingLeaves();
            if (res?.success) {
                setLeaves(res.leaves || []);
            } else {
                setLeaves([]);
            }
        } catch {
            setLeaves([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingLeaves();
    }, []);

    const handleApprove = async (leaveRequestId) => {
        setActionLoading(true);
        try {
            const res = await leaveService.managerApproveLeave(leaveRequestId, {
                status: "approved",
            });
            if (res?.success) {
                toastAPI.success("Leave approved successfully");
                fetchPendingLeaves();
            }
        } catch (error) {
            toastAPI.error(
                error?.response?.data?.message || "Failed to approve leave",
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleRejectClick = (leaveRequestId) => {
        setSelectedLeaveId(leaveRequestId);
        setRejectionReason("");
        setRejectDialogOpen(true);
    };

    const handleRejectConfirm = async () => {
        if (!rejectionReason.trim()) {
            toastAPI.error("Please provide a reason for rejection");
            return;
        }
        setActionLoading(true);
        try {
            const res = await leaveService.managerApproveLeave(selectedLeaveId, {
                status: "rejected",
                rejectionReason: rejectionReason.trim(),
            });
            if (res?.success) {
                toastAPI.success("Leave rejected");
                setRejectDialogOpen(false);
                fetchPendingLeaves();
            }
        } catch (error) {
            toastAPI.error(
                error?.response?.data?.message || "Failed to reject leave",
            );
        } finally {
            setActionLoading(false);
        }
    };

    const columns = [
        {
            id: "srNo",
            label: "#",
            renderCell: (_, index) => index + 1,
        },
        {
            id: "employeeName",
            label: "Employee",
            renderCell: (row) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {row.employeeImage && (
                        <img
                            src={row.employeeImage}
                            alt=""
                            style={{
                                width: 28,
                                height: 28,
                                borderRadius: "50%",
                                objectFit: "cover",
                            }}
                            onError={(e) => (e.target.style.display = "none")}
                        />
                    )}
                    <Box>
                        <Typography variant="body2" fontWeight={600}>
                            {row.employeeName || "—"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {row.employeeId || ""}
                        </Typography>
                    </Box>
                </Box>
            ),
        },
        {
            id: "department",
            label: "Department",
            render: (row) => row.departmentName || "—",
        },
        {
            id: "leaveType",
            label: "Leave Type",
            render: (row) => row.leaveTypeName || "—",
        },
        {
            id: "leaveDate",
            label: "Leave Date",
            renderCell: (row) => {
                if (!row.fromDate || !row.toDate) return "—";
                return `${formatDateDMY(row.fromDate)} – ${formatDateDMY(row.toDate)}`;
            },
        },
        {
            id: "days",
            label: "Days",
            renderCell: (row) => row.totalDays || 0,
        },
        {
            id: "reason",
            label: "Reason",
            render: (row) => row.reason || "—",
        },
        {
            id: "action",
            label: "Action",
            renderCell: (row) => (
                <Stack direction="row" spacing={1}>
                    <ApproveButton
                        onClick={() => handleApprove(row.leaveRequestId)}
                        disabled={actionLoading}
                    />
                    <RejectedButton
                        onClick={() => handleRejectClick(row.leaveRequestId)}
                        disabled={actionLoading}
                    />
                </Stack>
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
                <Typography variant="h5" fontWeight={600} color="text.primary">
                    Team Leave Requests
                </Typography>
            </Box>

            {loading ? (
                <TableShimmer rows={5} columns={7} />
            ) : leaves.length === 0 ? (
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
                        alt="No pending leaves"
                        style={{ maxWidth: "250px", height: "auto" }}
                    />
                    <Typography variant="body1" color="text.secondary">
                        No pending leave requests from your team
                    </Typography>
                </Box>
            ) : (
                <GlobalTable
                    columns={columns}
                    data={leaves}
                    loading={loading}
                />
            )}

            {/* Reject Dialog */}
            <Dialog
                open={rejectDialogOpen}
                onClose={() => setRejectDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Reject Leave Request</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        fullWidth
                        multiline
                        rows={3}
                        label="Reason for rejection"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        sx={{ mt: 1 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRejectDialogOpen(false)} disabled={actionLoading}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleRejectConfirm}
                        color="error"
                        variant="contained"
                        disabled={actionLoading || !rejectionReason.trim()}
                    >
                        Reject
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Box,
} from "@mui/material";

import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

import {
    PrimaryButton,
    ExportPdfButton,
} from "../../base/buttons";

export default function SaveAttendanceDialog({
    open,
    onClose,
    onConfirm,
    loading = false,
}) {
    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            maxWidth="xs"
            fullWidth
        >
            <DialogTitle
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    fontWeight: 700,
                }}
            >
                <WarningAmberRoundedIcon
                    sx={{ color: "var(--color-orange-300-alt4)" }}
                />
                Confirm Attendance Save
            </DialogTitle>

            <DialogContent>
                <Typography
                    sx={{
                        color: "var(--color-text-secondary)",
                        lineHeight: 1.7,
                        mt: 1,
                    }}
                >
                    Are you sure you want to save these attendance changes?
                    <br />
                    These updates will be reflected in employee attendance records.
                </Typography>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <ExportPdfButton
                    onClick={onClose}
                    disabled={loading}
                >
                    Cancel
                </ExportPdfButton>

                <PrimaryButton
                    onClick={onConfirm}
                    disabled={loading}
                >
                    {loading ? "Saving..." : "Confirm Save"}
                </PrimaryButton>
            </DialogActions>
        </Dialog>
    );
}
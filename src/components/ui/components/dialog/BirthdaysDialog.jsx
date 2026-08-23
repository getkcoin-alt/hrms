import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import Employee1 from "/assets/images/dummy-user.png";
import { birthdayService } from "../../../../api";
import { toastAPI } from "../../../../services/toastBridge";
import { formatDateDMY } from "../../../../utils/dateFormat";

const formatDate = (dateLike) => {
  return formatDateDMY(dateLike, dateLike ? String(dateLike) : "—");
};

export default function BirthdaysDialog({ open, onClose }) {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);

  const fetchBirthdays = useCallback(async () => {
    setLoading(true);
    try {
      const res = await birthdayService.getBirthdays();
      const isSuccess =
        res?.success === true ||
        String(res?.success || "").toLowerCase() === "true" ||
        res?.statusCode === 200;
      if (!isSuccess) {
        toastAPI.error(res?.message || "Failed to load birthdays");
        setRows([]);
        return;
      }
      setRows(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      toastAPI.error(e?.response?.data?.message || e?.message || "Failed to load birthdays");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    fetchBirthdays();
  }, [fetchBirthdays, open]);

  const total = useMemo(() => rows.length, [rows.length]);

  return (
    <Dialog open={!!open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={800} noWrap>
            Upcoming Birthdays
          </Typography>
          <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
            {loading ? "Loading…" : total ? `Total: ${total}` : "No upcoming birthdays"}
          </Typography>
        </Box>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ pt: 2 }}>
        {loading ? (
          <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={{ border: "1px solid var(--color-border)", borderRadius: 2, overflow: "hidden" }}>
            <Box sx={{ maxHeight: "60vh", overflow: "auto" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, width: 70 }}>Sr.</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Employee</TableCell>
                    <TableCell sx={{ fontWeight: 800, width: 180 }}>Birthdate</TableCell>
                    <TableCell sx={{ fontWeight: 800, width: 240 }}>Role</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.length ? (
                    rows.map((r, idx) => (
                      <TableRow key={`${r?.employeeId || r?.name || idx}`}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
                            <Avatar
                              src={r?.image || Employee1}
                              imgProps={{ onError: (e) => (e.currentTarget.src = Employee1) }}
                              sx={{ width: 34, height: 34, border: "1px solid var(--color-border)" }}
                            />
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" fontWeight={800} noWrap>
                                {r?.name || "—"}
                              </Typography>
                              <Typography variant="caption" color="var(--color-text-secondary)" noWrap>
                                {r?.employeeId || ""}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>{formatDate(r?.upcomingDate || r?.dateOfBirth)}</TableCell>
                        <TableCell>{r?.role || "—"}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="var(--color-text-secondary)">
                          No upcoming birthdays found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

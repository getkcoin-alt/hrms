import { useCallback, useEffect, useMemo, useState } from "react";
import {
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
  TextField,
  Typography,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import {
  OrangeDeleteButton,
  PrimaryButton,
  PurpleOutline,
} from "../../../../components/ui/base/buttons";
import { holidayService } from "../../../../api";
import { toastAPI } from "../../../../services/toastBridge";
import { formatDateDMY } from "../../../../utils/dateFormat";

const formatDate = (dateLike) => {
  return formatDateDMY(dateLike, dateLike ? String(dateLike) : "—");
};

export default function ImportHolidayDialog({
  open,
  onClose,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [rows, setRows] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  const selectedSet = useMemo(
    () => new Set(selectedIds.map((id) => String(id))),
    [selectedIds],
  );
  const year = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return String(currentYear);
  }, []);
  
  const fetchYear = useCallback(async () => {
    const y = String(year || "").trim();
    if (!y) return;
    setLoading(true);
    try {
      const res = await holidayService.getYearHolidays(y);
      const isSuccess =
        res?.success === true ||
        String(res?.success || "").toLowerCase() === "true";
      if (!isSuccess) {
        toastAPI.error(res?.message || "Failed to load holidays");
        setRows([]);
        return;
      }
      setRows(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      toastAPI.error(
        e?.response?.data?.message || e?.message || "Failed to load holidays",
      );
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [year]);

  useEffect(() => {
    if (!open) return;
    setSelectedIds([]);
    fetchYear();
  }, [fetchYear, open]);

  const toggleId = (id) => {
    const sid = String(id);
    setSelectedIds((prev) => {
      const exists = prev.some((x) => String(x) === sid);
      if (exists) return prev.filter((x) => String(x) !== sid);
      return [...prev, id];
    });
  };

  const importNow = async () => {
    if (!selectedIds.length || importing) return;
    setImporting(true);
    try {
      const res = await holidayService.importHolidaysById({
        year,
        ids: selectedIds,
      });
      const isSuccess =
        res?.success === true ||
        String(res?.success || "").toLowerCase() === "true";
      if (!isSuccess) {
        toastAPI.error(res?.message || "Import failed");
        return;
      }
      toastAPI.success(res?.message || "Holidays imported");
      onClose?.();
      onSuccess?.();
    } catch (e) {
      toastAPI.error(
        e?.response?.data?.message || e?.message || "Import failed",
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <Dialog
      open={!!open}
      onClose={importing ? undefined : onClose}
      fullWidth
      maxWidth="md"
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={800} noWrap>
            Import Holidays
          </Typography>
          <Typography
            variant="caption"
            color="var(--color-text-secondary)"
            noWrap
          >
            Fetch holidays by year and select to import
          </Typography>
        </Box>
        <IconButton onClick={onClose} disabled={importing}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ pt: 2 }}>
        <Box
          sx={{
            border: "1px solid var(--color-border)",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <Box sx={{ maxHeight: "60vh", overflow: "auto" }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Holiday Name</TableCell>
                  <TableCell sx={{ fontWeight: 800, width: 120 }} align="right">
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length ? (
                  rows.map((r) => {
                    const isSelected = selectedSet.has(String(r?.id));
                    return (
                      <TableRow key={r?.id}>
                        <TableCell>{formatDate(r?.date)}</TableCell>
                        <TableCell>{r?.holidayName || "—"}</TableCell>
                        <TableCell align="right">
                          {r.isAlready ? (
                            <PrimaryButton
                              size="small"
                              onClick={() => toggleId(r?.id)}
                              disabled
                              sx={{ minWidth: 92 }}
                            >
                              Added
                            </PrimaryButton>
                          ) : isSelected ? (
                            <OrangeDeleteButton
                              size="small"
                              onClick={() => toggleId(r?.id)}
                              disabled={importing}
                              sx={{ minWidth: 92 }}
                            >
                              Remove
                            </OrangeDeleteButton>
                          ) : (
                            <PrimaryButton
                              size="small"
                              onClick={() => toggleId(r?.id)}
                              disabled={importing}
                              sx={{ minWidth: 92 }}
                            >
                              Add
                            </PrimaryButton>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography
                        variant="body2"
                        color="var(--color-text-secondary)"
                      >
                        {loading ? "Loading…" : "No holidays found"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
        </Box>

        <Box
          sx={{
            mt: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Typography variant="caption" color="var(--color-text-secondary)">
            {selectedIds.length
              ? `Selected: ${selectedIds.length}`
              : "Select holidays to import"}
          </Typography>
          <PrimaryButton
            onClick={importNow}
            disabled={!selectedIds.length || importing}
          >
            {importing ? "Importing…" : "Import these holidays"}
          </PrimaryButton>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

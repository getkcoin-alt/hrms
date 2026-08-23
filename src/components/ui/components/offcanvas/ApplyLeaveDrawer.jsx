// src/pages/leave/ApplyLeaveDrawer.jsx
import React, { useState } from "react";
import { Drawer, Box, Stack, Typography, IconButton, TextField, MenuItem, InputLabel, Grid } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { ExportPdfButton, PrimaryButton } from "../../../../components/ui/base/buttons";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import leaveService from "../../../../api/services/leave.service";
import { toastAPI } from "../../../../services/toastBridge";
import { formatLocalISODate, toLocalDateOnly } from "../../../../utils/localDate";

const schema = yup.object().shape({
  leaveTypeId: yup.string().required("Leave Type is required"),
  fromDate: yup.date().required("From Date is required").nullable(),
  toDate: yup
    .date()
    .required("To Date is required")
    .nullable()
    .min(yup.ref("fromDate"), "To Date must be after From Date"),
  reason: yup.string().required("Reason is required").min(5, "Reason is too short"),
});

export default function ApplyLeaveDrawer({ open, onClose, leaveBalances, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      leaveTypeId: "",
      fromDate: null,
      toDate: null,
      reason: "",
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        leaveTypeId: data.leaveTypeId,
        fromDate: formatLocalISODate(data.fromDate),
        toDate: formatLocalISODate(data.toDate),
        reason: data.reason.trim(),
      };

      const res = await leaveService.applyLeave(payload);

      if (res?.success) {
        reset();
        onClose();
        if (onSuccess) onSuccess(); // reload table + balances
      } else {
        // alert(res?.message || "Failed to apply leave");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 480 },
          borderTopLeftRadius: { xs: 0, sm: 16 },
          borderBottomLeftRadius: { xs: 0, sm: 16 },
        },
      }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          px={3}
          py={2}
          sx={{ borderBottom: "1px solid var(--color-border)" }}
        >
          <IconButton onClick={onClose} size="small">
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" fontWeight={600}>
            Apply Leave
          </Typography>
        </Stack>

        <Box sx={{ flex: 1, overflowY: "auto", p: 3 }}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={3}>
                {/* Leave Type */}
                <Grid size={{ xs: 12 }}>
                  <InputLabel required>Leave Type</InputLabel>
                  <Controller
                    name="leaveTypeId"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        select
                        fullWidth
                        size="small"
                        error={!!errors.leaveTypeId}
                        helperText={errors.leaveTypeId?.message}
                        disabled={!leaveBalances?.length} // 🔥 disable if no leaves
                      >
                        {!leaveBalances?.length ? (
                          <MenuItem value="" disabled>
                            No leaves available
                          </MenuItem>
                        ) : (
                          leaveBalances.map((bal) => (
                            <MenuItem key={bal.leaveTypeId} value={bal.leaveTypeId}>
                              {bal.leaveType} (Available: {bal.remaining})
                            </MenuItem>
                          ))
                        )}
                      </TextField>
                      // <TextField
                      //   {...field}
                      //   select
                      //   fullWidth
                      //   size="small"
                      //   error={!!errors.leaveTypeId}
                      //   helperText={errors.leaveTypeId?.message}
                      // >
                      //   {leaveBalances.map((bal) => (
                      //     <MenuItem key={bal.leaveTypeId} value={bal.leaveTypeId}>
                      //       {bal.leaveType} (Available: {bal.remaining})
                      //     </MenuItem>
                      //   ))}
                      // </TextField>
                    )}
                  />
                </Grid>

                {/* From Date */}
                <Grid size={{ xs: 12 }} sm={6}>
                  <InputLabel required>From Date</InputLabel>
                  <Controller
                    name="fromDate"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        format="dd/MM/yyyy"
                        disablePast
                        onChange={(newValue) =>
                          field.onChange(toLocalDateOnly(newValue))
                        }
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            error: !!errors.fromDate,
                            helperText: errors.fromDate?.message,
                          },
                        }}
                      />
                    )}
                  />
                </Grid>

                {/* To Date */}
                <Grid size={{ xs: 12 }} sm={6}>
                  <InputLabel required>To Date</InputLabel>
                  <Controller
                    name="toDate"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        format="dd/MM/yyyy"
                        disablePast
                        onChange={(newValue) =>
                          field.onChange(toLocalDateOnly(newValue))
                        }
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            error: !!errors.toDate,
                            helperText: errors.toDate?.message,
                          },
                        }}
                      />
                    )}
                  />
                </Grid>

                {/* Reason */}
                <Grid size={{ xs: 12 }}>
                  <InputLabel required>Reason</InputLabel>
                  <Controller
                    name="reason"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={4}
                        size="small"
                        placeholder="Enter your reason..."
                        error={!!errors.reason}
                        helperText={errors.reason?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>

              <Stack direction="row" spacing={2} justifyContent="center" mt={5}>
                <PrimaryButton type="submit" disabled={loading}>
                  {loading ? "Applying..." : "Apply"}
                </PrimaryButton>
                <ExportPdfButton variant="outlined" onClick={onClose} disabled={loading}>
                  Cancel
                </ExportPdfButton>
              </Stack>
            </form>
          </LocalizationProvider>
        </Box>
      </Box>
    </Drawer>
  );
}

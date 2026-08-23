// components/ui/dialogs/DateRangeExportDialog.jsx
import React, { useState } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Box,
  TextField,
  Stack,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import format from "date-fns/format";
import { ExportPdfButton, PrimaryButton } from "../buttons";

function DateRangeExportDialog({
  open,
  onClose,
  onConfirm,
  title = "Select Date Range for Export",
}) {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const handleConfirm = () => {
    // console.log(startDate)
    if (startDate && endDate) {
      const formattedStart = format(startDate, "yyyy-MM-dd");
      const formattedEnd = format(endDate, "yyyy-MM-dd");

      // console.log(formattedStart)
      // Call parent callback with two strings
      onConfirm(formattedStart, formattedEnd);
      onClose();
    } else {
      // console.warn("Please select both start and end dates");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>

      <DialogContent>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
            <DatePicker
              label="Start Date"
              disableFuture
              value={startDate}
              onChange={(newValue) => setStartDate(newValue)}
              format="dd/MM/yyyy"
              slotProps={{
                textField: {
                  fullWidth: true,
                  // size: 'small',     // optional
                  // variant: 'outlined', // usually default
                },
              }}
            />

            <DatePicker
              label="End Date"
              value={endDate}
             disableFuture
              onChange={(newValue) => setEndDate(newValue)}
              format="dd/MM/yyyy"
              minDate={startDate} // prevents selecting end before start
              slotProps={{
                textField: {
                  fullWidth: true,
                  // size: 'small',
                },
              }}
            />
          </Box>
        </LocalizationProvider>
      </DialogContent>

      <DialogActions
        sx={{
          display: "flex",
          justifyContent: "center !important",
        }}
      >
        <Stack
          direction="row"
          display="center"
          justifyContent="center"
          spacing={2}
          mb={2}
        >
          <PrimaryButton
            onClick={handleConfirm}
            disabled={!startDate || !endDate}
          >
            Export Data
          </PrimaryButton>
          <ExportPdfButton onClick={onClose}>Cancel</ExportPdfButton>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

export default DateRangeExportDialog;

import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, InputLabel, Divider, TextField, Select, MenuItem, Link as MuiLink } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import leaveService from "../../../../api/services/leave.service";
import { toastAPI } from "../../../../services/toastBridge";
import ButtonShimmer from "../../../common/shimmer/ButtonShimmer";


const schema = yup.object({
  year: yup
    .number()
    .required("Year is required")
    .min(2000, "Invalid year")
    .max(2100, "Invalid year")
    .integer("Must be whole number"),
  leaveCount: yup
    .number()
    .required("Leave count is required")
    .min(0, "Cannot be negative")
    .integer("Whole number only"),
});

export default function UpdateAssignLeaveDialog({
  open,
  onClose,
  assignedLeave,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState("");
  const [departmentName, setDepartmentName] = useState("-");
    const [leaveCountSuccess, setLeaveCountSuccess] = useState(false);
  const [employeeName, setEmployeeName] = useState("-");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      year: new Date().getFullYear(),
      leaveCount: 0,
    },
  });

  const currentYear = watch("year");

  // Control states
  const [isYearEditable, setIsYearEditable] = useState(true); // Year editable by default
  const [isLeaveDisabled, setIsLeaveDisabled] = useState(true); // Leave type disabled by default
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [isYearSaved, setIsYearSaved] = useState(false);  // initially false

  // 1. On dialog open → set initial data
  useEffect(() => {
    if (!open || !assignedLeave) return;

    setEmployeeName(assignedLeave.employee?.name || "-");
    setDepartmentName(
      assignedLeave.employee?.department ||
        assignedLeave.employee?.departmentId ||
        "-",
    );

    reset({
      year: assignedLeave.year || new Date().getFullYear(),
      leaveCount: 0,
    });

    setSelectedLeaveTypeId("");
    setIsYearEditable(true); // Year editable
    setIsLeaveDisabled(true); // Leave disabled

    // Load leave types from row
    if (assignedLeave.leaves?.length > 0) {
      // Optional: pre-select first leave type (but disabled initially)
      setSelectedLeaveTypeId(assignedLeave.leaves[0].leaveTypeId);
    }
  }, [open, assignedLeave, reset]);

  // 2. When year is valid & user has entered something → enable leave type
  useEffect(() => {
    if (currentYear && !errors.year && !isYearEditable) {
      // Year valid → leave type enable
      setIsLeaveDisabled(false);
    }
  }, [currentYear, errors.year, isYearEditable]);

  // 3. When leave type selected → load count
  useEffect(() => {
    if (
      !selectedLeaveTypeId ||
      !assignedLeave?.employee?.userId ||
      !currentYear ||
      isLeaveDisabled
    )
      return;

    const fetchCount = async () => {
      setLoading(true);
      try {
        const res = await leaveService.getAssignedLeaveById(
          assignedLeave.employee.userId,
          selectedLeaveTypeId,
          currentYear,
        );
        if (res?.success && res.data?.remaining !== undefined) {
        setLeaveCountSuccess(true);
          setValue("leaveCount", res.data.remaining);
        } else {
          setLeaveCountSuccess(false);
          setValue("leaveCount", 0);
        }
      } catch (err) {
        setLeaveCountSuccess(false);
        toastAPI.error(err.response.data.message);
        setValue("leaveCount", 0);
      } finally {
        setLoading(false);
      }
    };

    fetchCount();
  }, [
    selectedLeaveTypeId,
    currentYear,
    assignedLeave,
    setValue,
    isLeaveDisabled,
  ]);

  // 4. Load departments and leave types when dialog opens
  useEffect(() => {
    if (!open) return;

    const loadData = async () => {
      setLoading(true);
      try {
        // Leave Types
        const leaveRes = await leaveService.getAllLeaveTypes();
        if (leaveRes?.success) setLeaveTypes(leaveRes.data || []);
      } catch (err) {
       toastAPI.error(err.response.data.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    reset(); // Reset form on open
  }, [open, reset]);

  // Reset to Year editable mode
  const handleChangeYear = () => {
    setIsYearEditable(true);
    setIsYearSaved(false);
    setIsLeaveDisabled(true);
    setSelectedLeaveTypeId("");
    setValue("leaveCount", 0);
  };

  const handleSaveYear = () => {
    setIsYearEditable(false);
    setIsYearSaved(true); 
    setIsLeaveDisabled(false);
    setSelectedLeaveTypeId("");
    setValue("leaveCount", 0);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        total: Number(data.leaveCount),
        year: Number(data.year),
      };

      const res = await leaveService.updateAssignedLeave(
        assignedLeave.employee.userId,
        selectedLeaveTypeId,
        data.year,
        payload,
      );

      if (res?.success) {
        onClose();
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Update Assigned Leave
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 12, top: 12 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ pt: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Employee */}
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Employee</InputLabel>
              <TextField
                fullWidth
                size="small"
                value={employeeName}
                disabled
                sx={{ bgcolor: "var(--color-surface-muted)" }}
              />
            </Grid>

            {/* Department */}
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Department
              </InputLabel>
              <TextField
                fullWidth
                size="small"
                value={departmentName}
                disabled
                sx={{ bgcolor: "var(--color-surface-muted)" }}
              />
            </Grid>

            {/* Year */}
            <Grid size={{ xs: 12 }} sm={6}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Year <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <TextField
                fullWidth
                size="small"
                type="number"
                disabled={!isYearEditable}
                {...register("year")}
                error={!!errors.year}
                helperText={errors.year?.message}
              />
              {!isYearEditable ? (
                <Box sx={{ mt: 1, textAlign: "right" }}>
                  <MuiLink
                    variant="body2"
                    onClick={handleChangeYear}
                    sx={{
                      color: "var(--color-primary)",
                      cursor: "pointer",
                      textDecoration: "none",
                    }}
                  >
                    Change Year?
                  </MuiLink>
                </Box>
              ) : (
                <Box sx={{ mt: 1, textAlign: "right" }}>
                  <MuiLink
                    variant="body2"
                    onClick={handleSaveYear}
                    sx={{
                      color: "var(--color-primary)",
                      cursor: "pointer",
                      textDecoration: "none",
                    }}
                  >
                    Click here to Save !
                  </MuiLink>
                </Box>
              )}
            </Grid>

            {/* Leave Type */}
            <Grid size={{ xs: 12 }} sm={6}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Leave Type <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Select
                fullWidth
                size="small"
                value={selectedLeaveTypeId}
                onChange={(e) => setSelectedLeaveTypeId(e.target.value)}
                disabled={isLeaveDisabled || loading || !isYearSaved} // ← Yeh important line
                displayEmpty
                renderValue={(selected) => {
                  // Agar year abhi save nahi hua
                  if (!isYearSaved) {
                    return (
                      <span style={{ color: "var(--color-red-400)", fontStyle: "italic" }}>
                        Enter and save the Year first !
                      </span>
                    );
                  }

                  // Year save ho gaya, normal behavior
                  if (!selected) {
                    return (
                      <span style={{ color: "var(--color-text-disabled)" }}>
                        -- Select Leave Type --
                      </span>
                    );
                  }

                  const leave = leaveTypes?.find(
                    (l) => l.leaveTypeId === selected,
                  );
                  return leave ? leave.name : selected;
                }}
              >
                <MenuItem value="" disabled>
                  -- Select Leave Type --
                </MenuItem>
                {leaveTypes?.map((leave) => (
                  <MenuItem key={leave.leaveTypeId} value={leave.leaveTypeId}>
                    {leave.name}
                  </MenuItem>
                ))}
              </Select>

            </Grid>

            {/* Leave Count */}
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Leave Count <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <TextField
                fullWidth
                size="small"
                type="number"
                disabled={isLeaveDisabled || loading || !leaveCountSuccess}
                {...register("leaveCount")}
                error={!!errors.leaveCount}
                helperText={errors.leaveCount?.message}
                placeholder="Enter new count"
                inputProps={{ min: 0 }}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 5, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={loading || isSubmitting || !selectedLeaveTypeId || !leaveCountSuccess}
              sx={{ minWidth: 140 }}
            >
              {loading || isSubmitting ? <ButtonShimmer width={110} height={14} radius={6} /> : "Update Leave"}
            </PrimaryButton>
            <ExportPdfButton onClick={onClose} sx={{ ml: 2 }}>
              Cancel
            </ExportPdfButton>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

// components/ui/components/dialog/AssignLeaveDialog.jsx
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, InputLabel, Divider, TextField, Select, MenuItem } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import leaveService from "../../../../api/services/leave.service";
import departmentService from "../../../../api/services/department.service";
import { toastAPI } from "../../../../services/toastBridge";
import ShimmerBlock from "../../../common/shimmer/ShimmerBlock";
import ButtonShimmer from "../../../common/shimmer/ButtonShimmer";
import { filterActiveDepartments, filterActiveEmployees, filterActiveItems } from "../../../../utils/statusFilters";


const schema = yup.object({
  departmentId: yup.string().required("Department is required"),
  employeeId: yup.string().required("Employee is required"),
  leaveTypeId: yup.string().required("Leave Type is required"),
  leaveCount: yup
    .number()
    .required("Leave count is required")
    .positive("Must be positive number")
    .integer("Must be whole number")
    .min(1, "At least 1 leave required"),
});

export default function AssignLeaveDialog({ open, onClose, onSuccess }) {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      departmentId: "",
      employeeId: "",
      leaveTypeId: "",
      leaveCount: "",
    },
  });

  const selectedDepartment = watch("departmentId");

  // Load departments and leave types when dialog opens
  useEffect(() => {
    if (!open) return;

    const loadData = async () => {
      setLoading(true);
      try {
        // Departments
        const deptRes = await departmentService.getAllDepartments();
        if (deptRes?.success) setDepartments(filterActiveDepartments(deptRes.data || []));

        // Leave Types
        // const leaveRes = await leaveService.getAllLeaveTypes();
        // if (leaveRes?.success) setLeaveTypes(leaveRes.data || []);
        const leaveRes = await leaveService.getAllLeaveTypes();

        if (leaveRes?.success) {
          setLeaveTypes(
            filterActiveItems(leaveRes.data || [], ["status"])
          );
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    reset(); // Reset form on open
  }, [open, reset]);

  // Load employees when department is selected
  useEffect(() => {
    if (!selectedDepartment) {
      setEmployees([]);
      setValue("employeeId", "");
      return;
    }

    const loadEmployees = async () => {
      setLoadingEmployees(true);
      try {
        const res =
          await leaveService.getEmployeesByDepartment(selectedDepartment);
        if (res?.success && Array.isArray(res.employees)) {
          // ← Important: res.employees (your API response)
          setEmployees(filterActiveEmployees(res.employees));
          setValue("employeeId", ""); // Reset selection
          if (res.employees.length === 0) {
            // toastAPI.info("No employees found in this department");
          }
        } else {
          setEmployees([]);
          // toastAPI.info("No employees found");
        }
      } catch (err) {
        setEmployees([]);
        toastAPI.error(err.response.data.message);
      } finally {
        setLoadingEmployees(false);
      }
    };

    loadEmployees();
  }, [selectedDepartment, setValue]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        // departmentId: data.departmentId,
        userId: data.employeeId,
        leaveTypeId: data.leaveTypeId,
        total: Number(data.leaveCount),
        year: data.year || new Date().getFullYear(),
      };

      const response = await leaveService.assignLeave(payload);

      if (response?.success) {
        // toastAPI.success("Leave assigned successfully!");
        reset();
        onClose();
        if (onSuccess) onSuccess(); // Refresh parent list
      } else {
        // toastAPI.error(response?.message || "Failed to assign leave");
      }
    } catch (error) {
      console.error("Assign error:", error);
      // toastAPI.error("Error assigning leave. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Assign Leave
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
            {/* Department */}
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Department <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Select
                fullWidth
                size="small"
                {...register("departmentId")}
                error={!!errors.departmentId}
                helperText={errors.departmentId?.message}
                disabled={loading}
                displayEmpty
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <span style={{ color: "var(--color-text-disabled)" }}>
                        -- Select Department --
                      </span>
                    );
                  }
                  const dept = departments.find(
                    (d) => d.departmentId === selected,
                  );
                  return dept ? dept.department : selected;
                }}
              >
                <MenuItem value="" disabled>
                  -- Select Department --
                </MenuItem>
                {departments.map((dept) => (
                  <MenuItem key={dept.departmentId} value={dept.departmentId}>
                    {dept.department}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            {/* Employee */}
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Employee <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Select
                fullWidth
                size="small"
                {...register("employeeId")}
                error={!!errors.employeeId}
                helperText={errors.employeeId?.message}
                disabled={loading || loadingEmployees || !watch("departmentId")}
                displayEmpty
                renderValue={(selected) => {
                  if (!watch("departmentId")) {
                    return (
                      <span style={{ color: "var(--color-text-disabled)" }}>
                        -- Select Department First --
                      </span>
                    );
                  }
                  if (!selected) {
                    return (
                      <span style={{ color: "var(--color-text-disabled)" }}>
                        -- Select Employee --
                      </span>
                    );
                  }
                  const emp = employees.find(
                    (e) => e.userId === selected || e.employeeId === selected,
                  );
                  return emp
                    ? `${emp.name || emp.employeeName} (${emp.userId || emp.employeeId})`
                    : selected;
                }}
              >
                <MenuItem value="" disabled>
                  {loadingEmployees ? (
                    <ShimmerBlock width={150} height={12} radius={6} />
                  ) : !watch("departmentId") ? (
                    "Select department first"
                  ) : employees.length === 0 ? (
                    "No employees available"
                  ) : (
                    "-- Select Employee --"
                  )}
                </MenuItem>
                {employees.map((emp) => (
                  <MenuItem
                    key={
                      emp.userId || emp.employeeId || emp._id || Math.random()
                    }
                    value={emp.userId || emp.employeeId || emp._id || ""}
                  >
                    {emp.name || emp.employeeName || "Unknown Employee"}
                    {emp.employeeId ? ` (${emp.employeeId})` : ""}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            {/* Leave Type */}
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Leave Type <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Select
                fullWidth
                size="small"
                {...register("leaveTypeId")}
                displayEmpty
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <span style={{ color: "var(--color-text-disabled)" }}>
                        -- Select Leave Type --
                      </span>
                    );
                  }
                  const type = leaveTypes.find(
                    (t) => t.leaveTypeId === selected,
                  );
                  return type ? `${type.name} (${type.code || "-"})` : selected;
                }}
                error={!!errors.leaveTypeId}
                helperText={errors.leaveTypeId?.message}
                disabled={loading}
              >
                <MenuItem value="" disabled>
                  -- Select Leave Type --
                </MenuItem>
                {leaveTypes.map((type) => (
                  <MenuItem key={type.leaveTypeId} value={type.leaveTypeId}>
                    {type.name} ({type.code || "-"})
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
                {...register("leaveCount")}
                error={!!errors.leaveCount}
                helperText={errors.leaveCount?.message}
                placeholder="Enter number of leaves"
                inputProps={{ min: 1 }}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={loading || isSubmitting}
              sx={{ minWidth: 140 }}
            >
              {loading || isSubmitting ? <ButtonShimmer width={110} height={14} radius={6} /> : "Assign Leave"}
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

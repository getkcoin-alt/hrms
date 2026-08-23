// components/ui/components/dialog/AddDesignationDialog.jsx
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Divider, InputLabel, MenuItem, FormControl, Select, FormHelperText } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import { useForm } from 'react-hook-form'; import { yupResolver } from '@hookform/resolvers/yup'; import * as yup from 'yup'; import { styled } from '@mui/material/styles'; import { TextField } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from '../../base/buttons';
import {designationService} from '../../../../api';
import {departmentService} from '../../../../api';
import { useEffect, useState } from 'react';
import { toastAPI } from "../../../../services/toastBridge";
import { filterActiveDepartments } from "../../../../utils/statusFilters";

// Custom TextField styling
const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": {
      color: "var(--color-neutral-200)",
      opacity: 1,
    },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "var(--color-border-strong)",
      borderWidth: "1px",
    },
    "&:hover fieldset": {
      borderColor: "var(--color-black)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "var(--color-primary)",
      borderWidth: "1px",
      boxShadow: "none",
    },
  },
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus":
    {
      WebkitTextFillColor: "var(--color-black)",
      WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
      transition: "background-color 5000s ease-in-out 0s",
    },
});

const schema = yup.object({
  designation: yup.string().required('Designation Name is required').min(2, 'Too short'),
  departmentId: yup.string().required('Department is required'),
  status: yup.string().required('Status is required').oneOf(['Active', 'Inactive']),
});

export default function AddDesignationDialog({ open, onClose, onSuccess }) {
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      designation: '',
      departmentId: '',
      status: 'Active',
    },
  });
  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  
  // Load all departments for dropdown
  useEffect(() => {
    if (open) {
      const fetchDepartments = async () => {
        setLoadingDepts(true);
        try {
          const res = await departmentService.getAllDepartments();
          if (res?.success) {
            setDepartments(filterActiveDepartments(res.data || []));
          }
        } catch (err) {
          toastAPI.error(err.response.data.message);
        } finally {
          setLoadingDepts(false);
        }
      };

      fetchDepartments();
    }
  }, [open]);

  const onSubmit = async (data) => {
    try {
      const response = await designationService.createDesignation(data);
      if (response?.success) {
        // alert('Designation added successfully!');
        reset();
        onSuccess?.();
        onClose();
      } else {
        // alert(response?.message || 'Failed to add designation');
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>Add Designation</Typography>
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 12, top: 12 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ pt: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Designation Name */}
            <Grid size ={{ xs:12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Designation Name <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder='Enter Designation Name'
                {...register('designation')}
                error={!!errors.designation}
                helperText={errors.designation?.message}
              />
            </Grid>

            {/* Department Dropdown */}
            <Grid size ={{ xs:12, md:6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Department <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.departmentId}>
                <Select
                  {...register('departmentId')}
                  disabled={loadingDepts}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: "var(--color-text-disabled)" }}>-- Select --</span>
                      );
                    }
                    return selected;
                  }}
                >
                  <MenuItem value="" disabled selected>
                    {loadingDepts ? 'Loading departments...' : '-- Select Department --'}
                  </MenuItem>
                  {departments.map((dept) => (
                    <MenuItem key={dept.departmentId} value={dept.departmentId}>
                      {dept.department} ({dept.code})
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.departmentId?.message}</FormHelperText>
              </FormControl>
            </Grid>

            {/* Status */}
            <Grid size ={{ xs:12, md:6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Status <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.status}>
                <Select
                  {...register('status')}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: "var(--color-text-disabled)" }}>-- Select --</span>
                      );
                    }
                    return selected;
                  }}
                >
                  <MenuItem value="" disabled selected>-- Select Status --</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
                <FormHelperText>{errors.status?.message}</FormHelperText>
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <PrimaryButton type="submit" sx={{ minWidth: 120 }}>
              Add Designation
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

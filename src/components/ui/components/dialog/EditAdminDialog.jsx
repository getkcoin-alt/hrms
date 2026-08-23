import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Divider, InputLabel } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import { useForm } from 'react-hook-form'; import { yupResolver } from '@hookform/resolvers/yup'; import * as yup from 'yup'; import { styled } from '@mui/material/styles'; import { TextField } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from '../../base/buttons';
import { isValidEmailStrict } from "../../../../utils/validation/email";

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
    firstName: yup.string().required('First Name is required').min(2, 'Too short'),
        lastName: yup.string().required('Last Name is required').min(2, 'Too short'),
    email: yup
      .string()
      .required('Email is required')
      .test('email-strict', 'Invalid email', (v) => isValidEmailStrict(v)),
});

export default function EditAdminDialog({ open, onClose, admin }) {
    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: yupResolver(schema),
        values: admin || {},
    });

    const onSubmit = () => {
        // console.log('Updated Admin:', data);
        // alert('Admin updated successfully!');
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Typography variant="h6" fontWeight={600}>Edit Admin</Typography>
                <IconButton onClick={onClose} sx={{ position: 'absolute', right: 12, top: 12 }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <Divider />

            <DialogContent sx={{ pt: 3 }}>
                <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              // textarea में Enter → new line
              if (!(e.target instanceof HTMLTextAreaElement)) {
                handleSubmit(onSubmit)(); // manually trigger
                e.preventDefault(); // double submit रोकने के लिए
              }
            }
          }}
        >
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                                First Name: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                fullWidth size="small"
                                label="First Name *"
                                {...register('firstName')}
                                error={!!errors.firstName}
                                helperText={errors.firstName?.message}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                                Last Name: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                fullWidth size="small"
                                label="Last Name *"
                                {...register('lastName')}
                                error={!!errors.lastName}
                                helperText={errors.lastName?.message}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                                Email: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                fullWidth size="small"
                                label="Email *"
                                type="email"
                                {...register('email')}
                                error={!!errors.email}
                                helperText={errors.email?.message}
                            />
                        </Grid>
                    </Grid>

                    <Box sx={{ mt: 4, textAlign: 'center' }}>
                        <PrimaryButton type="submit" sx={{ minWidth: 120 }}>
                            Update Admin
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

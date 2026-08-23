import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, Divider, InputLabel, Select, MenuItem } from "@mui/material";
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
    name: yup.string().required('Name is required').min(2, 'Too short'),
    email: yup
      .string()
      .required('Email is required')
      .test('email-strict', 'Invalid email', (v) => isValidEmailStrict(v)),
    password: yup
        .string()
        .required('Password is required')
        .min(8, 'Min 8 characters')
        .matches(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
            'Must contain uppercase, lowercase, number & special char'
        ),
    confirmPassword: yup
        .string()
        .required('Confirm password')
        .oneOf([yup.ref('password')], 'Passwords do not match'),
});

export default function EditLanguageDialog({ open, onClose }) {
    const { register, handleSubmit, formState: { errors }, reset } = useForm({
        resolver: yupResolver(schema),
    });

    const onSubmit = () => {
        // console.log('New Language:', data);
        // alert('Language added successfully!');
        reset();
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle>
                <Typography variant="h6" fontWeight={600}>Edit Language</Typography>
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
                        <Grid size={12}>
                            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                                Locale: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                fullWidth size="small"
                                label="Locale *"
                                placeholder="Enter Locale"
                                {...register('Locale')}
                                error={!!errors.Locale}
                                helperText={errors.Locale?.message}
                            />
                        </Grid>
                        <Grid size={12}>
                            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                                Language: <span style={{ color: 'var(--color-red-500-alt7)' }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                fullWidth size="small"
                                label="Language *"
                                type="text"
                                placeholder="Enter Language"
                                {...register('Language')}
                                error={!!errors.Language}
                                helperText={errors.Language?.message}
                            />
                        </Grid>
                        <Grid size={12}>
                            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Status</InputLabel>
                            <Select
                                fullWidth
                                size="small"
                                value=''
                                
                                sx={{
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-border-strong)' },
                                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-border-strong)' },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-primary)' },
                                }}
                            >
                                <MenuItem value="" disabled selected>--Select--</MenuItem>
                                <MenuItem value="Active">Active</MenuItem>
                                <MenuItem value="inactive">Inactive</MenuItem>
                            </Select>
                        </Grid>
                    </Grid>

                    <Box sx={{ mt: 4, textAlign: 'center' }}>
                        <PrimaryButton type="submit" sx={{ minWidth: 120 }}>
                            Update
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

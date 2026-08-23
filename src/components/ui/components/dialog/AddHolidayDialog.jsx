import { useCallback, useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Grid,
  Typography,
  InputLabel,
  Divider,
  IconButton,
  TextField,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import {
  PrimaryButton,
  ExportPdfButton,
} from "../../../../components/ui/base/buttons";
import { holidayService } from "../../../../api";
import { styled } from "@mui/material/styles";
import { toastAPI } from "../../../../services/toastBridge";
import { formatLocalISODate, toLocalDateOnly } from "../../../../utils/localDate";

const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "var(--color-border-strong)",
      borderWidth: "1px",
    },
    "&:hover fieldset": { borderColor: "var(--color-black)" },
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
  holidayName: yup.string().required("Holiday Name is required *"),
  date: yup.date().required("Date is required *").typeError("Invalid date *"),
  description: yup.string().optional(),
});

export default function AddHoliday({ open, holidayId, onClose, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const isEdit = !!holidayId;
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const fetchHolidayData = useCallback(
    async (id) => {
      setLoading(true);
      try {
        const res = await holidayService.getHolidayById(id);
        if (res?.success === true || res?.success === "true") {
          const holiday = res.data;
          setValue("holidayName", holiday.holidayName || "");
          setValue("date", holiday.date ? new Date(holiday.date) : null);
          setValue("description", holiday.description || "");
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
        onClose();
      } finally {
        setLoading(false);
      }
    },
    [setValue, onClose],
  );

  // ✅ Fetch holiday data when dialog opens with ID
  useEffect(() => {
    if (open && isEdit && holidayId) {
      fetchHolidayData(holidayId);
    } else if (open && !isEdit) {
      // Add mode - reset form
      reset({ holidayName: "", date: null, description: "" });
    }
  }, [open, holidayId, isEdit, setValue, reset, fetchHolidayData]);

  const onSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const payload = {
        holidayName: formData.holidayName,
        date: formatLocalISODate(formData.date),
        description: formData.description || "",
      };

      if (isEdit && holidayId) {
        await holidayService.updateHoliday(holidayId, payload);
      } else {
        await holidayService.createHoliday(payload);
      }

      if (onSuccess) {
        await onSuccess();
      }
      onClose();
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = (event, reason) => {
    if (reason !== "backdropClick") {
      onClose();
    }
  };

  if (!open) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          {isEdit ? "Edit Holiday" : "Add Holiday"}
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
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12 }} md={6}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Holiday Name{" "}
                  <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <CustomTextField
                  fullWidth
                  size="small"
                  placeholder="Enter Holiday"
                  {...register("holidayName")}
                  error={!!errors.holidayName}
                  helperText={errors.holidayName?.message}
                />
              </Grid>

              <Grid size={{ xs: 12 }} md={6}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Date{" "}
                  <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <Controller
                  name="date"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <DatePicker
                      value={value}
                      onChange={(newValue) => onChange(toLocalDateOnly(newValue))}
                      format="dd/MM/yyyy"
                      disablePast
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          size: "small",
                          error: !!errors.date,
                          helperText: errors.date?.message,
                        },
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Description
                </InputLabel>
                <CustomTextField
                  fullWidth
                  multiline
                  rows={4}
                  size="small"
                  placeholder="Enter Description"
                  {...register("description")}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 5, textAlign: "center" }}>
              <PrimaryButton
                type="submit"
                disabled={isSubmitting || loading}
                sx={{ mr: 2 }}
              >
                {isSubmitting
                  ? isEdit
                    ? "Updating..."
                    : "Adding..."
                  : isEdit
                    ? "Update Holiday"
                    : "Add Holiday"}
              </PrimaryButton>
              <ExportPdfButton type="button" onClick={onClose}>
                Cancel
              </ExportPdfButton>
            </Box>
          </Box>
        </LocalizationProvider>
      </DialogContent>
    </Dialog>
  );
}

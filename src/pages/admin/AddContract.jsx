import React, { useState, useEffect } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import {   Box, Grid, Typography, InputLabel, TextField, Select, MenuItem, FormControl, FormHelperText, Divider, styled } from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers";
import {
  PrimaryButton,
  ExportPdfButton,
  RedDeleteButton,
  PurpleTextButton,
} from "../../components/ui/base/buttons";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { toastAPI } from "../../services/toastBridge";
import ButtonShimmer from "../../components/common/shimmer/ButtonShimmer";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import { employeeService } from "../../api";
import allowanceService from "../../api/services/allowanceService";
import deductionService from "../../api/services/deductionService";
import AddAllowanceDialog from "../../components/ui/components/dialog/AddAllowanceDialog";
import AddDeductionDialog from "../../components/ui/components/dialog/AddDeductionDialog";
import { filterActiveEmployees } from "../../utils/statusFilters";

// ── Fixed Custom TextField ──
const CustomTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "var(--color-border-strong)", borderWidth: "1px" },
    "&:hover fieldset": { borderColor: "var(--color-black)" },
    "&.Mui-focused fieldset": { borderColor: "var(--color-primary)", boxShadow: "none" },
  },
  "& .MuiInputBase-input": {
    padding: "10px 14px",
    fontSize: "0.95rem",
    color: "var(--color-black)",
    backgroundColor: "var(--color-surface)",
    "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
  },
  "& input:-webkit-autofill": {
    WebkitTextFillColor: "var(--color-black)",
    WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
    "&:hover, &:focus, &:active": {
      WebkitTextFillColor: "var(--color-black)",
    },
  },
});

// ── Custom DatePicker (unchanged, already good) ──
const CustomDatePicker = styled(DatePicker)({
  "& .MuiInputBase-root": { backgroundColor: "var(--color-surface) !important" },
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
  },
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-border-strong) !important",
    borderWidth: "1px",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-border-strong) !important",
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-primary) !important",
    boxShadow: "none",
  },
  "& .MuiPaper-root": { backgroundColor: "var(--color-surface) !important" },
});

// ── Custom Select ──
const CustomSelect = styled(Select)({
  backgroundColor: "var(--color-surface)",
  "& .MuiSelect-select": {
    color: "var(--color-black)",
    padding: "8px 32px 8px 12px",
    minHeight: "20px",
    height: "auto",
    lineHeight: "1.4",
    fontSize: "0.95rem",
  },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-black)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-primary)",
    borderWidth: "1px",
  },
  "& .MuiSelect-icon": { color: "var(--color-primary)" },
});

const schema = yup.object({
  userId: yup.string(),
  basicSalary: yup
    .number()
    .required("Basic Salary is required")
    .positive("Must be positive")
    .typeError("Must be a number"),
  officeShift: yup.string().required("Office Shift is required"),
  effectiveFrom: yup
    .mixed()
    .required("Effective From is required")
    .test("valid-date", "Invalid date", (value) => Boolean(value) && dayjs(value).isValid())
    .test(
      "min-hiring-date",
      "Effective From must be same or after Date of Hiring",
      function (value) {
        const minEffectiveFromDate = this.options?.context?.minEffectiveFromDate;
        if (!minEffectiveFromDate || !value) return true;
        return !dayjs(value).isBefore(dayjs(minEffectiveFromDate), "day");
      },
    ),
  effectiveTo: yup
    .mixed()
    .nullable()
    .test("valid-date", "Invalid date", (value) => !value || dayjs(value).isValid())
    .test("after-effective-from", "Effective To must be after Effective From", function (value) {
      const from = this.parent?.effectiveFrom;
      if (!value || !from) return true;
      return dayjs(value).isAfter(dayjs(from), "day");
    }),
  contractType: yup.string().required("Contract Type is required"),
  allowances: yup.array().of(
    yup.object({
      allowanceId: yup.string().required("Allowance is required"),
      type: yup
        .string()
        .required("Type is required")
        .oneOf(["percentage", "flat"]),
      amount: yup
        .number()
        .required("Amount is required")
        .positive("Must be positive")
        .typeError("Must be a number")
        .min(0, "At least 0"),
    }),
  ),
  deductions: yup.array().of(
    yup.object({
      deductionId: yup.string().required("Deduction is required"),
      type: yup
        .string()
        .required("Type is required")
        .oneOf(["percentage", "flat"]),
      amount: yup
        .number()
        .required("Amount is required")
        .positive("Must be positive")
        .typeError("Must be a number")
        .min(0, "At least 0"),
    }),
  ),
});

export default function AddContract({
  onContractSubmit,
  isEmbedded = false,
  minEffectiveFromDate,
}) {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [allowancesList, setAllowancesList] = useState([]);
  const [deductionsList, setDeductionsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openAddAllowance, setOpenAddAllowance] = useState(false);
  const [openAddDeduction, setOpenAddDeduction] = useState(false);

  const resolver = React.useMemo(
    () => yupResolver(schema, { context: { minEffectiveFromDate } }),
    [minEffectiveFromDate],
  );

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver,
    mode: "onChange", // ← important
    reValidateMode: "onChange",
    defaultValues: {
      userId: "",
      basicSalary: "",
      officeShift: "morning",
      effectiveFrom: null,
      effectiveTo: null,
      contractType: "monthly",
      allowances: [],
      deductions: [],
    },
  });

  const effectiveFromValue = watch("effectiveFrom");
  const effectiveToValue = watch("effectiveTo");
  const minFromDayjs = React.useMemo(
    () => (minEffectiveFromDate ? dayjs(minEffectiveFromDate) : null),
    [minEffectiveFromDate],
  );
  const minToDayjs = React.useMemo(() => {
    if (!effectiveFromValue) return null;
    const from = dayjs(effectiveFromValue);
    return from.isValid() ? from.add(1, "day") : null;
  }, [effectiveFromValue]);

  useEffect(() => {
    if (!effectiveFromValue || !effectiveToValue) return;
    const from = dayjs(effectiveFromValue);
    const to = dayjs(effectiveToValue);
    if (!from.isValid() || !to.isValid()) return;
    if (!to.isAfter(from, "day")) {
      setValue("effectiveTo", null, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [effectiveFromValue, effectiveToValue, setValue]);

  const {
    fields: allowanceFields,
    append: appendAllowance,
    remove: removeAllowance,
  } = useFieldArray({ control, name: "allowances" });

  const {
    fields: deductionFields,
    append: appendDeduction,
    remove: removeDeduction,
  } = useFieldArray({ control, name: "deductions" });

  const fetchData = async () => {
    try {
      const [empRes, allRes, dedRes] = await Promise.all([
        employeeService.getAllEmployees({ limit: 200 }),
        allowanceService.getAllAllowances(),
        deductionService.getAllDeductions(),
      ]);
      setEmployees(filterActiveEmployees(empRes?.employeeData || empRes?.data || []));
      setAllowancesList(allRes?.data || allRes?.allowances || []);
      setDeductionsList(dedRes?.data || dedRes?.deductions || []);
    } catch (err) {
      toastAPI.error(err.response.data.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onFormSubmit = (data) => {
    // console.log("Form submitted → raw data:", data);

    const formatted = {
      userId: data.userId,
      basicSalary: Number(data.basicSalary),
      officeShift: data.officeShift,
      contractStart: dayjs(data.effectiveFrom).format("YYYY-MM-DD"),
      contractEnd: data.effectiveTo
        ? dayjs(data.effectiveTo).format("YYYY-MM-DD")
        : null,
      contractType: data.contractType,
      allowances: data.allowances.map((item) => ({
        allowanceId: item.allowanceId,
        type: item.type,
        amount: Number(item.amount),
      })),
      deductions: data.deductions.map((item) => ({
        deductionId: item.deductionId,
        type: item.type,
        amount: Number(item.amount),
      })),
    };

    // console.log("Sending this payload:", formatted);

    if (onContractSubmit) {
      onContractSubmit(formatted);
      return;
    }

    setLoading(true);
    employeeService
      .createContract(formatted)
      .then((res) => {
        if (res?.success) {
          toastAPI.success("Contract created!");
          navigate("/salary/contracts");
        } else {
          toastAPI.error("API returned unsuccessful response");
        }
      })
      .catch((err) => {
        toastAPI.error(err.response.data.message);
      })
      .finally(() => setLoading(false));
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        component="form"
        onSubmit={handleSubmit(onFormSubmit)}
        sx={{ mt: isEmbedded ? 0 : 4 }}
      >
        {!isEmbedded && (
          <Box sx={{ mb: 3 }}>
            {/* <GlobalBreadcrumb /> */}
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Add New Contract
            </Typography>
            <Divider />
          </Box>
        )}

        <Grid container spacing={3}>
          {/* Employee */}
          {!isEmbedded && (
            <Grid size={{ xs: 12, md: 4 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Employee <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth error={!!errors.userId}>
                <Controller
                  name="userId"
                  control={control}
                  render={({ field }) => (
                    <CustomSelect {...field} displayEmpty>
                      <MenuItem value="" disabled>
                        Select Employee
                      </MenuItem>
                      {employees.map((emp) => (
                        <MenuItem key={emp.userId} value={emp.userId}>
                          {emp.name} ({emp.employeeId}) - {emp.email}
                        </MenuItem>
                      ))}
                    </CustomSelect>
                  )}
                />
                <FormHelperText>{errors.userId?.message}</FormHelperText>
              </FormControl>
            </Grid>
          )}

          {/* Basic Salary */}
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Basic Salary <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <CustomTextField
              fullWidth
              size="small"
              type="number"
              {...register("basicSalary")}
              error={!!errors.basicSalary}
              helperText={errors.basicSalary?.message}
            />
          </Grid>

          {/* Office Shift */}
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Office Shift
            </InputLabel>
            <FormControl fullWidth>
              <Controller
                name="officeShift"
                control={control}
                render={({ field }) => (
                  <CustomSelect {...field}>
                    <MenuItem value="morning">Morning</MenuItem>
                    <MenuItem value="evening">Evening</MenuItem>
                    <MenuItem value="night">Night</MenuItem>
                  </CustomSelect>
                )}
              />
            </FormControl>
          </Grid>

          {/* Contract Type */}
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Contract Type
            </InputLabel>
            <FormControl fullWidth>
              <Controller
                name="contractType"
                control={control}
                render={({ field }) => (
                  <CustomSelect {...field}>
                    <MenuItem value="monthly">Monthly</MenuItem>
                    <MenuItem value="contractual">Contractual</MenuItem>
                  </CustomSelect>
                )}
              />
            </FormControl>
          </Grid>

          {/* Dates */}
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Effective From <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <Controller
              name="effectiveFrom"
              control={control}
              render={({ field }) => (
                <CustomDatePicker
                  {...field}
                  format="DD/MM/YYYY"
                  minDate={minFromDayjs || undefined}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      size: "small",
                      error: !!errors.effectiveFrom,
                      helperText: errors.effectiveFrom?.message,
                    },
                  }}
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Effective To
            </InputLabel>
            <Controller
              name="effectiveTo"
              control={control}
              render={({ field }) => (
                <CustomDatePicker
                  {...field}
                  format="DD/MM/YYYY"
                  minDate={minToDayjs || undefined}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      size: "small",
                      error: !!errors.effectiveTo,
                      helperText: errors.effectiveTo?.message,
                    },
                  }}
                />
              )}
            />
          </Grid>

          {/* Allowances */}
          <Grid size={{ xs: 12 }}>
            <Grid
              display="flex"
              justifyContent="space-between"
              alignItems="end"
            >
              <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2 }}>
                Allowances
              </Typography>

              <PurpleTextButton
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setOpenAddAllowance(true)}
              >
                Add New Allowance
              </PurpleTextButton>
            </Grid>
            <Divider sx={{ mb: 2 }} />
            {allowanceFields.map((field, index) => (
              <Grid
                container
                spacing={2}
                key={field.id}
                sx={{ mb: 2, alignItems: "flex-end" }}
              >
                <Grid size={{ xs: 6, md: 4 }}>
                  <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                    Allowance <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                  </InputLabel>
                  <FormControl
                    fullWidth
                    error={!!errors.allowances?.[index]?.allowanceId}
                  >
                    <Controller
                      name={`allowances.${index}.allowanceId`}
                      control={control}
                      render={({ field }) => (
                        <CustomSelect {...field} displayEmpty>
                          <MenuItem value="" disabled>
                            Select Allowance
                          </MenuItem>
                          {allowancesList.map((a) => (
                            <MenuItem key={a.id} value={a.allowanceId}>
                              {a.name}
                            </MenuItem>
                          ))}
                        </CustomSelect>
                      )}
                    />
                    <FormHelperText>
                      {errors.allowances?.[index]?.allowanceId?.message}
                    </FormHelperText>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 6, md: 4 }}>
                  <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                    Type <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                  </InputLabel>
                  <FormControl
                    fullWidth
                    error={!!errors.allowances?.[index]?.type}
                  >
                    <Controller
                      name={`allowances.${index}.type`}
                      control={control}
                      render={({ field }) => (
                        <CustomSelect {...field}>
                          <MenuItem value="percentage">Percentage</MenuItem>
                          <MenuItem value="flat">Flat</MenuItem>
                        </CustomSelect>
                      )}
                    />
                    <FormHelperText>
                      {errors.allowances?.[index]?.type?.message}
                    </FormHelperText>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 6, md: 3 }}>
                  <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                    Amount <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                  </InputLabel>
                  <CustomTextField
                    fullWidth
                    type="number"
                    {...register(`allowances.${index}.amount`)}
                    error={!!errors.allowances?.[index]?.amount}
                    helperText={errors.allowances?.[index]?.amount?.message}
                  />
                </Grid>

                <Grid size={{ xs: 6, md: 1 }}>
                  <RedDeleteButton onClick={() => removeAllowance(index)} />
                </Grid>
              </Grid>
            ))}

            <PrimaryButton
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() =>
                appendAllowance({ allowanceId: "", type: "flat", amount: "" })
              }
              sx={{ mb: 3 }}
            >
              Assign Allowance
            </PrimaryButton>
          </Grid>

          {/* Deductions – same pattern */}
          <Grid size={{ xs: 12 }}>
            <Grid
              display="flex"
              justifyContent="space-between"
              alignItems="end"
            >
              <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2 }}>
                Deductions
              </Typography>

              <PurpleTextButton
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setOpenAddDeduction(true)}
              >
                Add New Deduction
              </PurpleTextButton>
            </Grid>
            <Divider sx={{ mb: 2 }} />
            {deductionFields.map((field, index) => (
              <Grid
                container
                spacing={2}
                key={field.id}
                sx={{ mb: 2, alignItems: "flex-end" }}
              >
                <Grid size={{ xs: 6, md: 4 }}>
                  <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                    Deduction <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                  </InputLabel>
                  <FormControl
                    fullWidth
                    error={!!errors.deductions?.[index]?.deductionId}
                  >
                    <Controller
                      name={`deductions.${index}.deductionId`}
                      control={control}
                      render={({ field }) => (
                        <CustomSelect {...field} displayEmpty>
                          <MenuItem value="" disabled>
                            Select Deduction
                          </MenuItem>
                          {deductionsList.map((d) => (
                            <MenuItem key={d.id} value={d.deductionId}>
                              {d.name}
                            </MenuItem>
                          ))}
                        </CustomSelect>
                      )}
                    />
                    <FormHelperText>
                      {errors.deductions?.[index]?.deductionId?.message}
                    </FormHelperText>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 6, md: 4 }}>
                  <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                    Type <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                  </InputLabel>
                  <FormControl fullWidth>
                    <Controller
                      name={`deductions.${index}.type`}
                      control={control}
                      render={({ field }) => (
                        <CustomSelect {...field}>
                          <MenuItem value="percentage">Percentage</MenuItem>
                          <MenuItem value="flat">Flat</MenuItem>
                        </CustomSelect>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 6, md: 3 }}>
                  <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                    Amount <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                  </InputLabel>
                  <CustomTextField
                    fullWidth
                    type="number"
                    {...register(`deductions.${index}.amount`)}
                    error={!!errors.deductions?.[index]?.amount}
                    helperText={errors.deductions?.[index]?.amount?.message}
                  />
                </Grid>

                <Grid size={{ xs: 6, md: 1 }}>
                  <RedDeleteButton onClick={() => removeDeduction(index)} />
                </Grid>
              </Grid>
            ))}

            <PrimaryButton
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() =>
                appendDeduction({ deductionId: "", type: "flat", amount: "" })
              }
            >
              Assign Deduction
            </PrimaryButton>
          </Grid>
        </Grid>

        <Box sx={{ mt: 5, textAlign: "center" }}>
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? <ButtonShimmer width={100} height={14} radius={6} /> : "Add Contract"}
          </PrimaryButton>
          <ExportPdfButton
            component="button"
            onClick={() => (isEmbedded ? null : navigate(-1))}
            sx={{ ml: 2 }}
          >
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>

      {/* Dialogs */}
      <AddAllowanceDialog
        open={openAddAllowance}
        onClose={() => {
          setOpenAddAllowance(false);
        }}
        onSuccess={fetchData}
      />

      <AddDeductionDialog
        open={openAddDeduction}
        onClose={() => {
          setOpenAddDeduction(false);
        }}
        onSuccess={fetchData}
      />
    </LocalizationProvider>
  );
}

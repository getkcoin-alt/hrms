import React, { useState, useEffect } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form"; import { yupResolver } from "@hookform/resolvers/yup"; import * as yup from "yup"; import { Box, Grid, Typography, InputLabel, TextField, Select, MenuItem, FormControl, FormHelperText, Divider, styled } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers";
import {
  PrimaryButton,
  ExportPdfButton,
  RedDeleteButton,
} from "../../components/ui/base/buttons";
import dayjs from "dayjs";
import { toastAPI } from "../../services/toastBridge";
import { employeeService } from "../../api";
import allowanceService from "../../api/services/allowanceService";
import deductionService from "../../api/services/deductionService";
import FormShimmer from "../../components/common/shimmer/FormShimmer";
import ButtonShimmer from "../../components/common/shimmer/ButtonShimmer";

// ── Same Styling (Copy from AddContract) ──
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
});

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
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--color-primary) !important",
    boxShadow: "none",
  },
});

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
  basicSalary: yup
    .number()
    .required("Basic Salary is required")
    .positive("Must be positive")
    .typeError("Must be a number"),
  officeShift: yup.string().required("Office Shift is required"),
  effectiveFrom: yup
    .mixed()
    .required("Effective From is required")
    .test(
      "valid-date",
      "Invalid date",
      (value) => Boolean(value) && dayjs(value).isValid(),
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

export default function UpdateContract({
  userId,
  onContractSubmit,
  onClose,
  loading: parentLoading,
}) {
  const [allowancesList, setAllowancesList] = useState([]);
  const [deductionsList, setDeductionsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [_contractData, setContractData] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const effectiveFromValue = watch("effectiveFrom");
  const effectiveToValue = watch("effectiveTo");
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

  // ✅ WORKING - getContractById API Call
  useEffect(() => {
    const fetchContractData = async () => {
      if (!userId) {
        // console.log("❌ No userId:", userId);
        setFetching(false);
        return;
      }

      // console.log("🔍 Calling getContractById for userId:", userId);
      setFetching(true);

      try {
        // ✅ YOUR API CALL - getContractById
        const res = await employeeService.getContractById(userId);
        // console.log("📄 getContractById Response:", res);

        if (res?.success && res.data) {
          const data = res.data;
          // console.log("✅ Contract found:", data);
          setContractData(data);

          // ✅ PREFILL FORM WITH EXISTING DATA
          reset({
            basicSalary: data.basicSalary || "",
            officeShift: data.officeShift || "morning",
            effectiveFrom: data.contractStart
              ? dayjs(data.contractStart)
              : null,
            effectiveTo: data.contractEnd ? dayjs(data.contractEnd) : null,
            contractType: data.contractType || "monthly",
            // ✅ Existing arrays will auto-populate
            allowances: data.allowances || [],
            deductions: data.deductions || [],
          });
          // console.log("✅ Form reset with data");
        } else {
          // console.log("ℹ️ No contract found, blank form");
          // Reset to blank form for new contract
          reset({
            basicSalary: "",
            officeShift: "morning",
            effectiveFrom: null,
            effectiveTo: null,
            contractType: "monthly",
            allowances: [],
            deductions: [],
          });
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
        // Still show blank form
        reset({
          basicSalary: "",
          officeShift: "morning",
          effectiveFrom: null,
          effectiveTo: null,
          contractType: "monthly",
          allowances: [],
          deductions: [],
        });
      } finally {
        setFetching(false);
      }
    };

    fetchContractData();
  }, [userId, reset]); // ✅ Dependencies

  // ✅ FETCH DROPDOWNS
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allRes, dedRes] = await Promise.all([
          allowanceService.getAllAllowances(),
          deductionService.getAllDeductions(),
        ]);
        setAllowancesList(allRes?.data || allRes?.allowances || []);
        setDeductionsList(dedRes?.data || dedRes?.deductions || []);
      } catch (err) {
        toastAPI.error(err.response.data.message);
      }
    };
    fetchData();
  }, []);

  const onFormSubmit = async (data) => {
    setLoading(true);

    const formatted = {
      userId,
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

    try {
      // ✅ PASS TO PARENT - Don't call API here!
      if (onContractSubmit) {
        await onContractSubmit(formatted); // Parent handle karega
      } else {
        toastAPI.error("Submit handler not provided");
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Box
        sx={{
          p: 3,
        }}
      >
        <FormShimmer fields={9} columns={3} />
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box component="form" onSubmit={handleSubmit(onFormSubmit)}>
        <Grid container spacing={3}>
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
              Office Shift <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth error={!!errors.officeShift}>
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
              <FormHelperText>{errors.officeShift?.message}</FormHelperText>
            </FormControl>
          </Grid>

          {/* Contract Type */}
          <Grid size={{ xs: 12, md: 4 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Contract Type <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth error={!!errors.contractType}>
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
              <FormHelperText>{errors.contractType?.message}</FormHelperText>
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

          {/* ✅ ALLOWANCES SECTION - EXACT SAME AS ADD */}
          <Grid size={{ xs: 12 }}>
            {allowanceFields.length > 0 && (
              <>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2 }}>
                  Allowances
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </>
            )}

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
              Add Allowance
            </PrimaryButton>
          </Grid>

          {/* ✅ DEDUCTIONS SECTION - EXACT SAME AS ADD */}
          <Grid size={{ xs: 12 }}>
            {deductionFields.length > 0 && (
              <>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 2 }}>
                  Deductions
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </>
            )}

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
                  <FormControl
                    fullWidth
                    error={!!errors.deductions?.[index]?.type}
                  >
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
                    <FormHelperText>
                      {errors.deductions?.[index]?.type?.message}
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
              Add Deduction
            </PrimaryButton>
          </Grid>

        </Grid>

        <Box sx={{ mt: 5, textAlign: "center" }}>
          <PrimaryButton
            type="submit"
            disabled={loading || parentLoading || fetching}
            startIcon={loading ? <ButtonShimmer width={72} height={14} radius={6} /> : null}
          >
            {loading ? "Saving..." : "Update Contract"}
          </PrimaryButton>

          <ExportPdfButton
            type="button"
            onClick={onClose}
            sx={{ ml: 2 }}
            disabled={loading || parentLoading}
          >
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>
    </LocalizationProvider>
  );
}

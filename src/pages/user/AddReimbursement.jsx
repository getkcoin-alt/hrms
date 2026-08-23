import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  Box,
  Grid,
  TextField,
  Typography,
  InputLabel,
  styled,
} from "@mui/material";
import {
  PrimaryButton,
  ExportPdfButton,
} from "../../components/ui/base/buttons";
import { Link, useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import reimbursementService from "../../api/services/reimbursement.service"; // adjust path
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import {
  STRICT_UPLOAD_ALLOWED_MIME_TYPES,
  STRICT_UPLOAD_MAX_BYTES,
} from "../../utils/fileValidation";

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
});

const schema = yup.object({
  date: yup.string().required("Date is required *"),
  amount: yup
    .string()
    .required("Amount is required *")
    .matches(
      /^\d{1,10}(\.\d{1,2})?$/,
      "Invalid Amount *"
    ),
  remark: yup.string().required("Remark is required *"),
  bill: yup
    .mixed()
    .required("Please upload a bill *")
    .test("fileRequired", "Please upload a bill *", (value) =>
      Boolean(value?.length),
    )
    .test("fileType", "Only JPG, PNG, or PDF files are allowed", (value) => {
      const file = value?.[0];
      if (!file) return false;
      return STRICT_UPLOAD_ALLOWED_MIME_TYPES.includes(file.type);
    })
    .test("fileSize", "Max file size is 1MB", (value) => {
      const file = value?.[0];
      if (!file) return false;
      return file.size <= STRICT_UPLOAD_MAX_BYTES;
    }),
});

export default function AddReimbursement() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  // const [filePreview, setFilePreview] = useState(null);
  // const [fileType, setFileType] = useState(null);
  // const [showPreview, setShowPreview] = useState(false);

  const [filePreview, setFilePreview] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [fileName, setFileName] = useState("");

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onTouched",
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // setFileType(file.type);

    // const url = URL.createObjectURL(file);
    // setFilePreview(url);

    // setShowPreview(false); // 👈 important

    setFileType(file.type);
    setFileName(file.name);

    const url = URL.createObjectURL(file);
    setFilePreview(url);
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("date", data.date);
      formData.append("amount", data.amount);
      formData.append("remark", data.remark);

      // Assuming single file input — adjust if multiple
      if (data.bill && data.bill[0]) {
        formData.append("bill", data.bill[0]);
      }

      const response = await reimbursementService.createReimbursement(formData);

      if (response?.success) {
        reset();
        navigate("/reimbursement");
      }
    } catch (error) {
      console.error("Error submitting reimbursement:", error);
      // alert("Failed to submit reimbursement. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          mb: 3,
        }}
      >
        <Box>
          {/* <GlobalBreadcrumb /> */}
          <Typography variant="h6" fontWeight={600} color="text.primary">
            Add Reimbursement
          </Typography>
        </Box>
      </Box>

      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1 }}>
                Date{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  *
                </span>{" "}
              </InputLabel>
              <Controller
                name="date"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <DatePicker
                    value={value}
                    onChange={onChange}
                    format="dd/MM/yyyy"
                    disableFuture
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

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1 }}>
                Amount (₹){" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  *
                </span>{" "}
              </InputLabel>
              <CustomTextField
                fullWidth
                type="text"
                size="small"
                placeholder="Enter amount"
                {...register("amount")}
                error={!!errors.amount}
                helperText={errors.amount?.message}
                onInput={(e) => {
                  let value = e.target.value;

                  // 1. Allow only digits + dot
                  value = value.replace(/[^\d.]/g, "");

                  // 2. Allow only ONE dot
                  const firstDotIndex = value.indexOf(".");
                  if (firstDotIndex !== -1) {
                    const beforeDot = value.slice(0, firstDotIndex);
                    const afterDot = value.slice(firstDotIndex + 1).replace(/\./g, "");
                    value = beforeDot + "." + afterDot;
                  }

                  // 3. Split
                  let [integer = "", decimal = ""] = value.split(".");

                  // 4. Limit integer (10 digits)
                  integer = integer.slice(0, 10);

                  // 5. Limit decimal (2 digits)
                  decimal = decimal.slice(0, 2);

                  // 6. Rebuild (IMPORTANT: allow trailing dot)
                  if (value.includes(".")) {
                    e.target.value = `${integer}.${decimal}`;
                  } else {
                    e.target.value = integer;
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1 }}>
                Remark{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  *
                </span>{" "}
              </InputLabel>
              <CustomTextField
                fullWidth
                multiline
                rows={4}
                placeholder="Enter remark / purpose..."
                size="small"
                {...register("remark")}
                error={!!errors.remark}
                helperText={errors.remark?.message}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1 }}>
                Upload Bill{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>
                  *
                </span>{" "}
              </InputLabel>

              {/* <Box
                sx={{
                  border: "1px solid var(--color-border-strong)",
                  borderRadius: 999,
                  px: 2,
                  py: 1,
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                  cursor: "pointer",
                  minHeight: 44,
                }}
                onClick={() => document.getElementById("fileInput").click()}
              >
                {filePreview ? (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      background: "#1f2937",
                      color: "#fff",
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 999,
                      fontSize: 13,
                    }}
                  >
                    <span>{fileType?.includes("image") ? "🖼️" : "📄"}</span>

                    <Typography fontSize={13}>{fileName}</Typography>

                    <Box
                      sx={{ cursor: "pointer", fontWeight: "bold" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setFilePreview(null);
                        setFileType(null);
                        setFileName("");
                      }}
                    >
                      ✕
                    </Box>
                  </Box>
                )


                  : (
                    <Typography color="text.secondary" fontSize={14}>
                      Upload Bill...
                    </Typography>
                  )}
              </Box> */}

              <Box
                sx={{
                  border: "1px solid var(--color-border-strong)",
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  minHeight: 220,
                  "&:hover": {
                    borderColor: "var(--color-primary)",
                  },
                }}
                onClick={() => document.getElementById("fileInput").click()}
              >
                {filePreview ? (
                  // 🔥 IMAGE MODE
                  <Box
                    sx={{
                      width: 200,
                      height: 200,
                      borderRadius: 2,
                      overflow: "hidden",
                      border: "1px solid #ddd",
                      position: "relative",
                    }}
                  >
                    {/* ❌ TOP LEFT */}
                    <Box
                      sx={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "rgba(0,0,0,0.6)",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        cursor: "pointer",
                        zIndex: 2,
                        "&:hover": {
                          background: "rgba(0,0,0,0.8)",
                        },
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setFilePreview(null);
                        setFileType(null);
                        setFileName("");
                      }}
                    >
                      ✕
                    </Box>

                    {/* IMAGE */}
                    <img
                      src={filePreview}
                      alt="preview"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </Box>
                ) : (
                  // 🔥 EMPTY STATE
                  <Box textAlign="center">
                    <Typography fontSize={28}>📎</Typography>
                    <Typography color="text.secondary">
                      Click to upload bill
                    </Typography>
                  </Box>
                )}
              </Box>

              <input
                id="fileInput"
                type="file"
                style={{ display: "none" }}
                accept="application/pdf,image/png,image/jpeg"
                {...register("bill")}
                onChange={(e) => {
                  register("bill").onChange(e);
                  handleFileChange(e);
                }}
              />

              {/* <CustomTextField
                fullWidth
                type="file"
                size="small"
                {...register("bill")}
                error={!!errors.bill}
                helperText={errors.bill?.message}
                inputProps={{
                  accept: "application/pdf,image/png,image/jpeg",
                }}
              /> */}

              {/* {filePreview && (
                <Box mt={2} textAlign="right">
                  <PrimaryButton
                    type="button"
                    onClick={() => setShowPreview((prev) => !prev)}
                  >
                    {showPreview ? "Hide Preview" : "Preview"}
                  </PrimaryButton>
                </Box>
              )} */}


              {/* <CustomTextField
                fullWidth
                type="file"
                size="small"
                {...register("bill")}
                onChange={(e) => {
                  register("bill").onChange(e); // keep react-hook-form working
                  handleFileChange(e);
                }}
                error={!!errors.bill}
                helperText={errors.bill?.message}
                inputProps={{
                  accept: "application/pdf,image/png,image/jpeg",
                }}
              /> */}


              {/* {filePreview && showPreview && (
                <Box
                  sx={{
                    mt: 2,
                    border: "1px solid var(--color-border)",
                    borderRadius: 2,
                    p: 2,
                    textAlign: "center",
                    bgcolor: "#fafafa",
                  }}
                >
                  <Typography variant="subtitle2" mb={1}>
                    Preview
                  </Typography>

                  {fileType?.includes("image") ? (
                    <img
                      src={filePreview}
                      alt="preview"
                      style={{
                        maxWidth: "100%",
                        maxHeight: "300px",
                        borderRadius: 8,
                      }}
                    />
                  ) : fileType?.includes("pdf") ? (
                    <iframe
                      src={filePreview}
                      title="PDF Preview"
                      width="100%"
                      height="400px"
                      style={{ borderRadius: 8 }}
                    />
                  ) : (
                    <Typography>File preview not supported</Typography>
                  )}
                </Box>
              )} */}
            </Grid>
          </Grid>

          <Box sx={{ mt: 5, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={submitting}
              startIcon={<AddIcon />}
            >
              {submitting ? "Submitting..." : "Add Reimbursement"}
            </PrimaryButton>

            <ExportPdfButton
              component={Link}
              to="/reimbursement"
              sx={{ ml: 2 }}
            >
              Cancel
            </ExportPdfButton>
          </Box>
        </Box>
      </LocalizationProvider>
    </Box>
  );
}

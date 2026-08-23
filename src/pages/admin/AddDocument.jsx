import { useState, useEffect, useCallback } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Box,
  Grid,
  TextField,
  Typography,
  InputLabel,
  MenuItem,
  Select,
  FormControl,
  FormHelperText,
  IconButton,
  styled,
} from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { documentService } from "../../api";
import { toastAPI } from "../../services/toastBridge";
import { filterActiveEmployees } from "../../utils/statusFilters";
import { getStrictUploadValidationError } from "../../utils/fileValidation";
import {
  DOCUMENT_NAME_OPTIONS,
  DOCUMENT_NAME_OTHER_VALUE,
} from "../../constants/documentNames";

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

const buildSchema = (isEditMode) =>
  yup.object({
    userId: yup.string().required("Employee is required *"),
    documents: yup
      .array()
      .of(
        yup.object({
          documentName: yup.string().required("Document Name is required *"),
          customDocumentName: yup.string().when("documentName", {
            is: DOCUMENT_NAME_OTHER_VALUE,
            then: (s) =>
              s
                .trim()
                .max(60, "Maximum 60 characters allowed")
                .required("Document Name is required *"),
            otherwise: (s) => s.optional(),
          }),
          file: isEditMode
            ? yup.mixed().nullable()
            : yup.mixed().required("Document file is required *"),
        }),
      )
      .min(1, "At least one document is required"),
  });

export default function AddDocument() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [employees, setEmployees] = useState([]);
  // const [departments, setDepartments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(buildSchema(isEditMode)),
    mode: "onTouched",
    defaultValues: {
      userId: "",
      documents: [{ documentName: "", customDocumentName: "", file: null }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "documents",
  });
  const watchedDocs = watch("documents");

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [employeesRes] = await Promise.all([
        //departmentsRes
        documentService.getEmployeesForDocument(),
        // departmentService.getAllDepartments(),
      ]);
      // console.log(departmentsRes, 'ejnfk')
      if (employeesRes?.success) setEmployees(filterActiveEmployees(employeesRes.data || []));
      // if (departmentsRes?.success) setDepartments(departmentsRes.data || []);
    } catch (error) {
      console.error("Error fetching initial data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadDocumentForEdit = useCallback(async () => {
    setLoading(true);
    try {
      const doc = await documentService.getDocumentById(id);
      const payload = doc?.data ?? doc;
      if (payload) {
        const optionValues = new Set(DOCUMENT_NAME_OPTIONS.map((o) => o.value));
        const existingName = payload.documentName || "";
        const known = optionValues.has(existingName);
        reset({
          userId: payload.userId || "",
          documents: [
            {
              documentName: known ? existingName : DOCUMENT_NAME_OTHER_VALUE,
              customDocumentName: known ? "" : existingName,
              file: null,
            },
          ],
        });
      }
    } catch (error) {
      console.error("Failed to load document for edit:", error);
    } finally {
      setLoading(false);
    }
  }, [id, reset]);

  // Fetch initial data + load existing document if edit mode
  useEffect(() => {
    fetchInitialData();
    if (isEditMode) {
      loadDocumentForEdit();
    }
  }, [id, isEditMode, loadDocumentForEdit]);

  const handleFileChange = (docIndex, file) => {
    const error = getStrictUploadValidationError(file);
    if (error) {
      toastAPI.error(error);
      return;
    }
    setValue(`documents.${docIndex}.file`, file, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const onSubmit = async (data) => {
    // In edit mode, file is optional → only append if new file selected
    setUploading(true);
    try {
      const docs = (data?.documents || [])
        .map((d) => {
          const resolvedName =
            d.documentName === DOCUMENT_NAME_OTHER_VALUE
              ? (d.customDocumentName || "").trim()
              : d.documentName;
          return { documentName: resolvedName, file: d.file || null };
        })
        .filter((d) => !!d.documentName);

      const docsToSend = isEditMode ? docs.slice(0, 1) : docs;

      const formData = new FormData();
      formData.append("userId", data.userId);

      docsToSend.forEach((d) => {
        formData.append("documentName", d.documentName);
        if (d.file) formData.append("file", d.file);
      });

      if (isEditMode) {
        await documentService.updateDocument(id, formData);
        // alert("Document updated successfully!");
      } else {
        await documentService.uploadDocument(formData);
        // alert("Document added successfully!");
      }

      navigate("/documents");
    } catch (error) {
      console.error("Save failed:", error);
      // alert("Failed to save document. Please try again.");
    } finally {
      setUploading(false);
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
            {isEditMode ? "Edit Document" : "Add Document"}
          </Typography>
        </Box>
      </Box>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          {/* Employee */}
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Employee{" "}
              <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>

            <FormControl fullWidth size="small" error={!!errors.userId}>
              <Select
                displayEmpty // ← Must have
                {...register("userId")}
                sx={{
                  backgroundColor: "var(--color-surface)",
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "var(--color-border-strong)",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "var(--color-black)",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "var(--color-primary)",
                  },
                }}
                renderValue={(selected) => {
                  if (!selected || selected === "") {
                    return (
                      <span
                        style={{
                          color: "var(--color-text-disabled)",
                          opacity: 0.7,
                        }}
                      >
                        -- Select Employee --
                      </span>
                    );
                  }
                  // Show selected employee name
                  const selectedEmp = employees.find(
                    (emp) => emp.userId === selected,
                  );
                  return selectedEmp
                    ? selectedEmp.label || selectedEmp.name
                    : selected;
                }}
              >
                <MenuItem value="" disabled>
                  -- Select Employee --
                </MenuItem>

                {employees.map((emp) => (
                  <MenuItem key={emp.userId} value={emp.userId}>
                    {emp.label || emp.name}
                  </MenuItem>
                ))}
              </Select>

              {errors.userId && (
                <FormHelperText error>{errors.userId.message}</FormHelperText>
              )}
            </FormControl>
          </Grid>

          {/* Department */}
          {/* <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>Department</InputLabel>
            <Select
            displayEmpty
              fullWidth
              size="small"
              sx={{
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
                "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-primary)" },
              }}
            >
              <MenuItem value="" disabled selected>
                --Select Department--
              </MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept.departmentId} value={dept.departmentId}>
                  {dept.department}
                </MenuItem>
              ))}
            </Select>
          </Grid> */}

          {/* Document Type */}
          {/* <Grid size={{ xs: 12, sm: 12, md: 6 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
              Document Type <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
            </InputLabel>
            <FormControl fullWidth size="small" error={!!errors.documentType}>
              <Select
              displayEmpty
                {...register("documentType")}
                sx={{
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border-strong)" },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-primary)" },
                }}
              >
                <MenuItem value="" disabled selected>
                  --Select Type--
                </MenuItem>
                <MenuItem value="PDF">PDF</MenuItem>
                <MenuItem value="DOC">DOC</MenuItem>
                <MenuItem value="DOCX">DOCX</MenuItem>
              </Select>
            </FormControl>
          </Grid> */}

          {fields.map((field, index) => {
            const docNameReg = register(`documents.${index}.documentName`);
            const docName = watchedDocs?.[index]?.documentName;
            const file = watchedDocs?.[index]?.file;
            const rowErrors = errors?.documents?.[index] || {};

            return (
              <Grid key={field.id} size={{ xs: 12 }}>
                <Box
                  sx={{
                    position: "relative",
                    backgroundColor: "var(--color-surface)",
                  }}
                >
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                        Document Name{" "}
                        <span style={{ color: "var(--color-red-500-alt7)" }}>
                          *
                        </span>
                      </InputLabel>
                      <CustomTextField
                        select
                        fullWidth
                        size="small"
                        SelectProps={{ displayEmpty: true }}
                        {...docNameReg}
                        value={docName || ""}
                        error={!!rowErrors?.documentName}
                        helperText={rowErrors?.documentName?.message}
                        onChange={(e) => {
                          docNameReg.onChange(e);
                          if (e.target.value !== DOCUMENT_NAME_OTHER_VALUE) {
                            setValue(
                              `documents.${index}.customDocumentName`,
                              "",
                            );
                          }
                        }}
                      >
                        <MenuItem value="" disabled>
                          -- Select Document --
                        </MenuItem>
                        {DOCUMENT_NAME_OPTIONS.map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </MenuItem>
                        ))}
                      </CustomTextField>

                      {docName === DOCUMENT_NAME_OTHER_VALUE ? (
                        <Box sx={{ mt: 1.5 }}>
                          <CustomTextField
                            fullWidth
                            placeholder="Enter document name"
                            size="small"
                            {...register(
                              `documents.${index}.customDocumentName`,
                            )}
                            error={!!rowErrors?.customDocumentName}
                            helperText={rowErrors?.customDocumentName?.message}
                          />
                        </Box>
                      ) : null}
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                      <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={1}
                      >
                        <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                          Upload Document{" "}
                          {!isEditMode ? (
                            <span
                              style={{ color: "var(--color-red-500-alt7)" }}
                            >
                              *
                            </span>
                          ) : (
                            <span
                              style={{ color: "var(--color-text-tertiary)" }}
                            >
                              (leave empty to keep existing)
                            </span>
                          )}
                        </InputLabel>

                        {!isEditMode && fields.length > 1 && index !== 0 ? (
                          <IconButton
                            size="small"
                            onClick={() => remove(index)}
                            sx={{
                              top: 0,
                              right: 0,
                              color: "var(--color-red-500-alt7)",
                              cursor: "pointer",
                              fontSize: "12px",
                            }}
                            aria-label="Remove document"
                          >
                            ❌
                          </IconButton>
                        ) : null}
                      </Box>

                      <Box
                        sx={{
                          backgroundColor: "var(--color-surface)",
                          borderRadius: 0.5,
                          border: "1px solid var(--color-border-strong)",
                          "&:hover": {
                            border: "1px solid var(--color-black)",
                          },
                          "&.Mui-focused": {
                            border: "1px solid var(--color-primary)",
                          },
                          py: 0.3,
                          px: 0.5,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          flexWrap: "wrap",
                        }}
                      >
                        <PrimaryButton component="label" size="small">
                          {file ? "Change File" : "Select File"}
                          <input
                            hidden
                            type="file"
                            accept="application/pdf,image/png,image/jpeg"
                            onChange={(e) => {
                              const picked = e.target.files?.[0];
                              e.target.value = "";
                              if (!picked) return;
                              handleFileChange(index, picked);
                            }}
                          />
                        </PrimaryButton>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ wordBreak: "break-word" }}
                        >
                          {file?.name ||
                            (isEditMode ? "Existing file" : "No file selected")}
                        </Typography>

                        {file ? (
                          <PrimaryButton
                            size="small"
                            variant="outlined"
                            onClick={() =>
                              setValue(`documents.${index}.file`, null, {
                                shouldDirty: true,
                                shouldValidate: true,
                              })
                            }
                          >
                            Remove
                          </PrimaryButton>
                        ) : null}
                      </Box>

                      {rowErrors?.file?.message ? (
                        <Typography
                          variant="caption"
                          sx={{ color: "var(--color-red-500-alt7)", mt: 0.5 }}
                        >
                          {rowErrors.file.message}
                        </Typography>
                      ) : null}
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            );
          })}

          {!isEditMode ? (
            <Grid size={{ xs: 12 }}>
              <PrimaryButton
                type="button"
                variant="outlined"
                onClick={() =>
                  append({
                    documentName: "",
                    customDocumentName: "",
                    file: null,
                  })
                }
              >
                Add More
              </PrimaryButton>
            </Grid>
          ) : null}
        </Grid>

        {/* Submit Buttons */}
        <Box sx={{ mt: 5, textAlign: "center" }}>
          <PrimaryButton
            type="submit"
            disabled={uploading || loading}
            startIcon={
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <AddIcon />
              </Box>
            }
          >
            {uploading
              ? "Saving..."
              : isEditMode
                ? "Update Document"
                : "Add Document"}
          </PrimaryButton>
          <ExportPdfButton component={Link} to="/documents" sx={{ ml: 1 }}>
            Cancel
          </ExportPdfButton>
        </Box>
      </Box>
    </Box>
  );
}

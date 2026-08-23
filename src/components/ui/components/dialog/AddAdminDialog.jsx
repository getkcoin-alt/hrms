import React, { useState, useEffect, useCallback } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box, Grid, InputLabel, Divider, TextField, Select, MenuItem, FormControl, FormHelperText } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import InputAdornment from "@mui/material/InputAdornment";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { styled } from "@mui/material/styles";
import { PrimaryButton, ExportPdfButton } from "../../base/buttons";
import { adminService, companyService } from "../../../../api";
import { toastAPI } from "../../../../services/toastBridge";
import ButtonShimmer from "../../../common/shimmer/ButtonShimmer";
import { isValidEmailStrict } from "../../../../utils/validation/email";
import SquareImagePickerDialog from "../../../common/SquareImagePickerDialog";
import { getErrorMessage, safeArray } from "../../../../utils/apiGuards";
import { uniqueByKeys } from "../../../../utils/statusFilters";

const CustomTextField = styled(TextField)({
  "& .MuiInputBase-input": {
    color: "var(--color-black) !important",
    backgroundColor: "var(--color-surface) !important",
    "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "var(--color-border-strong)", borderWidth: "1px" },
    "&:hover fieldset": { borderColor: "var(--color-black)" },
    "&.Mui-focused fieldset": {
      borderColor: "var(--color-primary)",
      borderWidth: "1px",
      boxShadow: "none",
    },
  },
});

const schema = yup.object({
  firstName: yup.string().required("First Name is required").min(2),
  lastName: yup.string().required("Last Name is required").min(2),
  email: yup
    .string()
    .required("Email is required")
    .test("email-strict", "Invalid email", (v) => isValidEmailStrict(v)),
  phone: yup
    .string()
    .matches(/^[6-9]\d{9}$/, "Phone must be 10 digits starting with 6-9 *")
    .required("Phone is required *"),
  password: yup.string().when("$isEdit", {
    is: false,
    then: (s) =>
      s
        .required("Password required")
        .min(8)
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
          "Must contain uppercase, lowercase, number & special char",
        ),
  }),
  confirmPassword: yup.string().when("password", {
    is: (val) => !!val,
    then: (s) =>
      s
        .required("Confirm password")
        .oneOf([yup.ref("password")], "Passwords do not match"),
  }),
  companyName: yup.string().required("Company name is required"), // will be sent to backend
  profile: yup.mixed().nullable(),
  role: yup.string().required("Role is required"),
});

export default function AddAdminDialog({ open, onClose, adminId, onSuccess }) {
  const isEdit = !!adminId;
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [preview, setPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    context: { isEdit },
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      companyId: "",
      companyName: "",
      profile: null,
      role: "",
    },
  });

  // Fetch all companies
  useEffect(() => {
    const fetchAllCompanies = async () => {
      try {
        // Get first page
        const firstResponse =
          await companyService.getCompaniesPaginated({
            page: 1,
            limit: 10,
          });

        console.log("First companies response:", firstResponse);

        if (!firstResponse?.success) {
          setCompanies([]);
          return;
        }

        // First 10 companies
        let allCompanies = [
          ...(firstResponse.data || []),
        ];

        // Backend tells us how many pages exist
        const totalPages =
          firstResponse.totalPages || 1;

        console.log("Total pages:", totalPages);

        // Fetch remaining pages
        const requests = [];

        for (let page = 2; page <= totalPages; page++) {
          requests.push(
            companyService.getCompaniesPaginated({
              page,
              limit: 10,
            })
          );
        }

        // Fetch all remaining pages
        const responses = await Promise.all(requests);

        // Combine all pages
        responses.forEach((response) => {
          if (
            response?.success &&
            Array.isArray(response.data)
          ) {
            allCompanies = [
              ...allCompanies,
              ...response.data,
            ];
          }
        });

        // Remove duplicates
        const uniqueCompanies = uniqueByKeys(
          allCompanies,
          [
            "companyId",
            "companyName",
            "email",
          ]
        );

        console.log(
          "Total companies fetched:",
          uniqueCompanies.length
        );

        setCompanies(uniqueCompanies);
      } catch (err) {
        console.error(
          "Failed to load companies:",
          err
        );

        setCompanies([]);

        toastAPI.error(
          getErrorMessage(
            err,
            "Failed to load companies"
          )
        );
      }
    };

    fetchAllCompanies();
  }, []);
  // useEffect(() => {
  //   const fetchCompanies = async () => {
  //     try {
  //       // const res = await companyService.getCompanies();
  //       const res = await companyService.getCompanies({
  //         page: 1,
  //         limit: 1000,
  //       });
  //       console.log("Companies:", res);
  //       console.log("Count:", res.data?.length);
  //       if (res?.success && Array.isArray(res.data)) {
  //         setCompanies(
  //           uniqueByKeys(safeArray(res.data), [
  //             "companyId",
  //             "companyName",
  //             "email",
  //           ]),
  //         );
  //       } else {
  //         setCompanies([]);
  //       }
  //     } catch (err) {
  //       console.error("Failed to load companies:", err);
  //       setCompanies([]);
  //       toastAPI.error(getErrorMessage(err, "Failed to load companies"));
  //     }
  //   };
  //   fetchCompanies();
  // }, []);

  // For EDIT mode: Fetch single admin data
  useEffect(() => {
    if (!open || !isEdit || !adminId) {
      reset({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        companyName: "",
        password: "",
        confirmPassword: "",
        role: "",
      });
      setPreview(null);
      return;
    }

    const fetchAdmin = async () => {
      try {
        const res = await adminService.getAdminById(adminId);
        if (res?.success && res.admin) {
          const admin = res.admin;

          reset({
            firstName: admin?.firstName || "",
            lastName: admin?.lastName || "",
            email: admin?.email || "",
            phone: admin?.phoneNumber || "",
            companyName: admin?.companyName,
            password: "",
            confirmPassword: "",
            role: admin?.role || "",

          });

          if (admin?.profilePhoto) {
            setPreview(admin.profilePhoto);
          }
        }
      } catch (err) {
        console.error("Failed to fetch admin:", err);
      }
    };

    fetchAdmin();
  }, [open, isEdit, adminId, reset]);

  const handleImagePicked = useCallback(
    ({ file, previewUrl }) => {
      if (!file) return;
      setPreview(previewUrl);
      setValue("profile", file, { shouldValidate: true, shouldDirty: true });
    },
    [setValue],
  );

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();

      formData.append("firstName", data.firstName);
      formData.append("lastName", data.lastName);
      formData.append("email", data.email);
      formData.append("phoneNumber", data.phone);
      formData.append("companyName", data.companyName || "");
      formData.append("role", data.role);

      if (!isEdit) {
        formData.append("password", data.password);
        formData.append("confirmPassword", data.confirmPassword);
      }

      // Better file append logic – no instanceof dependency
      if (data.profile) {
        // Check if it has name/size/type → likely a File
        if (data.profile.name && data.profile.size && data.profile.type) {
          formData.append("profilePhoto", data.profile);
          // console.log("File appended successfully:", data.profile.name);
        } else {
          // console.warn(
          //   "Profile exists but not a valid File object:",
          //   data.profile,
          // );
        }
      } else {
        // console.log("No profile file selected");
      }

      // Debug: see everything being sent
      // console.log("FormData contents:");
      for (let [key] of formData.entries()) {
        if (key === "profile") {
          // console.log(
          //   `${key}: [File] ${value.name || "unnamed"} (${value.size || "?"} bytes)`,
          // );
        } else {
          // console.log(`${key}: ${value}`);
        }
      }

      let response;
      if (isEdit) {
        response = await adminService.updateAdmin(adminId, formData);
      } else {
        response = await adminService.createAdmin(formData);
      }

      if (response?.success) {
        reset({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          companyName: "",
          password: "",
          confirmPassword: "",
        });
        setPreview(null);
        onClose();
        onSuccess?.();
      } else {
        console.error("API failed:", response);
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  // ... rest of return JSX same ...

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          {isEdit ? "Edit Admin" : "Add New Admin"}
        </Typography>
        <IconButton
          onClick={() => {
            onClose();
            reset({
              firstName: "",
              lastName: "",
              email: "",
              phone: "",
              companyName: "",
              password: "",
              confirmPassword: "",
            });
          }}
          sx={{ position: "absolute", right: 16, top: 16 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 4 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Company Selection */}
            <Grid size={{ xs: 12, md: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Company <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth error={!!errors.companyName}>
                <Select
                  value={watch("companyName") || ""}
                  onChange={(e) => {
                    setValue("companyName", e.target.value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                  size="small"
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: "var(--color-text-disabled)" }}>Select Company</span>
                      );
                    }
                    return selected;
                  }}
                >
                  <MenuItem value="" disabled>
                    Select Company
                  </MenuItem>
                  {companies.map((comp) => (
                    <MenuItem
                      key={comp.companyName || comp._id}
                      value={comp.companyName || comp.name}
                    >
                      {comp.companyName || comp.name || "Unnamed Company"}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText error>
                  {errors.companyName?.message}
                </FormHelperText>
              </FormControl>
              {/* Hidden input for registration & form value */}
              <input type="hidden" {...register("companyName")} />
            </Grid>

            {/* First Name */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                First Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                {...register("firstName")}
                error={!!errors.firstName}
                helperText={errors.firstName?.message}
              />
            </Grid>

            {/* Last Name */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Last Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                {...register("lastName")}
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
              />
            </Grid>

            {/* Email */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Email <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                type="email"
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>

            {/* Phone */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Phone <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                type="phone"
                {...register("phone")}
                error={!!errors.phone}
                helperText={errors.phone?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Role <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>

              <FormControl fullWidth error={!!errors.role}>
                <Select
                  value={watch("role") || ""}
                  onChange={(e) =>
                    setValue("role", e.target.value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                  size="small"
                  displayEmpty
                  renderValue={(selected) =>
                    selected ? (
                      selected
                    ) : (
                      <span style={{ color: "var(--color-text-disabled)" }}>
                        Select Role
                      </span>
                    )
                  }
                >
                  <MenuItem value="" disabled>
                    Select Role
                  </MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="device">Device</MenuItem>
                </Select>

                <FormHelperText>{errors.role?.message}</FormHelperText>
              </FormControl>

              <input type="hidden" {...register("role")} />
            </Grid>

            {!isEdit && (
              <>
                <Grid size={{ xs: 12, md: 6 }}>
                  <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                    Password <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                  </InputLabel>
                  <CustomTextField
                    fullWidth
                    size="small"
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    // Add this:
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            size="small"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                    Confirm Password <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                  </InputLabel>
                  <CustomTextField
                    fullWidth
                    size="small"
                    type={showConfirmPassword ? "text" : "password"}
                    {...register("confirmPassword")}
                    error={!!errors.confirmPassword}
                    helperText={errors.confirmPassword?.message}
                    // Add this:
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            edge="end"
                            size="small"
                          >
                            {showConfirmPassword ? (
                              <VisibilityOff />
                            ) : (
                              <Visibility />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </>
            )}

            {/* Profile Photo */}
            <Grid size={{ xs: 12 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Profile Photo
              </InputLabel>
              <Box
                sx={{
                  bgcolor: "#f4f4f4",
                  border: "2px dashed var(--color-neutral-200-alt7)",
                  borderRadius: 2,
                  p: 3,
                  textAlign: "center",
                  cursor: "pointer",
                }}
                onClick={() => setImagePickerOpen(true)}
              >
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    style={{
                      width: 40,
                      height: 40,
                      objectFit: "cover",
                      borderRadius: "50%",
                      display: "inline-block",
                    }}
                  />
                ) : (
                  <Typography>Click to upload (optional)</Typography>
                )}
              </Box>
              {errors.profile && (
                <FormHelperText error>{errors.profile?.message}</FormHelperText>
              )}
            </Grid>
          </Grid>

          <SquareImagePickerDialog
            open={imagePickerOpen}
            onClose={() => setImagePickerOpen(false)}
            enableCamera
            cropShape="round"
            onPick={({ file, previewUrl }) => {
              handleImagePicked({ file, previewUrl });
              setImagePickerOpen(false);
            }}
          />

          <Box sx={{ mt: 5, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={loading}
              sx={{ minWidth: 140 }}
            >
              {loading ? <ButtonShimmer width={120} height={14} radius={6} /> : isEdit ? "Update Admin" : "Add Admin"}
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

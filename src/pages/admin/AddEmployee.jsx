// // src/pages/admin/Employee/AddEmployee.jsx - COMPLETE VERSION
// import { useForm, Controller } from "react-hook-form";
// import { yupResolver } from "@hookform/resolvers/yup";
// import * as yup from "yup";
// import { isValidEmailStrict } from "../../utils/validation/email";
// import { DatePicker } from "@mui/x-date-pickers/DatePicker";
// import {
//   Box,
//   Grid,
//   TextField,
//   Typography,
//   InputLabel,
//   Stack,
//   styled,
//   Select,
//   MenuItem,
//   FormControl,
//   FormHelperText,
//   Avatar,
//   IconButton,
//   Divider,
//   InputAdornment,
//   IconButton as MuiIconButton,
//   Tooltip,
//   CircularProgress,
// } from "@mui/material";
// import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
// import {
//   ExportPdfButton,
//   PrimaryButton,
// } from "../../components/ui/base/buttons";
// import { Link, useNavigate, useParams } from "react-router-dom";
// import AddIcon from "@mui/icons-material/Add";
// import EditIcon from "@mui/icons-material/Edit";
// import { Upload, Person, Visibility, VisibilityOff } from "@mui/icons-material";
// import { useEffect, useState, useRef, useCallback } from "react";
// import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
// import {
//   employeeService,
//   departmentService,
//   designationService,
// } from "../../api";
// import PersonIcon from "@mui/icons-material/Person";
// import { toastAPI } from "../../services/toastBridge";
// import {
//   filterActiveDepartments,
//   filterActiveDesignations,
// } from "../../utils/statusFilters";
// // Add these imports at top
// import Dialog from "@mui/material/Dialog";
// import DialogContent from "@mui/material/DialogContent";
// import DialogActions from "@mui/material/DialogActions";
// import Button from "@mui/material/Button";
// import AddContractOffcanvas from "../../components/ui/components/offcanvas/AddContractOffcanvas";
// import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
// import { LocalizationProvider } from "@mui/x-date-pickers";
// import SquareImagePickerDialog from "../../components/common/SquareImagePickerDialog";
// import { formatLocalISODate, toLocalDateOnly } from "../../utils/localDate";
// import { getErrorMessage, safeArray } from "../../utils/apiGuards";

// const CustomTextField = styled(TextField)({
//   "& .MuiInputBase-input": {
//     color: "var(--color-black) !important",
//     backgroundColor: "var(--color-surface) !important",
//     "&::placeholder": { color: "var(--color-neutral-200)", opacity: 1 },
//   },
//   "& .MuiOutlinedInput-root": {
//     "& fieldset": {
//       borderColor: "var(--color-border-strong)",
//       borderWidth: "1px",
//     },
//     "&:hover fieldset": { borderColor: "var(--color-black)" },
//     "&.Mui-focused fieldset": {
//       borderColor: "var(--color-primary)",
//       boxShadow: "none",
//     },
//   },
// });

// export default function AddEmployee() {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const isEditMode = !!id;

//   // ✅ Dynamic validation - Password optional for UPDATE
//   const schema = yup.object({
//     firstName: yup
//       .string()
//       .min(3, "First Name must be at least 3 characters *")
//       .required("First Name is required *")
//       .transform(
//         (value) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase(),
//       ),
//     lastName: yup
//       .string()
//       .min(3, "Last Name must be at least 3 characters *")
//       .required("Last Name is required *")
//       .transform(
//         (value) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase(),
//       ),
//     designationId: yup.string().required("Designation is required *"),
//     departmentId: yup.string().required("Department is required *"),
//     phoneNumber: yup
//       .string()
//       .max(10, "Phone must be exactly 10 digits *")
//       .matches(/^[6-9]\d{9}$/, "Phone must be 10 digits starting with 6-9 *")
//       .required("Phone is required *"),
//     email: yup
//       .string()
//       .test("email-strict", "Invalid email address *", (v) =>
//         isValidEmailStrict(v),
//       )
//       .required("Email is required *"),
//     status: yup
//       .string()
//       .required("Status is required *")
//       .oneOf(["Active", "Inactive"]),
//     dateOfHiring: yup
//       .date()
//       .required("Date of Hiring is required *")
//       .typeError("Invalid date *")
//       .test(
//         "hiring-after-dob",
//         "Date of Hiring must be after Date of Birth *",
//         function (value) {
//           const dob = this.parent?.dateOfBirth;
//           if (!value || !dob) return true;

//           const hiringDateOnly = new Date(
//             value.getFullYear(),
//             value.getMonth(),
//             value.getDate(),
//           );
//           const dobDateOnly = new Date(
//             dob.getFullYear(),
//             dob.getMonth(),
//             dob.getDate(),
//           );

//           return hiringDateOnly.getTime() > dobDateOnly.getTime();
//         },
//       ),
//     dateOfBirth: yup
//       .date()
//       .required("Date of Birth is required *")
//       .typeError("Invalid date *"),
//     gender: yup.string().required("Gender is required *"),
//     religion: yup.string().required("Religion is required *"),
//     maritalStatus: yup.string().required("Marital Status is required *"),
//     password: isEditMode
//       ? yup.string().nullable().optional() // edit mode: no validation
//       : yup
//         .string()
//         .required("Password is required *")
//         .min(6, "Password must be at least 6 characters *"),
//     image: yup.mixed().nullable().optional(),
//   });

//   const [imagePreview, setImagePreview] = useState(null);
//   const [selectedImageFile, setSelectedImageFile] = useState(null);
//   const [employeeData, setEmployeeData] = useState(null);
//   const [showPassword, setShowPassword] = useState(false); // ✅ Password toggle

//   const [imagePickerOpen, setImagePickerOpen] = useState(false);
//   const [departments, setDepartments] = useState([]);
//   const [designations, setDesignations] = useState([]);
//   const [loadingDepts, setLoadingDepts] = useState(true);
//   const [loadingDesigs, setLoadingDesigs] = useState(false);

//   const [contractOpen, setContractOpen] = useState(false);
//   const [pendingPayload, setPendingPayload] = useState(null);
//   const [progressOpen, setProgressOpen] = useState(false);
//   const [progressStep, setProgressStep] = useState(""); // 'adding' | 'contract' | 'done'
//   const [_createdEmployeeId, setCreatedEmployeeId] = useState(null);
//   const [limitModal, setLimitModal] = useState({ open: false, message: "" });

//   const genderOptions = [
//     { value: "male", label: "Male" },
//     { value: "female", label: "Female" },
//     { value: "other", label: "Other" },
//   ];

//   const religionOptions = [
//     { value: "hindu", label: "Hindu" },
//     { value: "muslim", label: "Muslim" },
//     { value: "sikh", label: "Sikh" },
//     { value: "christian", label: "Christian" },
//     { value: "other", label: "Other" },
//   ];

//   const maritalStatusOptions = [
//     { value: "single", label: "Single" },
//     { value: "married", label: "Married" },
//     { value: "divorced", label: "Divorced" },
//     { value: "widowed", label: "Widowed" },
//   ];

//   const {
//     control,
//     register,
//     handleSubmit,
//     formState: { errors, isSubmitting },
//     watch,
//     setValue,
//     resetField,
//   } = useForm({
//     resolver: yupResolver(schema),
//     mode: "onChange",
//     context: { isEditMode },
//     defaultValues: {
//       firstName: "",
//       lastName: "",
//       designationId: "",
//       departmentId: "",
//       phoneNumber: "",
//       email: "",
//       password: "",
//       dateOfBirth: null,
//       dateOfHiring: null,
//       gender: "",
//       religion: "",
//       maritalStatus: "",
//       status: "",
//       image: null,
//     },
//   });

//   const selectedDepartmentId = watch("departmentId");

//   const employeeFetchedRef = useRef(false);

//   const fetchEmployeeData = useCallback(async () => {
//     if (!id) return;
//     try {
//       const [employeeRes, departmentsRes] = await Promise.all([
//         employeeService.getEmployee(id),
//         departmentService.getAllDepartments(),
//       ]);

//       if (!employeeRes?.success || !departmentsRes?.success) {
//         throw new Error("Failed to fetch required data");
//       }

//       const emp = employeeRes.data;
//       setEmployeeData(emp);

//       // Populate simple fields
//       setValue("firstName", emp.firstName || "");
//       setValue("lastName", emp.lastName || "");
//       setValue("phoneNumber", emp.phoneNumber || "");
//       setValue("email", emp.email || "");
//       setValue("status", emp.status || "Active");
//       setValue(
//         "dateOfHiring",
//         emp.dateOfHiring ? new Date(emp.dateOfHiring) : null,
//       );
//       setValue(
//         "dateOfBirth",
//         emp.dateOfBirth ? new Date(emp.dateOfBirth) : null,
//       );
//       setValue("gender", emp.gender || "");
//       setValue("religion", emp.religion || "");
//       setValue("maritalStatus", emp.maritalStatus || "");
//       // Image
//       if (emp.image) {
//         setImagePreview(emp.image);
//       }

//       // ── Department ────────────────────────────────────────
//       const departmentList = safeArray(departmentsRes?.data);
//       const deptMatch = departmentList.find(
//         (d) => d.department === emp.department || d.name === emp.department,
//       );

//       let selectedDeptId = "";

//       if (deptMatch) {
//         selectedDeptId = deptMatch.departmentId;
//         setValue("departmentId", selectedDeptId);
//       } else {
//         // console.warn("Department not found in list:", emp.department);
//       }

//       // ── Designation ───────────────────────────────────────
//       if (selectedDeptId && emp.designation) {
//         try {
//           const desigRes =
//             await designationService.getDesignationsByDepartment(
//               selectedDeptId,
//             );
//           if (desigRes?.success && desigRes.data?.length > 0) {
//             const activeDesignations = filterActiveDesignations(
//               safeArray(desigRes.data),
//             );
//             setDesignations(activeDesignations);

//             const desigMatch = activeDesignations.find(
//               (d) =>
//                 d.designation === emp.designation || d.name === emp.designation,
//             );

//             if (desigMatch) {
//               setValue("designationId", desigMatch.designationId);
//             } else {
//               // console.warn("Designation not found:", emp.designation);
//             }
//           }
//         } catch (err) {
//           toastAPI.error(getErrorMessage(err, "Failed to load designations"));
//         }
//       }
//     } catch (err) {
//       toastAPI.error(getErrorMessage(err, "Failed to load employee data"));
//     }
//   }, [id, setValue]);

//   useEffect(() => {
//     if (!isEditMode || employeeFetchedRef.current) return;
//     employeeFetchedRef.current = true;
//     fetchEmployeeData();
//   }, [isEditMode, fetchEmployeeData]);

//   // ✅ Load departments
//   useEffect(() => {
//     const fetchDepartments = async () => {
//       setLoadingDepts(true);
//       try {
//         const res = await departmentService.getAllDepartments();
//         if (res?.success) {
//           setDepartments(filterActiveDepartments(safeArray(res.data)));
//         } else {
//           setDepartments([]);
//         }
//       } catch (err) {
//         setDepartments([]);
//         toastAPI.error(getErrorMessage(err, "Failed to load departments"));
//       } finally {
//         setLoadingDepts(false);
//       }
//     };
//     fetchDepartments();
//   }, []);

//   const deptLoadedRef = useRef(false);

//   useEffect(() => {
//     if (deptLoadedRef.current) return;

//     deptLoadedRef.current = true;

//     const fetchDepartments = async () => {
//       setLoadingDepts(true);
//       try {
//         const res = await departmentService.getAllDepartments();
//         if (res?.success) {
//           setDepartments(filterActiveDepartments(safeArray(res.data)));
//         } else {
//           setDepartments([]);
//         }
//       } catch (err) {
//         setDepartments([]);
//         toastAPI.error(getErrorMessage(err, "Failed to load departments"));
//       } finally {
//         setLoadingDepts(false);
//       }
//     };

//     fetchDepartments();
//   }, []);

//   const designationAbortRef = useRef(null);
//   const designationCallCountRef = useRef(0);

//   useEffect(() => {
//     if (!selectedDepartmentId) {
//       setDesignations([]);
//       resetField("designationId");
//       return;
//     }

//     // ❌ max 2 calls only
//     if (designationCallCountRef.current >= 2) {
//       // console.warn("Designation API max retry limit reached");
//       return;
//     }

//     // ❌ cancel previous request
//     if (designationAbortRef.current) {
//       designationAbortRef.current.abort();
//     }

//     const controller = new AbortController();
//     designationAbortRef.current = controller;
//     designationCallCountRef.current += 1;

//     const loadDesignations = async () => {
//       setLoadingDesigs(true);
//       try {
//         const res = await designationService.getDesignationsByDepartment(
//           selectedDepartmentId,
//           { signal: controller.signal },
//         );

//         if (res?.success) {
//           const activeDesignations = filterActiveDesignations(res.data || []);
//           setDesignations(activeDesignations);

//           // ✅ edit mode prefill
//           if (employeeData?.designation) {
//             const match = activeDesignations.find(
//               (d) => d.designation === employeeData?.designation,
//             );
//             if (match) {
//               setValue("designationId", match.designationId);
//             }
//           }
//         } else {
//           setDesignations([]);
//         }
//       } catch (err) {
//         toastAPI.error(err.response.data.message);
//       } finally {
//         setLoadingDesigs(false);
//       }
//     };

//     loadDesignations();

//     return () => controller.abort();
//   }, [selectedDepartmentId, employeeData?.designation, resetField, setValue]);

//   const handleImagePicked = useCallback(
//     ({ file, previewUrl }) => {
//       if (!file) return;

//       const MAX_SIZE = 5 * 1024 * 1024;

//       if (file.size > MAX_SIZE) {
//         toastAPI.error("Image cannot exceed 5MB");
//         return;
//       }

//       setSelectedImageFile(file);
//       setImagePreview(previewUrl);
//       setValue("image", file, { shouldValidate: true, shouldDirty: true });
//     },

//     [setValue],

//   );

//   // ✅ Complete submit handler
//   const onSubmit = async (data) => {
//     const payload = new FormData();
//     payload.append("firstName", data.firstName);
//     payload.append("lastName", data.lastName);
//     payload.append("designationId", data.designationId);
//     payload.append("departmentId", data.departmentId);
//     payload.append("phoneNumber", data.phoneNumber);
//     payload.append("email", data.email);
//     payload.append("status", data.status);
//     payload.append("dateOfHiring", formatDateForAPI(data.dateOfHiring));
//     payload.append("dateOfBirth", formatDateForAPI(data.dateOfBirth));
//     payload.append("gender", data.gender);
//     payload.append("religion", data.religion);
//     payload.append("maritalStatus", data.maritalStatus);
//     // ✅ Password logic
//     if (!isEditMode || (isEditMode && data.password)) {
//       payload.append("password", data.password);
//     }
//     // console.log(selectedImageFile, "image");
//     if (selectedImageFile) {
//       payload.append("image", selectedImageFile);
//     }

//     if (!isEditMode) {
//       // Store payload and open contract offcanvas — DON'T hit API yet
//       setPendingPayload(payload);
//       setContractOpen(true);
//     } else {
//       // Edit mode: directly update
//       try {
//         await employeeService.updateEmployee(id, payload);
//         toastAPI.success("Employee updated successfully!");
//         navigate("/employees", { replace: true });
//       } catch (error) {
//         toastAPI.error(getErrorMessage(error, "Update failed!"));
//       }
//     }

//     // try {
//     //   if (isEditMode) {
//     //     await employeeService.updateEmployee(id, payload);
//     //     // toastAPI.success("Employee updated successfully!");
//     //   } else {
//     //     await employeeService.createEmployee(payload);
//     //     // toastAPI.success("Employee created successfully!");
//     //   }
//     //   navigate("/employees", { replace: true });
//     // } catch (error) {
//     //   console.error(
//     //     `${isEditMode ? "Update" : "Create"} employee failed:`,
//     //     error,
//     //   );
//     //   // toastAPI.error(`${isEditMode ? "Update" : "Create"} failed!`);
//     // }
//   };

//   const handleContractAndEmployee = async (contractData) => {
//     setContractOpen(false);
//     setProgressOpen(true);
//     setProgressStep("adding");
//     try {
//       // Step 1: Add Employee (suppress auto-toast so we can show modal for limit errors)
//       const empRes = await employeeService.createEmployee(pendingPayload, {
//         showErrorToast: false,
//         showSuccessToast: false,
//       });
//       if (!empRes?.success) throw new Error("Employee creation failed");
//       const newEmployeeId = empRes.employee?.userId;
//       // console.log("🆔 New Employee ID:", newEmployeeId); // Debug log
//       setCreatedEmployeeId(newEmployeeId);
//       setProgressStep("contract");

//       // ✅ 2 SECOND DELAY - Backend sync ke liye
//       await new Promise((resolve) => setTimeout(resolve, 2000));

//       // Step 2: Create Contract with explicit userId logging
//       const contractPayload = {
//         ...contractData,
//         userId: newEmployeeId, // Ye definitely set ho rahi hai
//       };

//       // console.log("📄 Contract Payload:", contractPayload); // Payload check karo
//       // console.log("🔗 API URL:", employeeService.createContract?.endpoint || "Check service");

//       const contractRes = await employeeService.createContract(contractPayload);
//       if (!contractRes?.success) throw new Error("Contract creation failed");

//       setProgressStep("done");
//       setTimeout(() => {
//         setProgressOpen(false);
//         navigate("/employees", { replace: true });
//       }, 1200);
//     } catch (error) {
//       console.error("Error details:", error);
//       setProgressOpen(false);

//       // Show modal for subscription/limit errors (403)
//       if (error.response?.status === 403) {
//         const msg =
//           error.response?.data?.message || "Employee limit reached";
//         setLimitModal({ open: true, message: msg });
//         return;
//       }

//       // toastAPI.error(error.message || "Something went wrong!");
//       toastAPI.error(error.response?.data?.message || error.message || "Something went wrong!");
//     }
//   };

//   const onInvalid = (errors) => {
//     const errorMessages = Object.entries(errors).map(([field, errorObj]) => {
//       const fieldName = field
//         .replace(/([A-Z])/g, " $1")
//         .replace(/^./, (str) => str.toUpperCase());
//       return `${fieldName}: ${errorObj.message}`;
//     });

//     toastAPI.error(
//       `Form has ${errorMessages.length} errors :\n${errorMessages.join("\n")}`,
//       { autoClose: 10000, style: { whiteSpace: "pre-line" } },
//     );
//   };

//   // Add this color array at the top of your component (or in a separate file)
//   const AVATAR_COLORS = ["var(--color-primary)"];

//   // Simple function to pick random color from array
//   const getRandomAvatarColor = () => {
//     const randomIndex = Math.floor(Math.random() * AVATAR_COLORS.length);
//     return AVATAR_COLORS[randomIndex];
//   };

//   const formatDateForAPI = (inputValue) => {
//     if (!inputValue) return "";

//     // input type=date se directly string aati hai "YYYY-MM-DD"
//     if (typeof inputValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(inputValue)) {
//       return inputValue; // already correct format
//     }

//     return formatLocalISODate(inputValue);
//   };

//   // Helper to get initial
//   const getAvatarInitial = (employee) => {
//     if (!employee) return <PersonIcon fontSize="small" />;

//     const first = employee.firstName?.trim()?.[0]?.toUpperCase();
//     const last = employee.lastName?.trim()?.[0]?.toUpperCase();

//     return first || last || <PersonIcon sx={{ fontSize: 40 }} />;
//   };

//   const hasImage = !!imagePreview && imagePreview.trim() !== "";

//   return (
//     <Box>
//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "end",
//           mb: 3,
//         }}
//       >
//         <Box>
//           {/* <GlobalBreadcrumb /> */}
//           <Typography variant="h6" fontWeight={600} color="text.primary">
//             {isEditMode ? "Update Employee" : "Add New Employee"}
//           </Typography>
//         </Box>
//       </Box>

//       <Divider />

//       <LocalizationProvider dateAdapter={AdapterDateFns}>
//         <Box
//           component="form"
//           autoComplete="off"
//           onSubmit={handleSubmit(onSubmit, onInvalid)}
//           sx={{ mt: 4 }}
//         >
//           <input
//             type="text"
//             name="fake-username"
//             autoComplete="username"
//             style={{ display: "none" }}
//           />

//           <input
//             type="password"
//             name="fake-password"
//             autoComplete="current-password"
//             style={{ display: "none" }}
//           />
//           {/* Image Upload */}
//           <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
//             <Stack direction="row" alignItems="center" spacing={2}>
//               <Avatar
//                 src={hasImage ? imagePreview : undefined}
//                 sx={{
//                   width: 54,
//                   height: 54,
//                   bgcolor: hasImage
//                     ? "var(--color-purple-700)"
//                     : getRandomAvatarColor(),
//                   color: hasImage
//                     ? "var(--color-surface)"
//                     : "var(--color-surface)",
//                   fontWeight: 600,
//                   fontSize: "1.75rem",
//                 }}
//               >
//                 {getAvatarInitial(employeeData)}
//               </Avatar>
//               <Box display="flex" alignItems="center">
//                 <Typography variant="body1" fontWeight={500}>
//                   Image :
//                 </Typography>
//                 <IconButton
//                   color="primary"
//                   onClick={() => setImagePickerOpen(true)}
//                 >
//                   <Upload />
//                 </IconButton>
//               </Box>
//             </Stack>
//           </Box>

//           <SquareImagePickerDialog
//             open={imagePickerOpen}
//             onClose={() => setImagePickerOpen(false)}
//             enableCamera
//             cropShape="round"
//             onPick={({ file, previewUrl }) => {
//               handleImagePicked({ file, previewUrl });
//               setImagePickerOpen(false);
//             }}
//           />

//           {/* COMPLETE FORM - All 12 fields */}
//           <Grid container spacing={3}>
//             {/* First Name & Last Name */}
//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 First Name{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <CustomTextField
//                 fullWidth
//                 size="small"
//                 placeholder="Enter First Name"
//                 {...register("firstName")}
//                 error={!!errors.firstName}
//                 helperText={errors.firstName?.message}
//               />
//             </Grid>

//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Last Name{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <CustomTextField
//                 fullWidth
//                 size="small"
//                 placeholder="Enter Last Name"
//                 {...register("lastName")}
//                 error={!!errors.lastName}
//                 helperText={errors.lastName?.message}
//               />
//             </Grid>

//             {/* Department */}
//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Department{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <FormControl fullWidth size="small" error={!!errors.departmentId}>
//                 <Select
//                   {...register("departmentId")}
//                   value={watch("departmentId") || ""}
//                   disabled={loadingDepts}
//                   displayEmpty
//                   renderValue={(selected) => {
//                     if (loadingDepts) return "Loading departments...";
//                     if (!selected) return "Select Department";
//                     const dept = departments.find(
//                       (d) => d.departmentId === selected,
//                     );
//                     return dept
//                       ? `${dept.department} (${dept.code})`
//                       : selected;
//                   }}
//                 >
//                   <MenuItem value="" disabled>
//                     -- Select Department --
//                   </MenuItem>
//                   {departments.map((dept) => (
//                     <MenuItem key={dept.departmentId} value={dept.departmentId}>
//                       {dept.department} ({dept.code})
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl>
//             </Grid>

//             {/* Designation */}
//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Designation{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <FormControl
//                 fullWidth
//                 size="small"
//                 error={!!errors.designationId}
//               >
//                 <Select
//                   {...register("designationId")}
//                   value={watch("designationId") || ""}
//                   disabled={loadingDesigs || !selectedDepartmentId}
//                   displayEmpty
//                   renderValue={(selected) => {
//                     if (!selectedDepartmentId) return "Select Department first";
//                     if (loadingDesigs) {
//                       return (
//                         <ShimmerBlock width={160} height={14} radius={8} />
//                       );
//                     }
//                     if (!selected) return "Select Designation";
//                     const des = designations.find(
//                       (d) => d.designationId === selected,
//                     );
//                     return des ? des.designation : selected;
//                   }}
//                 >
//                   <MenuItem value="" disabled>
//                     {selectedDepartmentId ? (
//                       loadingDesigs ? (
//                         <ShimmerBlock width={140} height={14} radius={8} />
//                       ) : designations.length === 0 ? (
//                         "No designations available"
//                       ) : (
//                         "-- Select Designation --"
//                       )
//                     ) : (
//                       "Please select Department first"
//                     )}
//                   </MenuItem>
//                   {designations.map((desig) => (
//                     <MenuItem
//                       key={desig.designationId}
//                       value={desig.designationId}
//                     >
//                       {desig.designation}
//                     </MenuItem>
//                   ))}
//                 </Select>

//                 {errors.designationId && (
//                   <FormHelperText error>
//                     {errors.designationId.message}
//                   </FormHelperText>
//                 )}
//               </FormControl>
//             </Grid>

//             {/* Phone & Email */}
//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Phone Number{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <CustomTextField
//                 fullWidth
//                 size="small"
//                 placeholder="Enter 10-digit number"
//                 type="tel" // ← yeh add karo (mobile keyboard better dikhega)
//                 inputProps={{
//                   maxLength: 10, // ← 10 se zyada type hi nahi hoga
//                   pattern: "[0-9]*", // sirf numbers allow
//                 }}
//                 {...register("phoneNumber", {
//                   required: "Phone is required *",
//                   pattern: {
//                     value: /^[6-9]\d{9}$/,
//                     message: "Phone must be 10 digits starting with 6-9 *",
//                   },
//                   maxLength: {
//                     value: 10,
//                     message: "Phone must be exactly 10 digits *",
//                   },
//                 })}
//                 error={!!errors.phoneNumber}
//                 helperText={errors.phoneNumber?.message}
//               />
//             </Grid>

//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Email{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               {/* <CustomTextField
//                 fullWidth
//                 size="small"
//                 type="email"
//                 placeholder="Enter Email"
//                 {...register("email")}
//                 error={!!errors.email}
//                 helperText={errors.email?.message}
//               /> */}
//               <CustomTextField
//                 fullWidth
//                 size="small"
//                 type="email"
//                 placeholder="Enter Email"
//                 autoComplete="new-email"
//                 inputProps={{
//                   autoComplete: "new-email",
//                   form: {
//                     autoComplete: "off",
//                   },
//                 }}
//                 {...register("email")}
//                 error={!!errors.email}
//                 helperText={errors.email?.message}
//               />
//             </Grid>

//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Date of Birth{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <Controller
//                 name="dateOfBirth"
//                 control={control}
//                 render={({ field: { onChange, value } }) => (
//                   <DatePicker
//                     value={value}
//                     onChange={(newValue) => onChange(toLocalDateOnly(newValue))}
//                     format="dd/MM/yyyy"
//                     slotProps={{
//                       textField: {
//                         fullWidth: true,
//                         size: "small",
//                         error: !!errors.dateOfBirth,
//                         helperText: errors.dateOfBirth?.message,
//                       },
//                     }}
//                   />
//                 )}
//               />
//             </Grid>

//             {/* Date of Hiring & Date of Birth */}
//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Date of Hiring{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <Controller
//                 name="dateOfHiring"
//                 control={control}
//                 render={({ field: { onChange, value } }) => (
//                   <DatePicker
//                     value={value}
//                     onChange={(newValue) => onChange(toLocalDateOnly(newValue))}
//                     format="dd/MM/yyyy"
//                     minDate={
//                       watch("dateOfBirth")
//                         ? new Date(
//                           watch("dateOfBirth").getFullYear(),
//                           watch("dateOfBirth").getMonth(),
//                           watch("dateOfBirth").getDate() + 1,
//                         )
//                         : undefined
//                     }
//                     slotProps={{
//                       textField: {
//                         fullWidth: true,
//                         size: "small",
//                         error: !!errors.dateOfHiring,
//                         helperText: errors.dateOfHiring?.message,
//                       },
//                     }}
//                   />
//                 )}
//               />
//             </Grid>

//             {/* Gender & Religion */}
//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Gender{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <FormControl fullWidth size="small" error={!!errors.gender}>
//                 <Select
//                   {...register("gender")}
//                   value={watch("gender") || ""}
//                   displayEmpty
//                   renderValue={(selected) => {
//                     if (!selected) {
//                       return (
//                         <span style={{ color: "var(--color-text-disabled)" }}>
//                           -- Select --
//                         </span>
//                       );
//                     }

//                     return (
//                       genderOptions.find((item) => item.value === selected)
//                         ?.label || selected
//                     );
//                   }}
//                 >
//                   <MenuItem value="" disabled>
//                     --Select--
//                   </MenuItem>
//                   {genderOptions.map((option) => (
//                     <MenuItem key={option.value} value={option.value}>
//                       {option.label}
//                     </MenuItem>
//                   ))}
//                 </Select>
//                 <FormHelperText>{errors.gender?.message}</FormHelperText>
//               </FormControl>
//             </Grid>

//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Religion{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <FormControl fullWidth size="small" error={!!errors.religion}>
//                 <Select
//                   {...register("religion")}
//                   value={watch("religion") || ""}
//                   displayEmpty
//                   renderValue={(selected) => {
//                     if (!selected) {
//                       return (
//                         <span style={{ color: "var(--color-text-disabled)" }}>
//                           -- Select --
//                         </span>
//                       );
//                     }

//                     return (
//                       religionOptions.find((item) => item.value === selected)
//                         ?.label || selected
//                     );
//                   }}
//                 >
//                   <MenuItem value="" disabled>
//                     --Select--
//                   </MenuItem>
//                   {religionOptions.map((option) => (
//                     <MenuItem key={option.value} value={option.value}>
//                       {option.label}
//                     </MenuItem>
//                   ))}
//                 </Select>
//                 <FormHelperText>{errors.religion?.message}</FormHelperText>
//               </FormControl>
//             </Grid>

//             {/* Marital Status & Password */}
//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Marital Status{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <FormControl
//                 fullWidth
//                 size="small"
//                 error={!!errors.maritalStatus}
//               >
//                 <Select
//                   {...register("maritalStatus")}
//                   value={watch("maritalStatus") || ""}
//                   displayEmpty
//                   renderValue={(selected) => {
//                     if (!selected) {
//                       return (
//                         <span style={{ color: "var(--color-text-disabled)" }}>
//                           -- Select --
//                         </span>
//                       );
//                     }

//                     return (
//                       maritalStatusOptions.find(
//                         (item) => item.value === selected,
//                       )?.label || selected
//                     );
//                   }}
//                 >
//                   <MenuItem value="" disabled>
//                     --Select--
//                   </MenuItem>
//                   {maritalStatusOptions.map((option) => (
//                     <MenuItem key={option.value} value={option.value}>
//                       {option.label}
//                     </MenuItem>
//                   ))}
//                 </Select>
//                 <FormHelperText>{errors.maritalStatus?.message}</FormHelperText>
//               </FormControl>
//             </Grid>

//             {!isEditMode && (
//               <Grid size={{ xs: 12, md: 6 }}>
//                 <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                   Password{" "}
//                   <span
//                     style={{
//                       color: isEditMode
//                         ? "var(--color-amber-500)"
//                         : "var(--color-red-500-alt7)",
//                     }}
//                   >
//                     {isEditMode ? "(Optional for update)" : "*"}
//                   </span>
//                 </InputLabel>
//                 {/* <CustomTextField
//                   fullWidth
//                   size="small"
//                   type={showPassword ? "text" : "password"} // ✅ Toggle functionality
//                   placeholder={
//                     isEditMode
//                       ? "Enter new password (optional)"
//                       : "Enter strong password"
//                   }
//                   {...register("password")}
//                   error={!!errors.password}
//                   helperText={errors.password?.message}
//                   InputProps={{
//                     endAdornment: (
//                       <InputAdornment position="end">
//                         <MuiIconButton
//                           aria-label="toggle password visibility"
//                           onClick={() => setShowPassword(!showPassword)}
//                           edge="end"
//                           size="small"
//                         >
//                           {showPassword ? <VisibilityOff /> : <Visibility />}
//                         </MuiIconButton>
//                       </InputAdornment>
//                     ),
//                   }}
//                 /> */}
//                 <CustomTextField
//                   fullWidth
//                   size="small"
//                   type={showPassword ? "text" : "password"}
//                   placeholder="Enter strong password"
//                   autoComplete="new-password"
//                   inputProps={{
//                     autoComplete: "new-password",
//                   }}
//                   {...register("password")}
//                   error={!!errors.password}
//                   helperText={errors.password?.message}
//                   InputProps={{
//                     endAdornment: (
//                       <InputAdornment position="end">
//                         <MuiIconButton
//                           aria-label="toggle password visibility"
//                           onClick={() => setShowPassword(!showPassword)}
//                           edge="end"
//                           size="small"
//                         >
//                           {showPassword ? <VisibilityOff /> : <Visibility />}
//                         </MuiIconButton>
//                       </InputAdornment>
//                     ),
//                   }}
//                 />
//               </Grid>
//             )}
//             {/* Status */}
//             <Grid size={{ xs: 12, md: 6 }}>
//               <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//                 Status{" "}
//                 <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//               </InputLabel>
//               <FormControl fullWidth size="small" error={!!errors.status}>
//                 <Select
//                   {...register("status")}
//                   value={watch("status") || ""}
//                   displayEmpty
//                   renderValue={(selected) => {
//                     if (!selected) {
//                       return (
//                         <span style={{ color: "var(--color-text-disabled)" }}>
//                           -- Select --
//                         </span>
//                       );
//                     }
//                     return selected;
//                   }}
//                 >
//                   <MenuItem value="" disabled selected>
//                     --Select--
//                   </MenuItem>
//                   <MenuItem value="Active">Active</MenuItem>
//                   <MenuItem value="Inactive">Inactive</MenuItem>
//                 </Select>
//                 <FormHelperText>{errors.status?.message}</FormHelperText>
//               </FormControl>
//             </Grid>
//           </Grid>

//           {/* Submit Buttons */}
//           <Box sx={{ mt: 5, textAlign: "center" }}>
//             <PrimaryButton
//               type="submit"
//               disabled={isSubmitting}
//               startIcon={
//                 isSubmitting ? (
//                   <CircularProgress size={20} color="inherit" />
//                 ) : isEditMode ? (
//                   <EditIcon />
//                 ) : (
//                   <AddIcon />
//                 )
//               }
//             >
//               {isSubmitting
//                 ? "Saving..."
//                 : isEditMode
//                   ? "Update Employee"
//                   : "Add Employee"}
//             </PrimaryButton>

//             <ExportPdfButton component={Link} to="/employees" sx={{ ml: 2 }}>
//               Cancel
//             </ExportPdfButton>
//           </Box>

//         </Box>
//       </LocalizationProvider>

//       {/* Contract Offcanvas — only for add mode */}
//       {!isEditMode && (
//         <AddContractOffcanvas
//           open={contractOpen}
//           onClose={() => setContractOpen(false)}
//           onContractSubmit={handleContractAndEmployee}
//           minEffectiveFromDate={watch("dateOfHiring")}
//         />
//       )}

//       {/* Employee Limit Reached Modal */}
//       <Dialog
//         open={limitModal.open}
//         onClose={() => setLimitModal({ open: false, message: "" })}
//         PaperProps={{ sx: { borderRadius: 3, p: 2, minWidth: 340 } }}
//       >
//         <DialogContent sx={{ textAlign: "center", py: 4 }}>
//           <Typography variant="h6" fontWeight={700} color="error" gutterBottom>
//             Limit Reached
//           </Typography>
//           <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
//             {limitModal.message}
//           </Typography>
//           <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
//             Please upgrade your subscription to add more employees.
//           </Typography>
//         </DialogContent>
//         <DialogActions sx={{ justifyContent: "center", pb: 3, gap: 1 }}>
//           <Button
//             variant="outlined"
//             onClick={() => setLimitModal({ open: false, message: "" })}
//           >
//             Close
//           </Button>
//           <Button
//             variant="contained"
//             onClick={() => navigate("/subscription")}
//           >
//             Upgrade Subscription
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Progress Dialog */}
//       <Dialog
//         open={progressOpen}
//         PaperProps={{ sx: { borderRadius: 3, p: 2, minWidth: 320 } }}
//       >
//         <DialogContent sx={{ textAlign: "center", py: 4 }}>
//           {progressStep === "adding" && (
//             <>
//               <CircularProgress />
//               <Typography mt={2} fontWeight={600}>
//                 Adding Employee...
//               </Typography>
//               <Typography variant="body2" color="text.secondary">
//                 Please wait
//               </Typography>
//             </>
//           )}
//           {progressStep === "contract" && (
//             <>
//               <CircularProgress />
//               <Typography mt={2} fontWeight={600}>
//                 ✅ Employee added! Now creating contract...
//               </Typography>
//             </>
//           )}
//           {progressStep === "done" && (
//             <>
//               <CircularProgress color="success" />
//               <Typography
//                 mt={2}
//                 fontWeight={600}
//                 color="var(--color-green-700)"
//               >
//                 Employee Created Successfully ✅
//               </Typography>
//               <Typography
//                 mt={2}
//                 fontWeight={600}
//                 color="var(--color-green-700)"
//               >
//                 Contract Created Successfully ✅
//               </Typography>
//               <Typography
//                 mt={2}
//                 fontWeight={600}
//                 color="var(--color-green-700)"
//               >
//                 ✅ All done! Redirecting...
//               </Typography>
//             </>
//           )}
//         </DialogContent>
//       </Dialog>
//     </Box>
//   );
// }

// src/pages/admin/Employee/AddEmployee.jsx - COMPLETE VERSION
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { isValidEmailStrict } from "../../utils/validation/email";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  Box,
  Grid,
  TextField,
  Typography,
  InputLabel,
  Stack,
  styled,
  Select,
  MenuItem,
  FormControl,
  FormHelperText,
  Avatar,
  IconButton,
  Divider,
  InputAdornment,
  IconButton as MuiIconButton,
  Tooltip,
  CircularProgress,
  Autocomplete,
} from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import {
  ExportPdfButton,
  PrimaryButton,
} from "../../components/ui/base/buttons";
import { Link, useNavigate, useParams } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import { Upload, Person, Visibility, VisibilityOff } from "@mui/icons-material";
import { useEffect, useState, useRef, useCallback } from "react";
import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
import {
  employeeService,
  departmentService,
  designationService,
} from "../../api";
import PersonIcon from "@mui/icons-material/Person";
import { toastAPI } from "../../services/toastBridge";
import {
  filterActiveDepartments,
  filterActiveDesignations,
} from "../../utils/statusFilters";
// Add these imports at top
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import AddContractOffcanvas from "../../components/ui/components/offcanvas/AddContractOffcanvas";
import AddDepartmentDialog from "../../components/ui/components/dialog/AddDepartmentDialog";
import AddDesignationDialog from "../../components/ui/components/dialog/AddDesignationDialog";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers";
import SquareImagePickerDialog from "../../components/common/SquareImagePickerDialog";
import { formatLocalISODate, toLocalDateOnly } from "../../utils/localDate";
import { getErrorMessage, safeArray } from "../../utils/apiGuards";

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
      boxShadow: "none",
    },
  },
});

export default function AddEmployee() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // ✅ Dynamic validation - Password optional for UPDATE
  const schema = yup.object({
    firstName: yup
      .string()
      .min(3, "First Name must be at least 3 characters *")
      .required("First Name is required *")
      .transform(
        (value) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase(),
      ),
    lastName: yup
      .string()
      .min(3, "Last Name must be at least 3 characters *")
      .required("Last Name is required *")
      .transform(
        (value) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase(),
      ),
    designationId: yup.string().required("Designation is required *"),
    departmentId: yup.string().required("Department is required *"),
    phoneNumber: yup
      .string()
      .max(10, "Phone must be exactly 10 digits *")
      .matches(/^[6-9]\d{9}$/, "Phone must be 10 digits starting with 6-9 *")
      .required("Phone is required *"),
    email: yup
      .string()
      .test("email-strict", "Invalid email address *", (v) =>
        isValidEmailStrict(v),
      )
      .required("Email is required *"),
    status: yup
      .string()
      .required("Status is required *")
      .oneOf(["Active", "Inactive"]),
    dateOfHiring: yup
      .date()
      .required("Date of Hiring is required *")
      .typeError("Invalid date *")
      .test(
        "hiring-after-dob",
        "Date of Hiring must be after Date of Birth *",
        function (value) {
          const dob = this.parent?.dateOfBirth;
          if (!value || !dob) return true;

          const hiringDateOnly = new Date(
            value.getFullYear(),
            value.getMonth(),
            value.getDate(),
          );
          const dobDateOnly = new Date(
            dob.getFullYear(),
            dob.getMonth(),
            dob.getDate(),
          );

          return hiringDateOnly.getTime() > dobDateOnly.getTime();
        },
      ),
    dateOfBirth: yup
      .date()
      .required("Date of Birth is required *")
      .typeError("Invalid date *"),
    gender: yup.string().required("Gender is required *"),
    religion: yup.string().required("Religion is required *"),
    maritalStatus: yup.string().required("Marital Status is required *"),
    password: isEditMode
      ? yup.string().nullable().optional() // edit mode: no validation
      : yup
        .string()
        .required("Password is required *")
        .min(6, "Password must be at least 6 characters *"),
    image: yup.mixed().nullable().optional(),
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [employeeData, setEmployeeData] = useState(null);
  const [showPassword, setShowPassword] = useState(false); // ✅ Password toggle

  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [loadingDesigs, setLoadingDesigs] = useState(false);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  const [contractOpen, setContractOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [progressOpen, setProgressOpen] = useState(false);
  const [progressStep, setProgressStep] = useState(""); // 'adding' | 'contract' | 'done'
  const [_createdEmployeeId, setCreatedEmployeeId] = useState(null);
  const [limitModal, setLimitModal] = useState({ open: false, message: "" });
  const [addDeptDialogOpen, setAddDeptDialogOpen] = useState(false);
  const [addDesigDialogOpen, setAddDesigDialogOpen] = useState(false);

  const genderOptions = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
  ];

  const religionOptions = [
    { value: "hindu", label: "Hindu" },
    { value: "muslim", label: "Muslim" },
    { value: "sikh", label: "Sikh" },
    { value: "christian", label: "Christian" },
    { value: "other", label: "Other" },
  ];

  const maritalStatusOptions = [
    { value: "single", label: "Single" },
    { value: "married", label: "Married" },
    { value: "divorced", label: "Divorced" },
    { value: "widowed", label: "Widowed" },
  ];

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    resetField,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    context: { isEditMode },
    defaultValues: {
      firstName: "",
      lastName: "",
      designationId: "",
      departmentId: "",
      phoneNumber: "",
      email: "",
      password: "",
      dateOfBirth: null,
      dateOfHiring: null,
      gender: "",
      religion: "",
      maritalStatus: "",
      status: "",
      image: null,
      reportingManagerId: "",
    },
  });

  const selectedDepartmentId = watch("departmentId");

  const employeeFetchedRef = useRef(false);

  const fetchEmployeeData = useCallback(async () => {
    if (!id) return;
    try {
      const [employeeRes, departmentsRes] = await Promise.all([
        employeeService.getEmployee(id),
        departmentService.getAllDepartments(),
      ]);

      if (!employeeRes?.success || !departmentsRes?.success) {
        throw new Error("Failed to fetch required data");
      }

      const emp = employeeRes.data;
      setEmployeeData(emp);

      // Populate simple fields
      setValue("firstName", emp.firstName || "");
      setValue("lastName", emp.lastName || "");
      setValue("phoneNumber", emp.phoneNumber || "");
      setValue("email", emp.email || "");
      setValue("status", emp.status || "Active");
      setValue(
        "dateOfHiring",
        emp.dateOfHiring ? new Date(emp.dateOfHiring) : null,
      );
      setValue(
        "dateOfBirth",
        emp.dateOfBirth ? new Date(emp.dateOfBirth) : null,
      );
      setValue("gender", emp.gender || "");
      setValue("religion", emp.religion || "");
      setValue("maritalStatus", emp.maritalStatus || "");
      setValue("reportingManagerId", emp.reportingManagerId || "");
      // Image
      if (emp.image) {
        setImagePreview(emp.image);
      }

      // ── Department ────────────────────────────────────────
      const departmentList = safeArray(departmentsRes?.data);
      const deptMatch = departmentList.find(
        (d) => d.department === emp.department || d.name === emp.department,
      );

      let selectedDeptId = "";

      if (deptMatch) {
        selectedDeptId = deptMatch.departmentId;
        setValue("departmentId", selectedDeptId);
      } else {
        // console.warn("Department not found in list:", emp.department);
      }

      // ── Designation ───────────────────────────────────────
      if (selectedDeptId && emp.designation) {
        try {
          const desigRes =
            await designationService.getDesignationsByDepartment(
              selectedDeptId,
            );
          if (desigRes?.success && desigRes.data?.length > 0) {
            const activeDesignations = filterActiveDesignations(
              safeArray(desigRes.data),
            );
            setDesignations(activeDesignations);

            const desigMatch = activeDesignations.find(
              (d) =>
                d.designation === emp.designation || d.name === emp.designation,
            );

            if (desigMatch) {
              setValue("designationId", desigMatch.designationId);
            } else {
              // console.warn("Designation not found:", emp.designation);
            }
          }
        } catch (err) {
          toastAPI.error(getErrorMessage(err, "Failed to load designations"));
        }
      }
    } catch (err) {
      toastAPI.error(getErrorMessage(err, "Failed to load employee data"));
    }
  }, [id, setValue]);

  useEffect(() => {
    if (!isEditMode || employeeFetchedRef.current) return;
    employeeFetchedRef.current = true;
    fetchEmployeeData();
  }, [isEditMode, fetchEmployeeData]);

  // Refresh departments after adding a new one (preserves all form fields)
  const refreshDepartments = useCallback(async () => {
    setLoadingDepts(true);
    try {
      const res = await departmentService.getAllDepartments();
      if (res?.success) {
        setDepartments(filterActiveDepartments(safeArray(res.data)));
      }
    } catch (err) {
      toastAPI.error(getErrorMessage(err, "Failed to reload departments"));
    } finally {
      setLoadingDepts(false);
    }
  }, []);

  // Refresh designations after adding a new one (preserves all form fields)
  const refreshDesignations = useCallback(async () => {
    if (!selectedDepartmentId) return;
    setLoadingDesigs(true);
    try {
      const res = await designationService.getDesignationsByDepartment(selectedDepartmentId);
      if (res?.success) {
        setDesignations(filterActiveDesignations(safeArray(res.data)));
      }
    } catch (err) {
      toastAPI.error(getErrorMessage(err, "Failed to reload designations"));
    } finally {
      setLoadingDesigs(false);
    }
  }, [selectedDepartmentId]);

  // ✅ Load departments
  useEffect(() => {
    const fetchDepartments = async () => {
      setLoadingDepts(true);
      try {
        const res = await departmentService.getAllDepartments();
        if (res?.success) {
          setDepartments(filterActiveDepartments(safeArray(res.data)));
        } else {
          setDepartments([]);
        }
      } catch (err) {
        setDepartments([]);
        toastAPI.error(getErrorMessage(err, "Failed to load departments"));
      } finally {
        setLoadingDepts(false);
      }
    };
    fetchDepartments();

    // Fetch all employees for Reporting Manager dropdown
    const fetchEmployeesForManager = async () => {
      setLoadingEmployees(true);
      try {
        const res = await employeeService.getAllEmployees();
        if (res?.success) {
          const emps = safeArray(res.employeeData || res.data?.employeeData || res.data || []);
          setAllEmployees(emps.filter((e) => e.status === "Active"));
        } else {
          setAllEmployees([]);
        }
      } catch {
        setAllEmployees([]);
      } finally {
        setLoadingEmployees(false);
      }
    };
    fetchEmployeesForManager();
  }, []);

  const deptLoadedRef = useRef(false);

  useEffect(() => {
    if (deptLoadedRef.current) return;

    deptLoadedRef.current = true;

    const fetchDepartments = async () => {
      setLoadingDepts(true);
      try {
        const res = await departmentService.getAllDepartments();
        if (res?.success) {
          setDepartments(filterActiveDepartments(safeArray(res.data)));
        } else {
          setDepartments([]);
        }
      } catch (err) {
        setDepartments([]);
        toastAPI.error(getErrorMessage(err, "Failed to load departments"));
      } finally {
        setLoadingDepts(false);
      }
    };

    fetchDepartments();
  }, []);

  const designationAbortRef = useRef(null);
  const designationCallCountRef = useRef(0);

  useEffect(() => {
    if (!selectedDepartmentId) {
      setDesignations([]);
      resetField("designationId");
      return;
    }

    // ❌ max 2 calls only
    if (designationCallCountRef.current >= 2) {
      // console.warn("Designation API max retry limit reached");
      return;
    }

    // ❌ cancel previous request
    if (designationAbortRef.current) {
      designationAbortRef.current.abort();
    }

    const controller = new AbortController();
    designationAbortRef.current = controller;
    designationCallCountRef.current += 1;

    const loadDesignations = async () => {
      setLoadingDesigs(true);
      try {
        const res = await designationService.getDesignationsByDepartment(
          selectedDepartmentId,
          { signal: controller.signal },
        );

        if (res?.success) {
          const activeDesignations = filterActiveDesignations(res.data || []);
          setDesignations(activeDesignations);

          // ✅ edit mode prefill
          if (employeeData?.designation) {
            const match = activeDesignations.find(
              (d) => d.designation === employeeData?.designation,
            );
            if (match) {
              setValue("designationId", match.designationId);
            }
          }
        } else {
          setDesignations([]);
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
      } finally {
        setLoadingDesigs(false);
      }
    };

    loadDesignations();

    return () => controller.abort();
  }, [selectedDepartmentId, employeeData?.designation, resetField, setValue]);

  const handleImagePicked = useCallback(
    ({ file, previewUrl }) => {
      if (!file) return;

      const MAX_SIZE = 5 * 1024 * 1024;

      if (file.size > MAX_SIZE) {
        toastAPI.error("Image cannot exceed 5MB");
        return;
      }

      setSelectedImageFile(file);
      setImagePreview(previewUrl);
      setValue("image", file, { shouldValidate: true, shouldDirty: true });
    },

    [setValue],

  );

  // ✅ Complete submit handler
  const onSubmit = async (data) => {
    const payload = new FormData();
    payload.append("firstName", data.firstName);
    payload.append("lastName", data.lastName);
    payload.append("designationId", data.designationId);
    payload.append("departmentId", data.departmentId);
    payload.append("phoneNumber", data.phoneNumber);
    payload.append("email", data.email);
    payload.append("status", data.status);
    payload.append("dateOfHiring", formatDateForAPI(data.dateOfHiring));
    payload.append("dateOfBirth", formatDateForAPI(data.dateOfBirth));
    payload.append("gender", data.gender);
    payload.append("religion", data.religion);
    payload.append("maritalStatus", data.maritalStatus);
    if (data.reportingManagerId) {
      payload.append("reportingManagerId", data.reportingManagerId);
    }
    // ✅ Password logic
    if (!isEditMode || (isEditMode && data.password)) {
      payload.append("password", data.password);
    }
    // console.log(selectedImageFile, "image");
    if (selectedImageFile) {
      payload.append("image", selectedImageFile);
    }

    if (!isEditMode) {
      // Store payload and open contract offcanvas — DON'T hit API yet
      setPendingPayload(payload);
      setContractOpen(true);
    } else {
      // Edit mode: directly update
      try {
        await employeeService.updateEmployee(id, payload);
        toastAPI.success("Employee updated successfully!");
        navigate("/employees", { replace: true });
      } catch (error) {
        toastAPI.error(getErrorMessage(error, "Update failed!"));
      }
    }

    // try {
    //   if (isEditMode) {
    //     await employeeService.updateEmployee(id, payload);
    //     // toastAPI.success("Employee updated successfully!");
    //   } else {
    //     await employeeService.createEmployee(payload);
    //     // toastAPI.success("Employee created successfully!");
    //   }
    //   navigate("/employees", { replace: true });
    // } catch (error) {
    //   console.error(
    //     `${isEditMode ? "Update" : "Create"} employee failed:`,
    //     error,
    //   );
    //   // toastAPI.error(`${isEditMode ? "Update" : "Create"} failed!`);
    // }
  };

  const handleContractAndEmployee = async (contractData) => {
    setContractOpen(false);
    setProgressOpen(true);
    setProgressStep("adding");
    try {
      // Step 1: Add Employee (suppress auto-toast so we can show modal for limit errors)
      const empRes = await employeeService.createEmployee(pendingPayload, {
        showErrorToast: false,
        showSuccessToast: false,
      });
      if (!empRes?.success) throw new Error("Employee creation failed");
      const newEmployeeId = empRes.employee?.userId;
      // console.log("🆔 New Employee ID:", newEmployeeId); // Debug log
      setCreatedEmployeeId(newEmployeeId);
      setProgressStep("contract");

      // ✅ 2 SECOND DELAY - Backend sync ke liye
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Step 2: Create Contract with explicit userId logging
      const contractPayload = {
        ...contractData,
        userId: newEmployeeId, // Ye definitely set ho rahi hai
      };

      // console.log("📄 Contract Payload:", contractPayload); // Payload check karo
      // console.log("🔗 API URL:", employeeService.createContract?.endpoint || "Check service");

      const contractRes = await employeeService.createContract(contractPayload);
      if (!contractRes?.success) throw new Error("Contract creation failed");

      setProgressStep("done");
      setTimeout(() => {
        setProgressOpen(false);
        navigate("/employees", { replace: true });
      }, 1200);
    } catch (error) {
      console.error("Error details:", error);
      setProgressOpen(false);

      // Show modal for subscription/limit errors (403)
      if (error.response?.status === 403) {
        const msg =
          error.response?.data?.message || "Employee limit reached";
        setLimitModal({ open: true, message: msg });
        return;
      }

      toastAPI.error(error.response?.data?.message || error.message || "Something went wrong!");
    }
  };

  const onInvalid = (errors) => {
    const errorMessages = Object.entries(errors).map(([field, errorObj]) => {
      const fieldName = field
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (str) => str.toUpperCase());
      return `${fieldName}: ${errorObj.message}`;
    });

    toastAPI.error(
      `Form has ${errorMessages.length} errors :\n${errorMessages.join("\n")}`,
      { autoClose: 10000, style: { whiteSpace: "pre-line" } },
    );
  };

  // Add this color array at the top of your component (or in a separate file)
  const AVATAR_COLORS = ["var(--color-primary)"];

  // Simple function to pick random color from array
  const getRandomAvatarColor = () => {
    const randomIndex = Math.floor(Math.random() * AVATAR_COLORS.length);
    return AVATAR_COLORS[randomIndex];
  };

  const formatDateForAPI = (inputValue) => {
    if (!inputValue) return "";

    // input type=date se directly string aati hai "YYYY-MM-DD"
    if (typeof inputValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(inputValue)) {
      return inputValue; // already correct format
    }

    return formatLocalISODate(inputValue);
  };

  // Helper to get initial
  const getAvatarInitial = (employee) => {
    if (!employee) return <PersonIcon fontSize="small" />;

    const first = employee.firstName?.trim()?.[0]?.toUpperCase();
    const last = employee.lastName?.trim()?.[0]?.toUpperCase();

    return first || last || <PersonIcon sx={{ fontSize: 40 }} />;
  };

  const hasImage = !!imagePreview && imagePreview.trim() !== "";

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
            {isEditMode ? "Update Employee" : "Add New Employee"}
          </Typography>
        </Box>
      </Box>

      <Divider />

      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Box
          component="form"
          autoComplete="off"
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          sx={{ mt: 4 }}
        >
          <input
            type="text"
            name="fake-username"
            autoComplete="username"
            style={{ display: "none" }}
          />

          <input
            type="password"
            name="fake-password"
            autoComplete="current-password"
            style={{ display: "none" }}
          />
          {/* Image Upload */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar
                src={hasImage ? imagePreview : undefined}
                sx={{
                  width: 54,
                  height: 54,
                  bgcolor: hasImage
                    ? "var(--color-purple-700)"
                    : getRandomAvatarColor(),
                  color: hasImage
                    ? "var(--color-surface)"
                    : "var(--color-surface)",
                  fontWeight: 600,
                  fontSize: "1.75rem",
                }}
              >
                {getAvatarInitial(employeeData)}
              </Avatar>
              <Box display="flex" alignItems="center">
                <Typography variant="body1" fontWeight={500}>
                  Image :
                </Typography>
                <IconButton
                  color="primary"
                  onClick={() => setImagePickerOpen(true)}
                >
                  <Upload />
                </IconButton>
              </Box>
            </Stack>
          </Box>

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

          {/* COMPLETE FORM - All 12 fields */}
          <Grid container spacing={3}>
            {/* First Name & Last Name */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                First Name{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter First Name"
                {...register("firstName")}
                error={!!errors.firstName}
                helperText={errors.firstName?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Last Name{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter Last Name"
                {...register("lastName")}
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
              />
            </Grid>

            {/* Department */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                <InputLabel sx={{ fontWeight: 500, mb: 0 }}>
                  Department{" "}
                  <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <Typography
                  component="span"
                  onClick={() => setAddDeptDialogOpen(true)}
                  sx={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "var(--color-primary)",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "2px",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  + Add Department
                </Typography>
              </Box>
              <FormControl fullWidth size="small" error={!!errors.departmentId}>
                <Select
                  {...register("departmentId")}
                  value={watch("departmentId") || ""}
                  disabled={loadingDepts}
                  displayEmpty
                  renderValue={(selected) => {
                    if (loadingDepts) return "Loading departments...";
                    if (!selected) return "Select Department";
                    const dept = departments.find(
                      (d) => d.departmentId === selected,
                    );
                    return dept
                      ? `${dept.department} (${dept.code})`
                      : selected;
                  }}
                >
                  <MenuItem value="" disabled>
                    -- Select Department --
                  </MenuItem>
                  {departments.map((dept) => (
                    <MenuItem key={dept.departmentId} value={dept.departmentId}>
                      {dept.department} ({dept.code})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Designation */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                <InputLabel sx={{ fontWeight: 500, mb: 0 }}>
                  Designation{" "}
                  <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
                </InputLabel>
                <Typography
                  component="span"
                  onClick={() => setAddDesigDialogOpen(true)}
                  sx={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "var(--color-primary)",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "2px",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  + Add Designation
                </Typography>
              </Box>
              <FormControl
                fullWidth
                size="small"
                error={!!errors.designationId}
              >
                <Select
                  {...register("designationId")}
                  value={watch("designationId") || ""}
                  disabled={loadingDesigs || !selectedDepartmentId}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selectedDepartmentId) return "Select Department first";
                    if (loadingDesigs) {
                      return (
                        <ShimmerBlock width={160} height={14} radius={8} />
                      );
                    }
                    if (!selected) return "Select Designation";
                    const des = designations.find(
                      (d) => d.designationId === selected,
                    );
                    return des ? des.designation : selected;
                  }}
                >
                  <MenuItem value="" disabled>
                    {selectedDepartmentId ? (
                      loadingDesigs ? (
                        <ShimmerBlock width={140} height={14} radius={8} />
                      ) : designations.length === 0 ? (
                        "No designations available"
                      ) : (
                        "-- Select Designation --"
                      )
                    ) : (
                      "Please select Department first"
                    )}
                  </MenuItem>
                  {designations.map((desig) => (
                    <MenuItem
                      key={desig.designationId}
                      value={desig.designationId}
                    >
                      {desig.designation}
                    </MenuItem>
                  ))}
                </Select>

                {errors.designationId && (
                  <FormHelperText error>
                    {errors.designationId.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>

            {/* Reporting Manager (Optional) */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Reporting Manager
              </InputLabel>
              <Controller
                name="reportingManagerId"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    size="small"
                    options={allEmployees.filter((emp) => !id || emp.userId !== id)}
                    getOptionLabel={(option) => {
                      const name = option.name || `${option.firstName || ""} ${option.lastName || ""}`.trim();
                      const parts = [name];
                      if (option.designation) parts.push(option.designation);
                      if (option.department) parts.push(option.department);
                      return parts.filter(Boolean).join(" — ");
                    }}
                    value={
                      allEmployees.find((e) => e.userId === field.value) || null
                    }
                    onChange={(_, newValue) => {
                      field.onChange(newValue?.userId || "");
                    }}
                    loading={loadingEmployees}
                    isOptionEqualToValue={(option, value) => option.userId === value.userId}
                    renderInput={(params) => (
                      <CustomTextField
                        {...params}
                        placeholder="Search by name, designation, or department..."
                      />
                    )}
                    renderOption={(props, option) => {
                      const name = option.name || `${option.firstName || ""} ${option.lastName || ""}`.trim();
                      return (
                        <li {...props} key={option.userId}>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {name || "—"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {[option.designation, option.department].filter(Boolean).join(" — ")}
                            </Typography>
                          </Box>
                        </li>
                      );
                    }}
                    noOptionsText="No employees found"
                    clearOnEscape
                  />
                )}
              />
            </Grid>

            {/* Phone & Email */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Phone Number{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <CustomTextField
                fullWidth
                size="small"
                placeholder="Enter 10-digit number"
                type="tel" // ← yeh add karo (mobile keyboard better dikhega)
                inputProps={{
                  maxLength: 10, // ← 10 se zyada type hi nahi hoga
                  pattern: "[0-9]*", // sirf numbers allow
                }}
                {...register("phoneNumber", {
                  required: "Phone is required *",
                  pattern: {
                    value: /^[6-9]\d{9}$/,
                    message: "Phone must be 10 digits starting with 6-9 *",
                  },
                  maxLength: {
                    value: 10,
                    message: "Phone must be exactly 10 digits *",
                  },
                })}
                error={!!errors.phoneNumber}
                helperText={errors.phoneNumber?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Email{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              {/* <CustomTextField
                fullWidth
                size="small"
                type="email"
                placeholder="Enter Email"
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message}
              /> */}
              <CustomTextField
                fullWidth
                size="small"
                type="email"
                placeholder="Enter Email"
                autoComplete="new-email"
                inputProps={{
                  autoComplete: "new-email",
                  form: {
                    autoComplete: "off",
                  },
                }}
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Date of Birth{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Controller
                name="dateOfBirth"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <DatePicker
                    value={value}
                    onChange={(newValue) => onChange(toLocalDateOnly(newValue))}
                    format="dd/MM/yyyy"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: !!errors.dateOfBirth,
                        helperText: errors.dateOfBirth?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>

            {/* Date of Hiring & Date of Birth */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Date of Hiring{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <Controller
                name="dateOfHiring"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <DatePicker
                    value={value}
                    onChange={(newValue) => onChange(toLocalDateOnly(newValue))}
                    format="dd/MM/yyyy"
                    minDate={
                      watch("dateOfBirth")
                        ? new Date(
                          watch("dateOfBirth").getFullYear(),
                          watch("dateOfBirth").getMonth(),
                          watch("dateOfBirth").getDate() + 1,
                        )
                        : undefined
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: !!errors.dateOfHiring,
                        helperText: errors.dateOfHiring?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>

            {/* Gender & Religion */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Gender{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.gender}>
                <Select
                  {...register("gender")}
                  value={watch("gender") || ""}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: "var(--color-text-disabled)" }}>
                          -- Select --
                        </span>
                      );
                    }

                    return (
                      genderOptions.find((item) => item.value === selected)
                        ?.label || selected
                    );
                  }}
                >
                  <MenuItem value="" disabled>
                    --Select--
                  </MenuItem>
                  {genderOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.gender?.message}</FormHelperText>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Religion{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.religion}>
                <Select
                  {...register("religion")}
                  value={watch("religion") || ""}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: "var(--color-text-disabled)" }}>
                          -- Select --
                        </span>
                      );
                    }

                    return (
                      religionOptions.find((item) => item.value === selected)
                        ?.label || selected
                    );
                  }}
                >
                  <MenuItem value="" disabled>
                    --Select--
                  </MenuItem>
                  {religionOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.religion?.message}</FormHelperText>
              </FormControl>
            </Grid>

            {/* Marital Status & Password */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Marital Status{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl
                fullWidth
                size="small"
                error={!!errors.maritalStatus}
              >
                <Select
                  {...register("maritalStatus")}
                  value={watch("maritalStatus") || ""}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: "var(--color-text-disabled)" }}>
                          -- Select --
                        </span>
                      );
                    }

                    return (
                      maritalStatusOptions.find(
                        (item) => item.value === selected,
                      )?.label || selected
                    );
                  }}
                >
                  <MenuItem value="" disabled>
                    --Select--
                  </MenuItem>
                  {maritalStatusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.maritalStatus?.message}</FormHelperText>
              </FormControl>
            </Grid>

            {!isEditMode && (
              <Grid size={{ xs: 12, md: 6 }}>
                <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                  Password{" "}
                  <span
                    style={{
                      color: isEditMode
                        ? "var(--color-amber-500)"
                        : "var(--color-red-500-alt7)",
                    }}
                  >
                    {isEditMode ? "(Optional for update)" : "*"}
                  </span>
                </InputLabel>
                {/* <CustomTextField
                  fullWidth
                  size="small"
                  type={showPassword ? "text" : "password"} // ✅ Toggle functionality
                  placeholder={
                    isEditMode
                      ? "Enter new password (optional)"
                      : "Enter strong password"
                  }
                  {...register("password")}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <MuiIconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </MuiIconButton>
                      </InputAdornment>
                    ),
                  }}
                /> */}
                <CustomTextField
                  fullWidth
                  size="small"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter strong password"
                  autoComplete="new-password"
                  inputProps={{
                    autoComplete: "new-password",
                  }}
                  {...register("password")}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <MuiIconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </MuiIconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            )}
            {/* Status */}
            <Grid size={{ xs: 12, md: 6 }}>
              <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
                Status{" "}
                <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
              </InputLabel>
              <FormControl fullWidth size="small" error={!!errors.status}>
                <Select
                  {...register("status")}
                  value={watch("status") || ""}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: "var(--color-text-disabled)" }}>
                          -- Select --
                        </span>
                      );
                    }
                    return selected;
                  }}
                >
                  <MenuItem value="" disabled selected>
                    --Select--
                  </MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
                <FormHelperText>{errors.status?.message}</FormHelperText>
              </FormControl>
            </Grid>
          </Grid>

          {/* Submit Buttons */}
          <Box sx={{ mt: 5, textAlign: "center" }}>
            <PrimaryButton
              type="submit"
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={20} color="inherit" />
                ) : isEditMode ? (
                  <EditIcon />
                ) : (
                  <AddIcon />
                )
              }
            >
              {isSubmitting
                ? "Saving..."
                : isEditMode
                  ? "Update Employee"
                  : "Add Employee"}
            </PrimaryButton>

            <ExportPdfButton component={Link} to="/employees" sx={{ ml: 2 }}>
              Cancel
            </ExportPdfButton>
          </Box>

        </Box>
      </LocalizationProvider>

      {/* Contract Offcanvas — only for add mode */}
      {!isEditMode && (
        <AddContractOffcanvas
          open={contractOpen}
          onClose={() => setContractOpen(false)}
          onContractSubmit={handleContractAndEmployee}
          minEffectiveFromDate={watch("dateOfHiring")}
        />
      )}

      {/* Employee Limit Reached Modal */}
      <Dialog
        open={limitModal.open}
        onClose={() => setLimitModal({ open: false, message: "" })}
        PaperProps={{ sx: { borderRadius: 3, p: 2, minWidth: 340 } }}
      >
        <DialogContent sx={{ textAlign: "center", py: 4 }}>
          <Typography variant="h6" fontWeight={700} color="error" gutterBottom>
            Limit Reached
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            {limitModal.message}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Please upgrade your subscription to add more employees.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", pb: 3, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setLimitModal({ open: false, message: "" })}
          >
            Close
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate("/subscription")}
          >
            Upgrade Subscription
          </Button>
        </DialogActions>
      </Dialog>

      {/* Progress Dialog */}
      <Dialog
        open={progressOpen}
        PaperProps={{ sx: { borderRadius: 3, p: 2, minWidth: 320 } }}
      >
        <DialogContent sx={{ textAlign: "center", py: 4 }}>
          {progressStep === "adding" && (
            <>
              <CircularProgress />
              <Typography mt={2} fontWeight={600}>
                Adding Employee...
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please wait
              </Typography>
            </>
          )}
          {progressStep === "contract" && (
            <>
              <CircularProgress />
              <Typography mt={2} fontWeight={600}>
                ✅ Employee added! Now creating contract...
              </Typography>
            </>
          )}
          {progressStep === "done" && (
            <>
              <CircularProgress color="success" />
              <Typography
                mt={2}
                fontWeight={600}
                color="var(--color-green-700)"
              >
                Employee Created Successfully ✅
              </Typography>
              <Typography
                mt={2}
                fontWeight={600}
                color="var(--color-green-700)"
              >
                Contract Created Successfully ✅
              </Typography>
              <Typography
                mt={2}
                fontWeight={600}
                color="var(--color-green-700)"
              >
                ✅ All done! Redirecting...
              </Typography>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Department Dialog */}
      <AddDepartmentDialog
        open={addDeptDialogOpen}
        onClose={() => setAddDeptDialogOpen(false)}
        onSuccess={() => {
          refreshDepartments();
          toastAPI.success("Department added successfully");
        }}
      />

      {/* Add Designation Dialog */}
      <AddDesignationDialog
        open={addDesigDialogOpen}
        onClose={() => setAddDesigDialogOpen(false)}
        onSuccess={() => {
          refreshDesignations();
          toastAPI.success("Designation added successfully");
        }}
      />
    </Box>
  );
}

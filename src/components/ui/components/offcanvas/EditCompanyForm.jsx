// import { useEffect, useState } from "react"; import {   Box, Grid, InputLabel, TextField, Typography, Stack, FormControl, Select, MenuItem, FormHelperText, styled } from "@mui/material";
// import { PrimaryButton, ExportPdfButton } from "../../../ui/base/buttons";
// import { useForm } from "react-hook-form";
// import { yupResolver } from "@hookform/resolvers/yup";
// import * as yup from "yup";
// import { companyService, profileService } from "../../../../api";
// import { toastAPI } from "../../../../services/toastBridge";
// import { useProfile } from "../../../../context/useProfile";
// import SquareImagePickerDialog from "../../../common/SquareImagePickerDialog";

// // Custom TextField styling (same as before)
// const CustomTextField = styled(TextField)({
//   "& .MuiInputBase-input": {
//     color: "var(--color-black) !important",
//     backgroundColor: "var(--color-surface) !important",
//     "&::placeholder": {
//       color: "var(--color-neutral-200)",
//       opacity: 1,
//     },
//   },
//   "& .MuiOutlinedInput-root": {
//     "& fieldset": {
//       borderColor: "var(--color-border-strong)",
//       borderWidth: "1px",
//     },
//     "&:hover fieldset": {
//       borderColor: "var(--color-black)",
//     },
//     "&.Mui-focused fieldset": {
//       borderColor: "var(--color-primary)",
//       borderWidth: "1px",
//       boxShadow: "none",
//     },
//   },
//   "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus":
//     {
//       WebkitTextFillColor: "var(--color-black)",
//       WebkitBoxShadow: "0 0 0px 1000px var(--color-surface) inset",
//       transition: "background-color 5000s ease-in-out 0s",
//     },
// });

// const schema = yup.object({
//   companyName: yup.string().required("Company Name is required"),
//   companyAddress: yup.string().required("Address is required"),
//   workStartTime: yup.string().required("Start Time is required"),
//   workEndTime: yup.string().required("End Time is required"),
//   country: yup.string().required("Country is required"),
//   // currency ko schema mein nahi rakha kyunki read-only hai
// });

// export default function EditCompanyForm({ initialData, onClose, onSuccess }) {
//   const [loading, setLoading] = useState(false);
//   const [preview, setPreview] = useState(initialData?.logo || null);
//   const [file, setFile] = useState(null);
//   const [logoPickerOpen, setLogoPickerOpen] = useState(false);
//   const [countriesData, setCountryData] = useState([]);
//   const [currencyLoading, setCurrencyLoading] = useState(false);
//   const { refreshProfile, updateCompanyLogo } = useProfile();

//   const {
//     register,
//     handleSubmit,
//     formState: { errors, isSubmitting },
//     setValue,
//     watch,
//   } = useForm({
//     resolver: yupResolver(schema),
//     defaultValues: {
//       companyName: initialData?.companyName || "",
//       companyAddress: initialData?.address || "",
//       workStartTime: initialData?.workStartTime || "",
//       workEndTime: initialData?.workEndTime || "",
//       country: "", // ← yahan blank rakho, useEffect mein set karenge
//       currency: initialData?.currency || "",
//     },
//   });

//   const selectedCountry = watch("country");
//   const currency = watch("currency");

//   // Fetch countries
//   useEffect(() => {
//     const fetchCountries = async () => {
//       try {
//         const res = await companyService.getCountry();
//         const countries = res?.countries || [];
//         setCountryData(countries);

//         // Important: backend se aaya country list mein hai ya nahi → check & set
//         const backendCountry = initialData?.country || "India";
//         if (countries.includes(backendCountry)) {
//           setValue("country", backendCountry, { shouldValidate: true });
//         } else {
//           // console.warn(`Country "${backendCountry}" not found in list`);
//           setValue("country", "India"); // fallback
//         }
//       } catch (error) {
//         console.error("Fetch countries failed:", error);
//       }
//     };

//     fetchCountries();
//   }, [initialData?.country, setValue]);

//   // Auto uppercase currency (same)
//   useEffect(() => {
//     if (currency) {
//       setValue("currency", currency.toUpperCase(), { shouldValidate: true });
//     }
//   }, [currency, setValue]);

//   // Fetch currency when country changes
//   useEffect(() => {
//     const fetchCurrency = async () => {
//       if (!selectedCountry) return;

//       setCurrencyLoading(true);
//       try {
//         const res = await companyService.getCurrencyByCountry(selectedCountry);
//         const currencyValue =
//           res?.currency || res?.data?.currency || res?.data || "";

//         if (currencyValue) {
//           setValue("currency", currencyValue.toUpperCase(), {
//             shouldValidate: true,
//             shouldDirty: true,
//           });
//         }
//       } catch (error) {
//         console.error("Fetch currency failed:", error);
//       } finally {
//         setCurrencyLoading(false);
//       }
//     };

//     fetchCurrency();
//   }, [selectedCountry, setValue]);

//   const handleLogoPicked = ({ file: selected, previewUrl }) => {
//     if (!selected) return;
//     setFile(selected);
//     setPreview(previewUrl);
//   };

//   const onSubmit = async (data) => {
//     setLoading(true);
//     try {
//       const formData = new FormData();
//       formData.append("companyName", data.companyName);
//       formData.append("companyAddress", data.companyAddress);
//       formData.append("workStartTime", data.workStartTime); // typo fix
//       formData.append("workEndTime", data.workEndTime);
//       formData.append("country", data.country);
//       if (file && (file instanceof File || file instanceof Blob)) {
//         formData.append("logo", file);
//       }

//       const res = await profileService.updateCompanyProfile(
//         formData,
//       );

//       if (res?.success) {
//         const nextLogoUrl =
//           res?.data?.companyDetail?.logo ||
//           res?.data?.logo ||
//           res?.companyLogo ||
//           res?.logo ||
//           null;
//         if (nextLogoUrl) updateCompanyLogo(nextLogoUrl);
//         refreshProfile();
//         onClose();
//         if (onSuccess) onSuccess();
//       }
//     } catch (err) {
//       toastAPI.error(err.response.data.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Box sx={{ p: 3 }}>
//       <Grid container spacing={3}>
//         {/* Company Name */}
//         <Grid size={{ xs: 12 }}>
//           <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//             Company Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//           </InputLabel>
//           <CustomTextField
//             fullWidth
//             size="small"
//             {...register("companyName")}
//             error={!!errors.companyName}
//             helperText={errors.companyName?.message}
//           />
//         </Grid>

//         {/* Company Address */}
//         <Grid size={{ xs: 12 }}>
//           <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//             Company Address <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//           </InputLabel>
//           <CustomTextField
//             fullWidth
//             size="small"
//             multiline
//             rows={3}
//             {...register("companyAddress")}
//             error={!!errors.companyAddress}
//             helperText={errors.companyAddress?.message}
//           />
//         </Grid>

//         {/* Country - FIXED */}
//         <Grid size={{ xs: 12 }}>
//           <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//             Country <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//           </InputLabel>
//           <FormControl fullWidth size="small" error={!!errors.country}>
//             <Select
//               value={selectedCountry || ""} // ← controlled value
//               onChange={(e) =>
//                 setValue("country", e.target.value, { shouldValidate: true })
//               }
//               displayEmpty
//               sx={{
//                 "& .MuiOutlinedInput-notchedOutline": {
//                   borderColor: "var(--color-border-strong)",
//                 },
//                 "&:hover .MuiOutlinedInput-notchedOutline": {
//                   borderColor: "var(--color-black)",
//                 },
//                 "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
//                   borderColor: "var(--color-primary)",
//                 },
//               }}
//             >
//               <MenuItem value="" disabled>
//                 -- Select Country --
//               </MenuItem>
//               {countriesData.length > 0 ? (
//                 countriesData.map((countryName, index) => (
//                   <MenuItem key={index} value={countryName}>
//                     {countryName}
//                   </MenuItem>
//                 ))
//               ) : (
//                 <MenuItem disabled>No countries available</MenuItem>
//               )}
//             </Select>
//             <FormHelperText>{errors.country?.message}</FormHelperText>
//           </FormControl>
//         </Grid>

//         {/* Currency */}
//         <Grid size={{ xs: 12 }}>
//           <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//             Currency <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//           </InputLabel>
//           <CustomTextField
//             fullWidth
//             size="small"
//             value={currency || ""}
//             placeholder="Auto-filled based on country"
//             InputProps={{ readOnly: true }}
//             error={!!errors.currency}
//             helperText={
//               currencyLoading
//                 ? "Fetching currency..."
//                 : errors.currency?.message
//             }
//           />
//         </Grid>

//         {/* Start Time */}
//         <Grid size={{ xs: 12 }}>
//           <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//             Start Time <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//           </InputLabel>
//           <CustomTextField
//             type="time"
//             fullWidth
//             size="small"
//             {...register("workStartTime")}
//             error={!!errors.workStartTime}
//             helperText={errors.workStartTime?.message}
//           />
//         </Grid>

//         {/* End Time */}
//         <Grid size={{ xs: 12 }}>
//           <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//             End Time <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//           </InputLabel>
//           <CustomTextField
//             type="time"
//             fullWidth
//             size="small"
//             {...register("workEndTime")}
//             error={!!errors.workEndTime}
//             helperText={errors.workEndTime?.message}
//           />
//         </Grid>

//         {/* Logo */}
//         <Grid size={{ xs: 12 }}>
//           <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
//             Company Logo <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
//           </InputLabel>
//           <Box
//             sx={{
//               border: "2px dashed var(--color-neutral-200-alt7)",
//               borderRadius: 2,
//               p: 2,
//               textAlign: "center",
//               cursor: "pointer",
//               // bgcolor: "var(--color-surface)",
//             }}
//             onClick={() => setLogoPickerOpen(true)}
//           >
//             {preview ? (
//               <Box
//                 display="flex"
//                 flexDirection="column"
//                 justifyContent="center"
//                 alignItems="center"
//               >
//                 <Box
//                   sx={{
//                     width: 160,
//                     height: 80,
//                     borderRadius: 1,
//                     overflow: "hidden",
//                     flexShrink: 0, // important for flex layouts
//                     border: "1px solid var(--color-neutral-200-alt7)",
//                     bgcolor: "transparent",
//                   }}
//                 >
//                   <img
//                     src={preview}
//                     alt="Logo Preview"
//                     style={{
//                       width: "100%",
//                       height: "100%",
//                       objectFit: "contain",
//                       display: "block",
//                     }}
//                   />
//                 </Box>
//                 <Typography
//                   sx={{ mt: 2, fontWeight: 500, color: "var(--color-red-500)" }}
//                   variant="body2"
//                 >
//                   TAP TO CHANGE LOGO !
//                 </Typography>
//               </Box>
//             ) : (
//               <Typography variant="body1">Click to upload logo</Typography>
//             )}
//           </Box>
//         </Grid>
//       </Grid>

//       <SquareImagePickerDialog
//         open={logoPickerOpen}
//         title="Select company logo"
//         aspect={7 / 1.7}
//         aspectLabel="6:1.5"
//         onClose={() => setLogoPickerOpen(false)}
//         onPick={handleLogoPicked}
//       />

//       <Stack direction="row" justifyContent="center" spacing={2} mt={4}>
//         <PrimaryButton
//           onClick={handleSubmit(onSubmit)}
//           disabled={loading || isSubmitting}
//         >
//           {loading || isSubmitting ? "Updating..." : "Update"}
//         </PrimaryButton>
//         <ExportPdfButton onClick={onClose}>Cancel</ExportPdfButton>
//       </Stack>
//     </Box>
//   );
// }

import { useEffect, useState } from "react"; import { Box, Grid, InputLabel, TextField, Typography, Stack, FormControl, Select, MenuItem, FormHelperText, styled } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from "../../../ui/base/buttons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { companyService, profileService } from "../../../../api";
import { toastAPI } from "../../../../services/toastBridge";
import { useProfile } from "../../../../context/useProfile";
import SquareImagePickerDialog from "../../../common/SquareImagePickerDialog";

// Custom TextField styling (same as before)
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
  companyName: yup.string().required("Company Name is required"),
  companyAddress: yup.string().required("Address is required"),
  workStartTime: yup.string().required("Start Time is required"),
  workEndTime: yup.string().required("End Time is required"),
  country: yup.string().required("Country is required"),
  // currency ko schema mein nahi rakha kyunki read-only hai
});

export default function EditCompanyForm({ initialData, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(initialData?.logo || null);
  const [file, setFile] = useState(null);
  const [logoPickerOpen, setLogoPickerOpen] = useState(false);
  const [countriesData, setCountryData] = useState([]);
  const [currencyLoading, setCurrencyLoading] = useState(false);
  const { refreshProfile, updateCompanyLogo } = useProfile();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      companyName: initialData?.companyName || "",
      companyAddress: initialData?.address || "",
      workStartTime: initialData?.workStartTime || "",
      workEndTime: initialData?.workEndTime || "",
      country: "", // ← yahan blank rakho, useEffect mein set karenge
      currency: initialData?.currency || "",
    },
  });

  const selectedCountry = watch("country");
  const currency = watch("currency");

  // Fetch countries
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await companyService.getCountry();
        const countries = res?.countries || [];
        setCountryData(countries);

        // Important: backend se aaya country list mein hai ya nahi → check & set
        const backendCountry = initialData?.country || "India";
        if (countries.includes(backendCountry)) {
          setValue("country", backendCountry, { shouldValidate: true });
        } else {
          // console.warn(`Country "${backendCountry}" not found in list`);
          setValue("country", "India"); // fallback
        }
      } catch (error) {
        console.error("Fetch countries failed:", error);
      }
    };

    fetchCountries();
  }, [initialData?.country, setValue]);

  // Auto uppercase currency (same)
  useEffect(() => {
    if (currency) {
      setValue("currency", currency.toUpperCase(), { shouldValidate: true });
    }
  }, [currency, setValue]);

  // Fetch currency when country changes
  useEffect(() => {
    const fetchCurrency = async () => {
      if (!selectedCountry) return;

      setCurrencyLoading(true);
      try {
        const res = await companyService.getCurrencyByCountry(selectedCountry);
        const currencyValue =
          res?.currency || res?.data?.currency || res?.data || "";

        if (currencyValue) {
          setValue("currency", currencyValue.toUpperCase(), {
            shouldValidate: true,
            shouldDirty: true,
          });
        }
      } catch (error) {
        console.error("Fetch currency failed:", error);
      } finally {
        setCurrencyLoading(false);
      }
    };

    fetchCurrency();
  }, [selectedCountry, setValue]);

  const handleLogoPicked = ({ file: selected, previewUrl }) => {
    if (!selected) return;
    setFile(selected);
    setPreview(previewUrl);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("companyName", data.companyName);
      formData.append("companyAddress", data.companyAddress);
      formData.append("workStartTime", data.workStartTime); // typo fix
      formData.append("workEndTime", data.workEndTime);
      formData.append("country", data.country);
      if (file && (file instanceof File || file instanceof Blob)) {
        formData.append("logo", file);
      }

      const res = await profileService.updateCompanyProfile(
        formData,
      );

      if (res?.success) {
        const nextLogoUrl =
          res?.data?.companyDetail?.logo ||
          res?.data?.logo ||
          res?.companyLogo ||
          res?.logo ||
          null;
        if (nextLogoUrl) updateCompanyLogo(nextLogoUrl);
        refreshProfile();
        onClose();
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      toastAPI.error(err.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        {/* Company Name */}
        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Company Name <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <CustomTextField
            fullWidth
            size="small"
            {...register("companyName")}
            error={!!errors.companyName}
            helperText={errors.companyName?.message}
          />
        </Grid>

        {/* Company Address */}
        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Company Address <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <CustomTextField
            fullWidth
            size="small"
            multiline
            rows={3}
            {...register("companyAddress")}
            error={!!errors.companyAddress}
            helperText={errors.companyAddress?.message}
          />
        </Grid>

        {/* Country - FIXED */}
        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Country <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <FormControl fullWidth size="small" error={!!errors.country}>
            <Select
              value={selectedCountry || ""} // ← controlled value
              onChange={(e) =>
                setValue("country", e.target.value, { shouldValidate: true })
              }
              displayEmpty
              sx={{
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
            >
              <MenuItem value="" disabled>
                -- Select Country --
              </MenuItem>
              {countriesData.length > 0 ? (
                countriesData.map((countryName, index) => (
                  <MenuItem key={index} value={countryName}>
                    {countryName}
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>No countries available</MenuItem>
              )}
            </Select>
            <FormHelperText>{errors.country?.message}</FormHelperText>
          </FormControl>
        </Grid>

        {/* Currency */}
        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Currency <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <CustomTextField
            fullWidth
            size="small"
            value={currency || ""}
            placeholder="Auto-filled based on country"
            InputProps={{ readOnly: true }}
            error={!!errors.currency}
            helperText={
              currencyLoading
                ? "Fetching currency..."
                : errors.currency?.message
            }
          />
        </Grid>

        {/* Start Time */}
        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Start Time <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <CustomTextField
            type="time"
            fullWidth
            size="small"
            {...register("workStartTime")}
            error={!!errors.workStartTime}
            helperText={errors.workStartTime?.message}
          />
        </Grid>

        {/* End Time */}
        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            End Time <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <CustomTextField
            type="time"
            fullWidth
            size="small"
            {...register("workEndTime")}
            error={!!errors.workEndTime}
            helperText={errors.workEndTime?.message}
          />
        </Grid>

        {/* Logo */}
        <Grid size={{ xs: 12 }}>
          <InputLabel sx={{ mb: 1, fontWeight: 500 }}>
            Company Logo <span style={{ color: "var(--color-red-500-alt7)" }}>*</span>
          </InputLabel>
          <Box
            sx={{
              border: "2px dashed var(--color-neutral-200-alt7)",
              borderRadius: 2,
              p: 2,
              textAlign: "center",
              cursor: "pointer",
              // bgcolor: "var(--color-surface)",
            }}
            onClick={() => setLogoPickerOpen(true)}
          >
            {preview ? (
              <Box
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
              >
                <Box
                  sx={{
                    width: 160,
                    height: 80,
                    borderRadius: 1,
                    overflow: "hidden",
                    flexShrink: 0, // important for flex layouts
                    border: "1px solid var(--color-neutral-200-alt7)",
                    bgcolor: "transparent",
                  }}
                >
                  <img
                    src={preview}
                    alt="Logo Preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                </Box>
                <Typography
                  sx={{ mt: 2, fontWeight: 500, color: "var(--color-red-500)" }}
                  variant="body2"
                >
                  TAP TO CHANGE LOGO !
                </Typography>
              </Box>
            ) : (
              <Typography variant="body1">Click to upload logo</Typography>
            )}
          </Box>
        </Grid>
      </Grid>

      <SquareImagePickerDialog
        open={logoPickerOpen}
        title="Select company logo"
        noCrop
        onClose={() => setLogoPickerOpen(false)}
        onPick={handleLogoPicked}
      />

      <Stack direction="row" justifyContent="center" spacing={2} mt={4}>
        <PrimaryButton
          onClick={handleSubmit(onSubmit)}
          disabled={loading || isSubmitting}
        >
          {loading || isSubmitting ? "Updating..." : "Update"}
        </PrimaryButton>
        <ExportPdfButton onClick={onClose}>Cancel</ExportPdfButton>
      </Stack>
    </Box>
  );
}

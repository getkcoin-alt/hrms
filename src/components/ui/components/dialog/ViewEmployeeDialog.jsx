// // components/dialogs/ViewEmployeeDialog.jsx - PERFECT API MAPPING
// import { Dialog, DialogContent, Box, Typography, Avatar, Chip, Divider, Button, Stack, IconButton } from "@mui/material";
// import CloseIcon from "@mui/icons-material/Close";
// import {
//   ActiveButton,
//   ExportPdfButton,
//   PrimaryButton,
// } from "../../base/buttons";
// import ViewEmployee from "/assets/icons/ViewEmployee.svg";
// import DefaultEmployeeAvatar from "/assets/images/dummy-user.png";
// import { useState, useEffect } from "react";
// import dayjs from 'dayjs'; // ✅ ADDED: Date formatting
// import html2pdf from "html2pdf.js";
// import employeeService from "../../../../api/services/employee.service";
// // import { toastAPI } from "../../../../services/toastBridge";
// import CardShimmer from "../../../common/shimmer/CardShimmer";
// import ImageShimmer from "../../../common/shimmer/ImageShimmer";

// export default function ViewEmployeeDialog({ open, onClose, employeeId }) {
//   const [employee, setEmployee] = useState(null);
//   const [loading, setLoading] = useState(false);

//   // ✅ Fetch employee by ID
//   useEffect(() => {
//     if (open && employeeId) {
//       fetchEmployee(employeeId);
//     } else {
//       setEmployee(null);
//     }
//   }, [open, employeeId]);

//   const fetchEmployee = async (id) => {
//     setLoading(true);
//     try {
//       // console.log("🔍 Fetching employee ID:", id);
//       const response = await employeeService.getEmployee(id);
//       // console.log("📥 API Response:", response.data.image);

//       if (response?.success) {
//         const apiData = response.data;
//         const empData = {
//           name: `${apiData.firstName} ${apiData.lastName || ''}`.trim() || '-',
//           status: apiData.status === "Active" ? "Active" : "Inactive",
//           role: apiData.designation || apiData.role || "-",
//           id: apiData.userId || apiData.employeeId || '-',
//           username: `@${apiData.firstName?.toLowerCase()}${apiData.lastName ? apiData.lastName[0].toLowerCase() : ''}`,
//           email: apiData.email || '-',
//           department: apiData.department || '-',
//           hireDate: apiData.dateOfHiring 
//             ? dayjs(apiData.dateOfHiring).format('MMM-DD-YYYY') 
//             : '-',
//           type: apiData.role === 'employee' ? 'Full-time' : '-',
//           phone: apiData.phoneNumber || '-',
//           avatar: apiData.image
//             ? apiData.image
//             : DefaultEmployeeAvatar,
//         };
//         // console.log("✅ Mapped employee:", empData);
//         setEmployee(empData);
//       } else {
//         // toastAPI.error("Employee not found");
//         setEmployee(null);
//       }
//     } catch (error) {
//       console.error("Failed to fetch employee:", error);
//       // toastAPI.error("Failed to load employee details");
//       setEmployee(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleClose = () => {
//     setEmployee(null);
//     setLoading(false);
//     onClose();
//   };

//   const toSafeFilePart = (value) =>
//     String(value || "")
//       .trim()
//       .replace(/\s+/g, "_")
//       .replace(/[^a-zA-Z0-9_-]/g, "");

//   const handleDownloadPdf = () => {
//     const content = document.getElementById("employeeDetails");
//     if (!content || !employee) return;

//     const dateStamp = dayjs().format("YYYY-MM-DD");
//     const namePart = toSafeFilePart(employee.name) || "Employee";
//     const filename = `Employee_${namePart}_${dateStamp}.pdf`;

//     html2pdf()
//       .set({
//         margin: [12, 12, 16, 12],
//         filename,
//         image: { type: "jpeg", quality: 0.98 },
//         html2canvas: { scale: 2, useCORS: true, allowTaint: true },
//         jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
//         pagebreak: { mode: ["css", "legacy"] },
//       })
//       .from(content)
//       .save();
//   };

//   if (!open) return null;

//   return (
//     <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
//       <DialogContent sx={{ p: 4, position: "relative" }}>
//         {/* Close Icon */}
//         <IconButton
//           onClick={handleClose}
//           sx={{ position: "absolute", right: 8, top: 8, color: "var(--color-neutral-400-alt2).500" }}
//           disabled={loading}
//         >
//           <CloseIcon />
//         </IconButton>

//         {loading && !employee ? (
//           <Box sx={{ p: 2 }}>
//             <CardShimmer height={180} lines={4} />
//             <Box sx={{ mt: 3 }}>
//               <ImageShimmer height={220} />
//             </Box>
//           </Box>
//         ) : employee ? (
//           <>
//             <Box id="employeeDetails" sx={{ bgcolor: "var(--color-surface)" }}>
//               {/* Profile Section */}
//               <Box textAlign="center" mb={3}>
//                 <img
//                   src={employee.avatar}
//                   alt={employee.name}
//                   onError={(e) => {
//                     e.currentTarget.src = DefaultEmployeeAvatar;
//                   }}
//                   style={{
//                     width: "180px",
//                     height: "180px",
//                     borderRadius: "50%",
//                     mx: "auto",
//                     mb: 2,
//                     border: "4px solid var(--color-border)",
//                     bgcolor: "var(--color-primary)",
//                     fontSize: "2rem",
//                     objectFit: "cover",
//                   }}
//                 />
//                 <Typography variant="h5" fontWeight="bold" mb={1}>
//                   {employee.name}
//                   <Chip
//                     label={employee.status}
//                     color={employee.status === "Active" ? "success" : "error"}
//                     variant="outlined"
//                     sx={{ ml: 1 }}
//                   />
//                 </Typography>
//                 <Typography variant="body1" color="text.secondary">
//                   {employee.role}
//                   <Chip label={`ID: ${employee.id}`} size="small" sx={{ ml: 1 }} />
//                 </Typography>
//               </Box>

//               <Divider sx={{ my: 1.5 }} />

//               {/* Details Section */}
//               <Stack spacing={1.5}>
//                 <Box display="flex" justifyContent="space-between">
//                   <Typography color="text.secondary">Username</Typography>
//                   <Typography fontWeight="medium">{employee.username}</Typography>
//                 </Box>
//                 <Divider />

//                 <Box display="flex" justifyContent="space-between">
//                   <Typography color="text.secondary">Email</Typography>
//                   <Typography fontWeight="medium">{employee.email}</Typography>
//                 </Box>
//                 <Divider />

//                 <Box display="flex" justifyContent="space-between">
//                   <Typography color="text.secondary">Department</Typography>
//                   <Typography fontWeight="medium">{employee.department}</Typography>
//                 </Box>
//                 <Divider />

//                 <Box display="flex" justifyContent="space-between">
//                   <Typography color="text.secondary">Date Of Hire</Typography>
//                   <Typography fontWeight="medium">{employee.hireDate}</Typography>
//                 </Box>
//                 <Divider />

//                 <Box display="flex" justifyContent="space-between">
//                   <Typography color="text.secondary">Type</Typography>
//                   <Typography fontWeight="medium">{employee.type}</Typography>
//                 </Box>
//                 <Divider />

//                 <Box display="flex" justifyContent="space-between">
//                   <Typography color="text.secondary">Contact No:</Typography>
//                   <Typography fontWeight="medium">{employee.phone}</Typography>
//                 </Box>
//               </Stack>

//               <Divider sx={{ my: 1.5 }} />
//             </Box>

//             {/* Action Buttons */}
//             <Stack direction="row" spacing={2} justifyContent="center" mt={4}>
//               <PrimaryButton variant="outlined" onClick={handleDownloadPdf}>
//                 Print
//               </PrimaryButton>
//               <ExportPdfButton variant="outlined" onClick={handleClose}>
//                 Close
//               </ExportPdfButton>
//             </Stack>
//           </>
//         ) : (
//           <Box textAlign="center" p={4}>
//             <Typography color="error" mb={2}>
//               Employee not found
//             </Typography>
//             <PrimaryButton onClick={handleClose}>Close</PrimaryButton>
//           </Box>
//         )}
//       </DialogContent>
//     </Dialog>
//   );
// }

// components/dialogs/ViewEmployeeDialog.jsx - PERFECT API MAPPING
import { Dialog, DialogContent, Box, Typography, Avatar, Chip, Divider, Button, Stack, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {
  ActiveButton,
  ExportPdfButton,
  PrimaryButton,
} from "../../base/buttons";
import ViewEmployee from "/assets/icons/ViewEmployee.svg";
import DefaultEmployeeAvatar from "/assets/images/dummy-user.png";
import { useState, useEffect } from "react";
import dayjs from 'dayjs'; // ✅ ADDED: Date formatting
import html2pdf from "html2pdf.js";
import employeeService from "../../../../api/services/employee.service";
// import { toastAPI } from "../../../../services/toastBridge";
import CardShimmer from "../../../common/shimmer/CardShimmer";
import ImageShimmer from "../../../common/shimmer/ImageShimmer";

export default function ViewEmployeeDialog({ open, onClose, employeeId }) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch employee by ID
  useEffect(() => {
    if (open && employeeId) {
      fetchEmployee(employeeId);
    } else {
      setEmployee(null);
    }
  }, [open, employeeId]);

  const fetchEmployee = async (id) => {
    setLoading(true);
    try {
      // console.log("🔍 Fetching employee ID:", id);
      const response = await employeeService.getEmployee(id);
      // console.log("📥 API Response:", response.data.image);

      if (response?.success) {
        const apiData = response.data;
        const empData = {
          name: `${apiData.firstName} ${apiData.lastName || ''}`.trim() || '-',
          status: apiData.status === "Active" ? "Active" : "Inactive",
          role: apiData.designation || apiData.role || "-",
          id: apiData.userId || apiData.employeeId || '-',
          username: `@${apiData.firstName?.toLowerCase()}${apiData.lastName ? apiData.lastName[0].toLowerCase() : ''}`,
          email: apiData.email || '-',
          department: apiData.department || '-',
          hireDate: apiData.dateOfHiring
            ? dayjs(apiData.dateOfHiring).format('MMM-DD-YYYY')
            : '-',
          type: apiData.role === 'employee' ? 'Full-time' : '-',
          phone: apiData.phoneNumber || '-',
          avatar: apiData.image
            ? apiData.image
            : DefaultEmployeeAvatar,
        };
        // console.log("✅ Mapped employee:", empData);
        setEmployee(empData);
      } else {
        // toastAPI.error("Employee not found");
        setEmployee(null);
      }
    } catch (error) {
      console.error("Failed to fetch employee:", error);
      // toastAPI.error("Failed to load employee details");
      setEmployee(null);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmployee(null);
    setLoading(false);
    onClose();
  };

  const toSafeFilePart = (value) =>
    String(value || "")
      .trim()
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_-]/g, "");

  const handleDownloadPdf = async () => {
    const content = document.getElementById("employeeDetails");
    if (!content || !employee) return;

    // Convert cross-origin image to base64 so html2canvas can render it
    const img = content.querySelector("img");
    if (img && img.src && !img.src.startsWith("data:")) {
      try {
        const response = await fetch(img.src, { mode: "cors" });
        const blob = await response.blob();
        const dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
        img.src = dataUrl;
      } catch {
        // If CORS fetch fails, use default avatar as fallback
        img.src = DefaultEmployeeAvatar;
      }
    }

    const dateStamp = dayjs().format("YYYY-MM-DD");
    const namePart = toSafeFilePart(employee.name) || "Employee";
    const filename = `Employee_${namePart}_${dateStamp}.pdf`;

    html2pdf()
      .set({
        margin: [12, 12, 16, 12],
        filename,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, allowTaint: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] },
      })
      .from(content)
      .save();
  };

  if (!open) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogContent sx={{ p: 4, position: "relative" }}>
        {/* Close Icon */}
        <IconButton
          onClick={handleClose}
          sx={{ position: "absolute", right: 8, top: 8, color: "var(--color-neutral-400-alt2).500" }}
          disabled={loading}
        >
          <CloseIcon />
        </IconButton>

        {loading && !employee ? (
          <Box sx={{ p: 2 }}>
            <CardShimmer height={180} lines={4} />
            <Box sx={{ mt: 3 }}>
              <ImageShimmer height={220} />
            </Box>
          </Box>
        ) : employee ? (
          <>
            <Box id="employeeDetails" sx={{ bgcolor: "var(--color-surface)" }}>
              {/* Profile Section */}
              <Box textAlign="center" mb={3}>
                <img
                  src={employee.avatar}
                  alt={employee.name}
                  onError={(e) => {
                    e.currentTarget.src = DefaultEmployeeAvatar;
                  }}
                  style={{
                    width: "180px",
                    height: "180px",
                    borderRadius: "50%",
                    mx: "auto",
                    mb: 2,
                    border: "4px solid var(--color-border)",
                    bgcolor: "var(--color-primary)",
                    fontSize: "2rem",
                    objectFit: "cover",
                  }}
                />
                <Typography variant="h5" fontWeight="bold" mb={1}>
                  {employee.name}
                  <Chip
                    label={employee.status}
                    color={employee.status === "Active" ? "success" : "error"}
                    variant="outlined"
                    sx={{ ml: 1 }}
                  />
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {employee.role}
                  <Chip label={`ID: ${employee.id}`} size="small" sx={{ ml: 1 }} />
                </Typography>
              </Box>

              <Divider sx={{ my: 1.5 }} />

              {/* Details Section */}
              <Stack spacing={1.5}>
                <Box display="flex" justifyContent="space-between">
                  <Typography color="text.secondary">Username</Typography>
                  <Typography fontWeight="medium">{employee.username}</Typography>
                </Box>
                <Divider />

                <Box display="flex" justifyContent="space-between">
                  <Typography color="text.secondary">Email</Typography>
                  <Typography fontWeight="medium">{employee.email}</Typography>
                </Box>
                <Divider />

                <Box display="flex" justifyContent="space-between">
                  <Typography color="text.secondary">Department</Typography>
                  <Typography fontWeight="medium">{employee.department}</Typography>
                </Box>
                <Divider />

                <Box display="flex" justifyContent="space-between">
                  <Typography color="text.secondary">Date Of Hire</Typography>
                  <Typography fontWeight="medium">{employee.hireDate}</Typography>
                </Box>
                <Divider />

                <Box display="flex" justifyContent="space-between">
                  <Typography color="text.secondary">Type</Typography>
                  <Typography fontWeight="medium">{employee.type}</Typography>
                </Box>
                <Divider />

                <Box display="flex" justifyContent="space-between">
                  <Typography color="text.secondary">Contact No:</Typography>
                  <Typography fontWeight="medium">{employee.phone}</Typography>
                </Box>
              </Stack>

              <Divider sx={{ my: 1.5 }} />
            </Box>

            {/* Action Buttons */}
            <Stack direction="row" spacing={2} justifyContent="center" mt={4}>
              <PrimaryButton variant="outlined" onClick={handleDownloadPdf}>
                Print
              </PrimaryButton>
              <ExportPdfButton variant="outlined" onClick={handleClose}>
                Close
              </ExportPdfButton>
            </Stack>
          </>
        ) : (
          <Box textAlign="center" p={4}>
            <Typography color="error" mb={2}>
              Employee not found
            </Typography>
            <PrimaryButton onClick={handleClose}>Close</PrimaryButton>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

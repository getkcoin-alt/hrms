// import React, { useState, useEffect } from "react";
// import { Box, Grid, Stack, Typography, Chip, Divider } from "@mui/material";
// import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
// import GlobalTable from "../../components/common/GlobalTable";
// import { PrimaryButton } from "../../components/ui/base/buttons";
// import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
// import { OrangeButton } from "../../components/ui/base/CustomButton";
// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// import ArticleIcon from "@mui/icons-material/Article";
// import adminDashboardService from "../../api/services/adminDashboard.service";
// import { toastAPI } from "../../services/toastBridge";
// import { formatDateDMY } from "../../utils/dateFormat";
// import CardShimmer from "../../components/common/shimmer/CardShimmer";
// import TableShimmer from "../../components/common/shimmer/TableShimmer";
// import { Warning } from "@mui/icons-material";

// /* ---------------- SMALL INFO ITEM ---------------- */
// const Info = ({ label, value, color = "text.primary" }) => (
//   <Stack
//     direction="row"
//     alignItems="center"
//     spacing={1}
//     mb={1.5}
//     sx={{ whiteSpace: "nowrap" }}
//   >
//     <Typography variant="body2" color="text.secondary" sx={{ minWidth: 180 }}>
//       {label}
//     </Typography>
//     <Typography variant="body2" color="text.secondary">
//       :
//     </Typography>
//     <Typography variant="body2" fontWeight={500} color={color}>
//       {value}
//     </Typography>
//   </Stack>
// );

// /* ---------------- COMPONENT ---------------- */
// export default function MySubscription() {
//   const [currentPlan, setCurrentPlan] = useState(null);
//   const [availablePlans, setAvailablePlans] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [invoiceLoading, setInvoiceLoading] = useState(false);
//   const [error, setError] = useState(null);

//   // Fetch real data from API
//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       setError(null);
//       try {
//         const res = await adminDashboardService.MySubscription();
//         if (res?.success && res.data) {
//           setCurrentPlan(res.data.currentPlan);
//           setAvailablePlans(res.data.availablePlans || []);
//         } else {
//           setError(res?.message || "Failed to load subscription");
//         }
//       } catch (err) {
//         toastAPI.error(err.response.data.message);
//         setError("Something went wrong");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, []);

//   const handleDownloadInvoice = async () => {
//     try {
//       setInvoiceLoading(true);

//       const response = await adminDashboardService.GenerateInvoicePdf();

//       if (response?.success && response.downloadUrl) {
//         // 👇 new tab open
//         window.open(response.downloadUrl, "_blank");
//       } else {
//         toastAPI.error("Failed to generate invoice");
//       }
//     } catch (err) {
//       toastAPI.error(err?.response?.data?.message || "Something went wrong");
//     } finally {
//       setInvoiceLoading(false);
//     }
//   };

//   // Dynamically generate table columns from available plans
//   const columns = React.useMemo(() => {
//     const planColumns = availablePlans.map((plan) => ({
//       id: plan.planName.toLowerCase(),
//       label: plan.planName,
//       align: "center",
//       minWidth: 120,
//       renderCell: (row) => renderValue(row[plan.planName.toLowerCase()]),
//     }));

//     return [
//       { id: "feature", label: "Features", minWidth: 320 },
//       ...planColumns,
//     ];
//   }, [availablePlans]);

//   // Transform features into rows dynamically
//   const featureRows = React.useMemo(() => {
//     if (!availablePlans.length) return [];

//     // Collect all unique feature names
//     const allFeatures = new Set();
//     availablePlans.forEach((plan) => {
//       plan.features.forEach((f) => allFeatures.add(f.featuresName));
//     });

//     return Array.from(allFeatures).map((featureName) => {
//       const row = { feature: featureName };
//       availablePlans.forEach((plan) => {
//         row[plan.planName.toLowerCase()] = plan.features.some(
//           (f) => f.featuresName === featureName,
//         );
//       });
//       return row;
//     });
//   }, [availablePlans]);

//   const renderValue = (value) => {
//     if (value === true)
//       return <span style={{ color: "var(--color-green-600-alt2)" }}>✔</span>;
//     if (value === false)
//       return <span style={{ color: "var(--color-red-400)" }}>✖</span>;
//     return value || "—";
//   };

//   if (loading) {
//     return (
//       <Box>
//         <Box
//           border={1}
//           borderColor="var(--color-neutral-100)"
//           p={3}
//           borderRadius={2}
//           mb={4}
//         >
//           <CardShimmer height={80} lines={0} />
//           <Box mt={3}>
//             <CardShimmer height={160} lines={2} />
//           </Box>
//         </Box>
//         <TableShimmer rows={5} columns={4} />
//       </Box>
//     );
//   }

//   if (error) {
//     return (
//       <Box>
//         {/* <GlobalBreadcrumb /> */}
//         <Typography color="error" sx={{ mt: 3 }}>
//           {error}
//         </Typography>
//       </Box>
//     );
//   }

//   return (
//     <Box>
//       {/* Header */}
//       <Box mb={3}>
//         {/* <GlobalBreadcrumb /> */}
//         <Typography variant="h6" fontWeight={600}>
//           My Subscription
//         </Typography>
//       </Box>

//       {/* Current Plan */}
//       {currentPlan && (
//         <Box
//           border={1}
//           borderColor="var(--color-neutral-100)"
//           p={3}
//           borderRadius={2}
//         >
//           <Stack
//             direction="row"
//             justifyContent="space-between"
//             alignItems="center"
//             mb={2}
//           >
//             <Stack direction="row" spacing={1.5} alignItems="center">
//               <Typography fontWeight={600}>Subscription Name</Typography>
//               <OrangeButton
//                 children={currentPlan.planName}
//                 size="small"
//                 sx={{
//                   bgcolor: "var(--color-amber-400-alt2)",
//                   color: "var(--color-surface)",
//                   fontWeight: 500,
//                 }}
//               />

//               <OrangeButton
//                 startIcon={
//                   currentPlan.status === "Expired" ? (
//                     <Warning sx={{ color: "white" }} />
//                   )
//                   :
//                   (
//                     <CheckCircleIcon sx={{ color: "var(--color-green-600)" }} />
//                   )
//                 }
//                 children={currentPlan.status}
//                 size="small"
//                 sx={{
//                   bgcolor: `${currentPlan.status === "Expired" ? "var(--color-red-600)" : "var(--color-green-50)"}`,
//                   color: `${currentPlan.status === "Expired" ? "white" : "var(--color-green-600)"}`,
//                   fontWeight: 500,
//                 }}
//               />
//             </Stack>
//           </Stack>

//           <Divider sx={{ mb: 3 }} />

//           <Grid container spacing={3} sx={{ mb: 3 }}>
//             <Grid size={{ xs: 12, md: 4 }}>
//               <Info
//                 label="Subscription Start Date"
//                 value={formatDateDMY(currentPlan.startDate, "—")}
//               />
//               <Info
//                 label="Subscription End Date"
//                 value={formatDateDMY(currentPlan.endDate, "—")}
//               />
//               <Info
//                 label="Days Left"
//                 value={`${currentPlan.daysLeft} Days Left`}
//                 color="success.main"
//               />
//             </Grid>

//             <Grid size={{ xs: 12, md: 4 }}>
//               <Info label="Amount" value={`₹ ${currentPlan.amount}`} />
//               <Info label="Billing Cycle" value={currentPlan.billingCycle} />
//               <Info label="User Limit" value={currentPlan.userLimit} />
//             </Grid>

//             <Grid size={{ xs: 12, md: 4 }}>
//               <Info
//                 label="Payment Status"
//                 value={currentPlan.paymentStatus}
//                 color="warning.main"
//               />
//               <Info
//                 label="Payment Method"
//                 value={currentPlan.paymentMethod || "-"}
//               />
//             </Grid>
//           </Grid>

//           <PrimaryButton
//             startIcon={!invoiceLoading && <ArticleIcon />}
//             onClick={handleDownloadInvoice}
//             disabled={invoiceLoading}
//           >
//             {invoiceLoading ? (
//               <ShimmerBlock width={120} height={14} radius={8} />
//             ) : (
//               "Download Invoice"
//             )}
//           </PrimaryButton>
//         </Box>
//       )}

//       {/* Other Subscription Details Table */}
//       <Typography variant="h6" fontWeight={600} sx={{ mt: 4, mb: 2 }}>
//         Other Subscription Details
//       </Typography>

//       {featureRows.length === 0 ? (
//         <Box
//           sx={{
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//             justifyContent: "center",
//             minHeight: "400px",
//             gap: 3,
//             py: 8,
//             textAlign: "center",
//           }}
//         >
//           <img
//             src="/assets/images/NoData.svg"
//             alt="No data"
//             style={{ maxWidth: "320px" }}
//           />
//           <Typography variant="h6" color="text.secondary">
//             No other plans available
//           </Typography>
//         </Box>
//       ) : (
//         <GlobalTable
//           columns={columns}
//           data={featureRows}
//           loading={false}
//           pagination={false}
//         />
//       )}
//     </Box>
//   );
// }

import React, { useState, useEffect } from "react";
import { Box, Grid, Stack, Typography, Chip, Divider } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
import { OrangeButton } from "../../components/ui/base/CustomButton";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArticleIcon from "@mui/icons-material/Article";
import adminDashboardService from "../../api/services/adminDashboard.service";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY } from "../../utils/dateFormat";
import CardShimmer from "../../components/common/shimmer/CardShimmer";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import { Warning } from "@mui/icons-material";

/* ---------------- SMALL INFO ITEM ---------------- */
const Info = ({ label, value, color = "text.primary" }) => (
  <Stack
    direction="row"
    alignItems="center"
    spacing={1}
    mb={1.5}
    sx={{ whiteSpace: "nowrap" }}
  >
    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 180 }}>
      {label}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      :
    </Typography>
    <Typography variant="body2" fontWeight={500} color={color}>
      {value}
    </Typography>
  </Stack>
);

/* ---------------- COMPONENT ---------------- */
export default function MySubscription() {
  const [currentPlan, setCurrentPlan] = useState(null);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch real data from API
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await adminDashboardService.MySubscription();
        if (res?.success && res.data) {
          setCurrentPlan(res.data.currentPlan);
          setAvailablePlans(res.data.availablePlans || []);
        } else {
          setError(res?.message || "Failed to load subscription");
        }
      } catch (err) {
        toastAPI.error(err.response.data.message);
        setError("Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDownloadInvoice = async () => {
    try {
      setInvoiceLoading(true);

      const response = await adminDashboardService.DownloadInvoice();

      if (response?.success && response.downloadUrl) {
        window.open(response.downloadUrl, "_blank");
      } else {
        toastAPI.error("Failed to generate invoice");
      }
    } catch (err) {
      toastAPI.error(err?.response?.data?.message || "Failed to download invoice");
    } finally {
      setInvoiceLoading(false);
    }
  };

  // Dynamically generate table columns from available plans
  const columns = React.useMemo(() => {
    const planColumns = availablePlans.map((plan) => ({
      id: plan.planName.toLowerCase(),
      label: plan.planName,
      align: "center",
      minWidth: 120,
      renderCell: (row) => renderValue(row[plan.planName.toLowerCase()]),
    }));

    return [
      { id: "feature", label: "Features", minWidth: 320 },
      ...planColumns,
    ];
  }, [availablePlans]);

  // Transform features into rows dynamically
  const featureRows = React.useMemo(() => {
    if (!availablePlans.length) return [];

    // Collect all unique feature names
    const allFeatures = new Set();
    availablePlans.forEach((plan) => {
      plan.features.forEach((f) => allFeatures.add(f.featuresName));
    });

    return Array.from(allFeatures).map((featureName) => {
      const row = { feature: featureName };
      availablePlans.forEach((plan) => {
        row[plan.planName.toLowerCase()] = plan.features.some(
          (f) => f.featuresName === featureName,
        );
      });
      return row;
    });
  }, [availablePlans]);

  const renderValue = (value) => {
    if (value === true)
      return <span style={{ color: "var(--color-green-600-alt2)" }}>✔</span>;
    if (value === false)
      return <span style={{ color: "var(--color-red-400)" }}>✖</span>;
    return value || "—";
  };

  if (loading) {
    return (
      <Box>
        <Box
          border={1}
          borderColor="var(--color-neutral-100)"
          p={3}
          borderRadius={2}
          mb={4}
        >
          <CardShimmer height={80} lines={0} />
          <Box mt={3}>
            <CardShimmer height={160} lines={2} />
          </Box>
        </Box>
        <TableShimmer rows={5} columns={4} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        {/* <GlobalBreadcrumb /> */}
        <Typography color="error" sx={{ mt: 3 }}>
          {error}
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box mb={3}>
        {/* <GlobalBreadcrumb /> */}
        <Typography variant="h6" fontWeight={600}>
          My Subscription
        </Typography>
      </Box>

      {/* Current Plan */}
      {currentPlan && (
        <Box
          border={1}
          borderColor="var(--color-neutral-100)"
          p={3}
          borderRadius={2}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Typography fontWeight={600}>Subscription Name</Typography>
              <OrangeButton
                children={currentPlan.planName}
                size="small"
                sx={{
                  bgcolor: "var(--color-amber-400-alt2)",
                  color: "var(--color-surface)",
                  fontWeight: 500,
                }}
              />

              <OrangeButton
                startIcon={
                  currentPlan.status === "Expired" ? (
                    <Warning sx={{ color: "white" }} />
                  )
                    :
                    (
                      <CheckCircleIcon sx={{ color: "var(--color-green-600)" }} />
                    )
                }
                children={currentPlan.status}
                size="small"
                sx={{
                  bgcolor: `${currentPlan.status === "Expired" ? "var(--color-red-600)" : "var(--color-green-50)"}`,
                  color: `${currentPlan.status === "Expired" ? "white" : "var(--color-green-600)"}`,
                  fontWeight: 500,
                }}
              />
            </Stack>
          </Stack>

          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Info
                label="Subscription Start Date"
                value={formatDateDMY(currentPlan.startDate, "—")}
              />
              <Info
                label="Subscription End Date"
                value={formatDateDMY(currentPlan.endDate, "—")}
              />
              <Info
                label="Days Left"
                value={`${currentPlan.daysLeft} Days Left`}
                color="success.main"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Info label="Amount" value={`₹ ${currentPlan.amount}`} />
              <Info label="Billing Cycle" value={currentPlan.billingCycle} />
              <Info label="User Limit" value={currentPlan.userLimit} />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Info
                label="Payment Status"
                value={currentPlan.paymentStatus}
                color="warning.main"
              />
              <Info
                label="Payment Method"
                value={currentPlan.paymentMethod || "-"}
              />
            </Grid>
          </Grid>

          <PrimaryButton
            startIcon={!invoiceLoading && <ArticleIcon />}
            onClick={handleDownloadInvoice}
            disabled={invoiceLoading}
          >
            {invoiceLoading ? (
              <ShimmerBlock width={120} height={14} radius={8} />
            ) : (
              "Download Invoice"
            )}
          </PrimaryButton>
        </Box>
      )}

      {/* Other Subscription Details Table */}
      <Typography variant="h6" fontWeight={600} sx={{ mt: 4, mb: 2 }}>
        Other Subscription Details
      </Typography>

      {featureRows.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            gap: 3,
            py: 8,
            textAlign: "center",
          }}
        >
          <img
            src="/assets/images/NoData.svg"
            alt="No data"
            style={{ maxWidth: "320px" }}
          />
          <Typography variant="h6" color="text.secondary">
            No other plans available
          </Typography>
        </Box>
      ) : (
        <GlobalTable
          columns={columns}
          data={featureRows}
          loading={false}
          pagination={false}
        />
      )}
    </Box>
  );
}

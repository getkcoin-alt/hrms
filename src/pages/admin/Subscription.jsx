

// import React, { useState, useEffect } from "react";
// import {
//     Box,
//     Grid,
//     Stack,
//     Typography,
//     Divider,
// } from "@mui/material";

// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// import ArticleIcon from "@mui/icons-material/Article";
// import Warning from "@mui/icons-material/Warning";
// import { PrimaryButton } from "../../components/ui/base/buttons";
// import { OrangeButton } from "../../components/ui/base/CustomButton";

// import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
// import CardShimmer from "../../components/common/shimmer/CardShimmer";

// import adminDashboardService from "../../api/services/adminDashboard.service";
// import { toastAPI } from "../../services/toastBridge";
// import { formatDateDMY } from "../../utils/dateFormat";
// import { useNavigate } from "react-router-dom";

// /* ---------------- SMALL INFO ITEM ---------------- */

// const Info = ({ label, value, color = "text.primary" }) => (
//     <Stack
//         direction="row"
//         alignItems="center"
//         spacing={1}
//         mb={1.8}
//         sx={{ whiteSpace: "nowrap" }}
//     >
//         <Typography
//             variant="body2"
//             color="text.secondary"
//             sx={{
//                 minWidth: 190,
//                 fontWeight: 500,
//             }}
//         >
//             {label}
//         </Typography>

//         <Typography variant="body2" color="text.secondary">
//             :
//         </Typography>

//         <Typography variant="body2" fontWeight={600} color={color}>
//             {value}
//         </Typography>
//     </Stack>
// );

// /* ---------------- COMPONENT ---------------- */

// export default function Subscription() {
//     const [currentPlan, setCurrentPlan] = useState(null);
//     const [availablePlans, setAvailablePlans] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [invoiceLoading, setInvoiceLoading] = useState(false);
//     const [error, setError] = useState(null);
//     const navigate = useNavigate();
//     /* ---------------- FETCH DATA ---------------- */

//     useEffect(() => {
//         const fetchData = async () => {
//             setLoading(true);
//             setError(null);

//             try {
//                 const res = await adminDashboardService.MySubscription();

//                 if (res?.success && res.data) {
//                     setCurrentPlan(res.data.currentPlan);
//                     setAvailablePlans(res.data.availablePlans || []);
//                 } else {
//                     setError(res?.message || "Failed to load subscription");
//                 }
//             } catch (err) {
//                 toastAPI.error(
//                     err?.response?.data?.message || "Something went wrong"
//                 );
//                 setError("Something went wrong");
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchData();
//     }, []);

//     /* ---------------- DOWNLOAD INVOICE ---------------- */

//     const handleDownloadInvoice = async () => {
//         try {
//             setInvoiceLoading(true);

//             const response = await adminDashboardService.DownloadInvoice();

//             if (response?.success && response.downloadUrl) {
//                 window.open(response.downloadUrl, "_blank");
//             } else {
//                 toastAPI.error("Failed to generate invoice");
//             }
//         } catch (err) {
//             toastAPI.error(
//                 err?.response?.data?.message || "Failed to download invoice"
//             );
//         } finally {
//             setInvoiceLoading(false);
//         }
//     };


//     const handleChoosePlan = (plan) => {
//         navigate("/subscription/checkout", {
//             state: {
//                 selectedPlan: plan,
//             },
//         });
//     };

//     /* ---------------- LOADING ---------------- */

//     if (loading) {
//         return (
//             <Box
//                 sx={{
//                     background: "#fafafa",
//                     minHeight: "100vh",
//                     p: 3,
//                 }}
//             >
//                 <Box
//                     border="1px solid #ECECEC"
//                     p={3}
//                     borderRadius="20px"
//                     mb={4}
//                     bgcolor="#fff"
//                 >
//                     <CardShimmer height={80} lines={0} />

//                     <Box mt={3}>
//                         <CardShimmer height={160} lines={2} />
//                     </Box>
//                 </Box>

//                 <Grid container spacing={3}>
//                     {[1, 2, 3, 4].map((item) => (
//                         <Grid
//                             key={item}
//                             size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
//                         >
//                             <CardShimmer height={320} lines={4} />
//                         </Grid>
//                     ))}
//                 </Grid>
//             </Box>
//         );
//     }

//     /* ---------------- ERROR ---------------- */

//     if (error) {
//         return (
//             <Box p={4}>
//                 <Typography color="error">{error}</Typography>
//             </Box>
//         );
//     }

//     return (
//         <Box
//             sx={{
//                 background: "#fafafa",
//                 minHeight: "100vh",
//                 p: { xs: 2, md: 3 },
//             }}
//         >
//             {/* =======================================================
//           PAGE HEADER
//       ======================================================= */}

//             <Box mb={3}>
//                 <Typography
//                     variant="h5"
//                     fontWeight={700}
//                     sx={{
//                         color: "#111827",
//                     }}
//                 >
//                     Subscription Details
//                 </Typography>
//             </Box>

//             {/* =======================================================
//           CURRENT PLAN CARD
//       ======================================================= */}

//             {currentPlan && (
//                 <Box
//                     sx={{
//                         bgcolor: "#fff",
//                         borderRadius: "20px",
//                         p: { xs: 2.5, md: 4 },
//                         border: "1px solid #ECECEC",
//                         mb: 5,
//                         boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
//                     }}
//                 >
//                     {/* TOP */}
//                     <Stack
//                         direction={{ xs: "column", sm: "row" }}
//                         justifyContent="space-between"
//                         alignItems={{
//                             xs: "flex-start",
//                             sm: "center",
//                         }}
//                         spacing={2}
//                         mb={3}
//                     >
//                         <Stack
//                             direction="row"
//                             spacing={1.5}
//                             alignItems="center"
//                             flexWrap="wrap"
//                         >
//                             <Typography fontWeight={700}>
//                                 Subscription Name
//                             </Typography>

//                             {/* PLAN */}
//                             <OrangeButton
//                                 children={currentPlan.planName}
//                                 size="small"
//                                 sx={{
//                                     bgcolor: "#F59E0B",
//                                     color: "#fff",
//                                     fontWeight: 600,
//                                     borderRadius: "10px",
//                                 }}
//                             />

//                             {/* STATUS */}
//                             <OrangeButton
//                                 startIcon={
//                                     currentPlan.status === "Expired" ? (
//                                         <Warning sx={{ color: "#fff" }} />
//                                     ) : (
//                                         <CheckCircleIcon
//                                             sx={{ color: "#16A34A" }}
//                                         />
//                                     )
//                                 }
//                                 children={currentPlan.status}
//                                 size="small"
//                                 sx={{
//                                     bgcolor:
//                                         currentPlan.status === "Expired"
//                                             ? "#DC2626"
//                                             : "#DCFCE7",

//                                     color:
//                                         currentPlan.status === "Expired"
//                                             ? "#fff"
//                                             : "#16A34A",

//                                     fontWeight: 600,
//                                     borderRadius: "10px",
//                                 }}
//                             />
//                         </Stack>
//                     </Stack>

//                     <Divider sx={{ mb: 4 }} />

//                     {/* DETAILS */}
//                     <Grid container spacing={4}>
//                         {/* LEFT */}
//                         <Grid size={{ xs: 12, md: 4 }}>
//                             <Info
//                                 label="Subscription Start Date"
//                                 value={formatDateDMY(
//                                     currentPlan.startDate,
//                                     "—"
//                                 )}
//                             />

//                             <Info
//                                 label="Subscription End Date"
//                                 value={formatDateDMY(
//                                     currentPlan.endDate,
//                                     "—"
//                                 )}
//                             />

//                             <Info
//                                 label="Remaining Days"
//                                 value={`${currentPlan.daysLeft} Days`}
//                                 color="success.main"
//                             />
//                         </Grid>

//                         {/* CENTER */}
//                         <Grid size={{ xs: 12, md: 4 }}>
//                             <Info
//                                 label="Amount"
//                                 value={`₹ ${currentPlan.amount}`}
//                             />

//                             <Info
//                                 label="Billing Cycle"
//                                 value={currentPlan.billingCycle}
//                             />

//                             <Info
//                                 label="User Limit"
//                                 value={currentPlan.userLimit}
//                             />
//                         </Grid>

//                         {/* RIGHT */}
//                         <Grid size={{ xs: 12, md: 4 }}>
//                             <Info
//                                 label="Payment Status"
//                                 value={currentPlan.paymentStatus}
//                                 color="warning.main"
//                             />

//                             <Info
//                                 label="Payment Method"
//                                 value={
//                                     currentPlan.paymentMethod || "-"
//                                 }
//                             />
//                         </Grid>
//                     </Grid>

//                     {/* BUTTON */}
//                     <Box mt={4}>
//                         <PrimaryButton
//                             startIcon={
//                                 !invoiceLoading && <ArticleIcon />
//                             }
//                             onClick={handleDownloadInvoice}
//                             disabled={invoiceLoading}
//                             sx={{
//                                 height: 46,
//                                 borderRadius: "12px",
//                                 px: 3,
//                                 fontWeight: 600,
//                             }}
//                         >
//                             {invoiceLoading ? (
//                                 <ShimmerBlock
//                                     width={120}
//                                     height={14}
//                                     radius={8}
//                                 />
//                             ) : (
//                                 "Download Invoice"
//                             )}
//                         </PrimaryButton>
//                     </Box>
//                 </Box>
//             )}

//             {/* =======================================================
//           PRICING SECTION
//       ======================================================= */}

//             <Typography
//                 variant="h5"
//                 fontWeight={700}
//                 mb={3}
//             >
//                 Subscription Plans
//             </Typography>

//             <Grid container spacing={3} alignItems="stretch">
//                 {availablePlans.map((plan) => {

//                     /* ---------------- PRICING ---------------- */

//                     const monthlyPrice =
//                         plan.pricing?.find(
//                             (p) => p.planType === "Monthly"
//                         )?.price || 0;

//                     const yearlyPrice =
//                         plan.pricing?.find(
//                             (p) => p.planType === "Yearly"
//                         )?.price || 0;

//                     /* ---------------- STATES ---------------- */

//                     const isPopular =
//                         plan.planName === "Basic";

//                     const isCurrent =
//                         currentPlan?.planName === plan.planName;

//                     return (
//                         <Grid
//                             key={plan.planId}
//                             size={{
//                                 xs: 12,
//                                 sm: 6,
//                                 md: 4,
//                             }}
//                             sx={{
//                                 display: "flex",
//                             }}
//                         >
//                             <Box
//                                 sx={{
//                                     position: "relative",

//                                     display: "flex",
//                                     flexDirection: "column",
//                                     justifyContent: "space-between",

//                                     width: "100%",
//                                     minHeight: 560,

//                                     bgcolor: "#fff",

//                                     borderRadius: "24px",

//                                     p: {
//                                         xs: 2.5,
//                                         md: 3,
//                                     },

//                                     border: isPopular
//                                         ? "2px solid #7C3AED"
//                                         : "1px solid #ECECEC",

//                                     boxShadow: isPopular
//                                         ? "0 12px 30px rgba(124,58,237,0.14)"
//                                         : "0 2px 10px rgba(0,0,0,0.04)",

//                                     transition: "all 0.3s ease",

//                                     "&:hover": {
//                                         transform: "translateY(-6px)",
//                                         boxShadow:
//                                             "0 12px 30px rgba(0,0,0,0.10)",
//                                     },
//                                 }}
//                             >
//                                 {/* TOP CONTENT */}
//                                 <Box>
//                                     {/* POPULAR BADGE */}

//                                     {isPopular && (
//                                         <Box
//                                             sx={{
//                                                 position: "absolute",
//                                                 top: -14,
//                                                 left: "50%",
//                                                 transform: "translateX(-50%)",

//                                                 bgcolor: "#7C3AED",
//                                                 color: "#fff",

//                                                 px: 2,
//                                                 py: 0.7,

//                                                 borderRadius: "999px",

//                                                 fontSize: "11px",
//                                                 fontWeight: 700,
//                                                 letterSpacing: "1px",

//                                                 whiteSpace: "nowrap",
//                                             }}
//                                         >
//                                             MOST POPULAR
//                                         </Box>
//                                     )}

//                                     {/* PLAN NAME */}

//                                     <Typography
//                                         sx={{
//                                             fontSize: {
//                                                 xs: "28px",
//                                                 md: "34px",
//                                             },
//                                             fontWeight: 700,
//                                             mb: 1,
//                                         }}
//                                     >
//                                         {plan.planName}
//                                     </Typography>

//                                     {/* DESCRIPTION */}

//                                     <Typography
//                                         variant="body1"
//                                         color="text.secondary"
//                                         sx={{
//                                             lineHeight: 1.8,
//                                             minHeight: 80,
//                                             mb: 4,
//                                         }}
//                                     >
//                                         {plan.description ||
//                                             "Best for growing businesses and teams."}
//                                     </Typography>

//                                     {/* PRICE */}

//                                     <Box mb={4}>
//                                         <Stack
//                                             direction="row"
//                                             alignItems="flex-end"
//                                             spacing={0.5}
//                                             flexWrap="wrap"
//                                         >
//                                             <Typography
//                                                 sx={{
//                                                     fontSize: {
//                                                         xs: "42px",
//                                                         md: "52px",
//                                                     },
//                                                     fontWeight: 800,
//                                                     lineHeight: 1,
//                                                 }}
//                                             >
//                                                 ₹{monthlyPrice}
//                                             </Typography>

//                                             <Typography
//                                                 variant="body1"
//                                                 color="text.secondary"
//                                                 sx={{
//                                                     mb: 0.8,
//                                                 }}
//                                             >
//                                                 /Month
//                                             </Typography>
//                                         </Stack>

//                                         {/* YEARLY */}

//                                         <Typography
//                                             variant="body2"
//                                             color="text.secondary"
//                                             sx={{
//                                                 mt: 1.5,
//                                                 fontWeight: 500,
//                                             }}
//                                         >
//                                             ₹{yearlyPrice} billed yearly
//                                         </Typography>
//                                     </Box>

//                                     {/* FEATURES */}

//                                     <Stack spacing={2.2}>
//                                         {plan.features
//                                             ?.slice(0, 5)
//                                             .map((feature, index) => (
//                                                 <Stack
//                                                     key={index}
//                                                     direction="row"
//                                                     spacing={1.2}
//                                                     alignItems="flex-start"
//                                                 >
//                                                     <CheckCircleIcon
//                                                         sx={{
//                                                             color: "#7C3AED",
//                                                             fontSize: 20,
//                                                             mt: "2px",
//                                                         }}
//                                                     />

//                                                     <Typography
//                                                         variant="body1"
//                                                         sx={{
//                                                             lineHeight: 1.6,
//                                                             wordBreak: "break-word",
//                                                         }}
//                                                     >
//                                                         {feature.featuresName}
//                                                     </Typography>
//                                                 </Stack>
//                                             ))}
//                                     </Stack>
//                                 </Box>

//                                 {/* BUTTON */}

//                                 <Box mt={5}>
//                                     <PrimaryButton
//                                         fullWidth
//                                         onClick={() => handleChoosePlan(plan)}
//                                         sx={{
//                                             height: 54,

//                                             borderRadius: "16px",

//                                             fontWeight: 700,

//                                             fontSize: "16px",

//                                             textTransform: "none",

//                                             bgcolor: isCurrent
//                                                 ? "#111827"
//                                                 : undefined,

//                                             "&:hover": {
//                                                 bgcolor: isCurrent
//                                                     ? "#111827"
//                                                     : undefined,
//                                             },

//                                             boxShadow: isPopular
//                                                 ? "0 10px 25px rgba(124,58,237,0.25)"
//                                                 : "none",
//                                         }}
//                                     >
//                                         {isCurrent
//                                             ? "Current Plan"
//                                             : `Choose ${plan.planName}`}
//                                     </PrimaryButton>
//                                 </Box>
//                             </Box>
//                         </Grid>
//                     );
//                 })}
//             </Grid>
//         </Box>
//     );
// }



import React, { useState, useEffect } from "react";
import {
    Box,
    Grid,
    Stack,
    Typography,
    Divider,
    Collapse,
    ToggleButtonGroup,
    ToggleButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from "@mui/material";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ArticleIcon from "@mui/icons-material/Article";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import Warning from "@mui/icons-material/Warning";
import { PrimaryButton } from "../../components/ui/base/buttons";
import { OrangeButton } from "../../components/ui/base/CustomButton";

import ShimmerBlock from "../../components/common/shimmer/ShimmerBlock";
import CardShimmer from "../../components/common/shimmer/CardShimmer";

import adminDashboardService from "../../api/services/adminDashboard.service";
import { toastAPI } from "../../services/toastBridge";
import { formatDateDMY } from "../../utils/dateFormat";
import { useNavigate } from "react-router-dom";

/* ---------------- SMALL INFO ITEM ---------------- */

const Info = ({ label, value, color = "text.primary" }) => (
    <Stack direction="row" alignItems="center" spacing={1} mb={1.8} sx={{ whiteSpace: "nowrap" }}>
        <Typography variant="body2" color="text.secondary" sx={{ minWidth: 190, fontWeight: 500 }}>
            {label}
        </Typography>
        <Typography variant="body2" color="text.secondary">:</Typography>
        <Typography variant="body2" fontWeight={600} color={color}>{value}</Typography>
    </Stack>
);

/* ---------------- COMPONENT ---------------- */

export default function Subscription() {
    const [currentPlan, setCurrentPlan] = useState(null);
    const [availablePlans, setAvailablePlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [invoiceLoading, setInvoiceLoading] = useState(false);
    const [error, setError] = useState(null);
    const [billingView, setBillingView] = useState("Monthly");
    const [expandedCards, setExpandedCards] = useState({});
    const navigate = useNavigate();

    /* ---------------- FETCH DATA ---------------- */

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
                toastAPI.error(err?.response?.data?.message || "Something went wrong");
                setError("Something went wrong");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    /* ---------------- DOWNLOAD INVOICE ---------------- */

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

    const handleChoosePlan = (plan) => {
        navigate("/subscription/checkout", { state: { selectedPlan: plan, currentPlan } });
    };

    const toggleExpand = (planId) => {
        setExpandedCards((prev) => ({ ...prev, [planId]: !prev[planId] }));
    };

    /* ---------------- LOADING ---------------- */

    if (loading) {
        return (
            <Box sx={{ background: "#fafafa", minHeight: "100vh", p: 3 }}>
                <Box border="1px solid #ECECEC" p={3} borderRadius="20px" mb={4} bgcolor="#fff">
                    <CardShimmer height={80} lines={0} />
                    <Box mt={3}><CardShimmer height={160} lines={2} /></Box>
                </Box>
                <Grid container spacing={3}>
                    {[1, 2, 3, 4].map((item) => (
                        <Grid key={item} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                            <CardShimmer height={320} lines={4} />
                        </Grid>
                    ))}
                </Grid>
            </Box>
        );
    }

    /* ---------------- ERROR ---------------- */

    if (error) {
        return (
            <Box p={4}><Typography color="error">{error}</Typography></Box>
        );
    }

    /* ---------------- BUILD FEATURE COMPARISON DATA ---------------- */

    const allPlans = currentPlan
        ? [{ planId: "current", planName: currentPlan.planName, features: currentPlan.features || [], pricing: currentPlan.pricing || [] }, ...availablePlans]
        : availablePlans;

    const allFeatureNames = [...new Set(allPlans.flatMap((p) => (p.features || []).map((f) => f.featuresName)))];

    const daysLeft = currentPlan?.daysLeft || 0;
    const daysColor = daysLeft <= 7 ? "error.main" : daysLeft <= 14 ? "warning.main" : "success.main";

    return (
        <Box sx={{ background: "#fafafa", minHeight: "100vh", p: { xs: 2, md: 3 } }}>
            {/* ═══════════ PAGE HEADER ═══════════ */}
            <Box mb={3}>
                <Typography variant="h5" fontWeight={700} sx={{ color: "#111827" }}>
                    Subscription Details
                </Typography>
            </Box>

            {/* ═══════════ CURRENT PLAN CARD ═══════════ */}
            {currentPlan && (
                <Box sx={{ bgcolor: "#fff", borderRadius: "20px", p: { xs: 2.5, md: 4 }, border: "2px solid #7C3AED", mb: 5, boxShadow: "0 4px 20px rgba(124,58,237,0.08)", position: "relative", overflow: "hidden" }}>
                    {/* Active plan ribbon */}
                    <Box sx={{ position: "absolute", top: 16, right: -35, bgcolor: "#7C3AED", color: "#fff", px: 5, py: 0.5, transform: "rotate(45deg)", fontSize: "11px", fontWeight: 700, letterSpacing: 1 }}>
                        ACTIVE
                    </Box>

                    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={2} mb={3}>
                        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                            <Typography fontWeight={700}>Current Plan</Typography>
                            <OrangeButton children={currentPlan.planName} size="small" sx={{ bgcolor: "#7C3AED", color: "#fff", fontWeight: 600, borderRadius: "10px" }} />
                            <OrangeButton
                                startIcon={currentPlan.status === "Expired" ? <Warning sx={{ color: "#fff" }} /> : <CheckCircleIcon sx={{ color: "#16A34A" }} />}
                                children={currentPlan.status}
                                size="small"
                                sx={{ bgcolor: currentPlan.status === "Expired" ? "#DC2626" : "#DCFCE7", color: currentPlan.status === "Expired" ? "#fff" : "#16A34A", fontWeight: 600, borderRadius: "10px" }}
                            />
                        </Stack>
                    </Stack>

                    <Divider sx={{ mb: 4 }} />

                    <Grid container spacing={4}>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Info label="Subscription Start Date" value={formatDateDMY(currentPlan.startDate, "—")} />
                            <Info label="Subscription End Date" value={formatDateDMY(currentPlan.endDate, "—")} />
                            <Info label="Remaining Days" value={`${daysLeft} Days`} color={daysColor} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Info label="Amount" value={`₹ ${currentPlan.amount}`} />
                            <Info label="Billing Cycle" value={currentPlan.billingCycle} />
                            <Info label="User Limit" value={currentPlan.userLimit} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Info label="Payment Status" value={currentPlan.paymentStatus} color="warning.main" />
                            <Info label="Payment Method" value={currentPlan.paymentMethod || "-"} />
                        </Grid>
                    </Grid>

                    <Box mt={4}>
                        <PrimaryButton startIcon={!invoiceLoading && <ArticleIcon />} onClick={handleDownloadInvoice} disabled={invoiceLoading} sx={{ height: 46, borderRadius: "12px", px: 3, fontWeight: 600 }}>
                            {invoiceLoading ? <ShimmerBlock width={120} height={14} radius={8} /> : "Download Invoice"}
                        </PrimaryButton>
                    </Box>
                </Box>
            )}

            {/* ═══════════ BILLING TOGGLE + HEADING ═══════════ */}
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={2} mb={3}>
                <Typography variant="h5" fontWeight={700}>Subscription Plans</Typography>
                <ToggleButtonGroup
                    value={billingView}
                    exclusive
                    onChange={(_, val) => { if (val) setBillingView(val); }}
                    size="small"
                    sx={{
                        "& .MuiToggleButton-root": { textTransform: "none", fontWeight: 600, borderRadius: "10px", px: 3 },
                        "& .Mui-selected": { bgcolor: "#7C3AED !important", color: "#fff !important" },
                    }}
                >
                    <ToggleButton value="Monthly">Monthly</ToggleButton>
                    <ToggleButton value="Yearly">Yearly</ToggleButton>
                </ToggleButtonGroup>
            </Stack>

            {/* ═══════════ PRICING CARDS ═══════════ */}
            <Grid container spacing={3} alignItems="stretch">
                {[...availablePlans].sort((a, b) => {
                    const priceA = a.pricing?.find((p) => p.planType === "Monthly")?.price || 0;
                    const priceB = b.pricing?.find((p) => p.planType === "Monthly")?.price || 0;
                    return priceA - priceB;
                }).map((plan) => {
                    const displayPrice = plan.pricing?.find((p) => p.planType === billingView)?.price || 0;
                    const isCurrent = currentPlan?.planName === plan.planName;
                    const isExpanded = !!expandedCards[plan.planId];
                    const features = plan.features || [];
                    const hasMore = features.length > 5;

                    return (
                        <Grid key={plan.planId} size={{ xs: 12, sm: 6, md: 4 }} sx={{ display: "flex" }}>
                            <Box sx={{
                                position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between",
                                width: "100%", bgcolor: "#fff", borderRadius: "24px", p: { xs: 2.5, md: 3 },
                                border: isCurrent ? "2px solid #7C3AED" : "1px solid #ECECEC",
                                boxShadow: isCurrent ? "0 12px 30px rgba(124,58,237,0.14)" : "0 2px 10px rgba(0,0,0,0.04)",
                                transition: "all 0.3s ease",
                                "&:hover": { transform: "translateY(-6px)", boxShadow: "0 12px 30px rgba(0,0,0,0.10)" },
                            }}>
                                {/* CURRENT BADGE */}
                                {isCurrent && (
                                    <Box sx={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", bgcolor: "#7C3AED", color: "#fff", px: 2, py: 0.7, borderRadius: "999px", fontSize: "11px", fontWeight: 700, letterSpacing: "1px", whiteSpace: "nowrap" }}>
                                        CURRENT PLAN
                                    </Box>
                                )}

                                <Box>
                                    <Typography sx={{ fontSize: { xs: "28px", md: "34px" }, fontWeight: 700, mb: 1 }}>
                                        {plan.planName}
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8, minHeight: 50, mb: 3 }}>
                                        {plan.description || `Up to ${plan.userLimit} employees`}
                                    </Typography>

                                    {/* PRICE */}
                                    <Box mb={3}>
                                        <Stack direction="row" alignItems="flex-end" spacing={0.5}>
                                            <Typography sx={{ fontSize: { xs: "42px", md: "52px" }, fontWeight: 800, lineHeight: 1 }}>
                                                ₹{displayPrice}
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary" sx={{ mb: 0.8 }}>
                                                /{billingView === "Monthly" ? "mo" : "yr"}
                                            </Typography>
                                        </Stack>
                                    </Box>

                                    {/* FEATURES — first 5 always, rest expandable */}
                                    <Stack spacing={1.8}>
                                        {features.slice(0, 5).map((feature, index) => (
                                            <Stack key={index} direction="row" spacing={1} alignItems="flex-start">
                                                <CheckCircleIcon sx={{ color: "#7C3AED", fontSize: 20, mt: "2px" }} />
                                                <Typography variant="body2" sx={{ lineHeight: 1.6 }}>{feature.featuresName}</Typography>
                                            </Stack>
                                        ))}
                                    </Stack>

                                    {hasMore && (
                                        <>
                                            <Collapse in={isExpanded}>
                                                <Stack spacing={1.8} mt={1.8}>
                                                    {features.slice(5).map((feature, index) => (
                                                        <Stack key={index} direction="row" spacing={1} alignItems="flex-start">
                                                            <CheckCircleIcon sx={{ color: "#7C3AED", fontSize: 20, mt: "2px" }} />
                                                            <Typography variant="body2" sx={{ lineHeight: 1.6 }}>{feature.featuresName}</Typography>
                                                        </Stack>
                                                    ))}
                                                </Stack>
                                            </Collapse>
                                            <Typography
                                                onClick={() => toggleExpand(plan.planId)}
                                                sx={{ color: "#7C3AED", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", mt: 1.5, display: "flex", alignItems: "center", gap: 0.5, "&:hover": { textDecoration: "underline" } }}
                                            >
                                                {isExpanded ? "Show less" : `+${features.length - 5} more features`}
                                                {isExpanded ? <ExpandLessIcon sx={{ fontSize: 18 }} /> : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
                                            </Typography>
                                        </>
                                    )}
                                </Box>

                                {/* BUTTON */}
                                <Box mt={4}>
                                    <PrimaryButton
                                        fullWidth
                                        onClick={() => handleChoosePlan(plan)}
                                        disabled={isCurrent}
                                        sx={{
                                            height: 54, borderRadius: "16px", fontWeight: 700, fontSize: "16px", textTransform: "none",
                                            bgcolor: isCurrent ? "#111827" : undefined,
                                            "&:hover": { bgcolor: isCurrent ? "#111827" : undefined },
                                            "&:disabled": { bgcolor: "#111827", color: "#fff", opacity: 0.7 },
                                        }}
                                    >
                                        {isCurrent ? "Current Plan" : `Choose ${plan.planName}`}
                                    </PrimaryButton>
                                </Box>
                            </Box>
                        </Grid>
                    );
                })}
            </Grid>

            {/* ═══════════ FEATURE COMPARISON TABLE ═══════════ */}
            {/* {allPlans.length > 1 && allFeatureNames.length > 0 && (
                <Box mt={6}>
                    <Typography variant="h5" fontWeight={700} mb={3}>Compare Plans</Typography>
                    <TableContainer sx={{ bgcolor: "#fff", borderRadius: "16px", border: "1px solid #ECECEC", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ bgcolor: "#F9FAFB" }}>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 250, fontSize: "0.9rem" }}>Features</TableCell>
                                    {allPlans.map((plan) => (
                                        <TableCell key={plan.planId} align="center" sx={{ fontWeight: 700, fontSize: "0.9rem", color: currentPlan?.planName === plan.planName ? "#7C3AED" : "#111827" }}>
                                            {plan.planName}
                                            {currentPlan?.planName === plan.planName && (
                                                <Typography sx={{ fontSize: "0.65rem", color: "#7C3AED", fontWeight: 600 }}>Current</Typography>
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {allFeatureNames.map((featureName) => (
                                    <TableRow key={featureName} sx={{ "&:hover": { bgcolor: "#F9FAFB" } }}>
                                        <TableCell sx={{ fontSize: "0.85rem", color: "#374151" }}>{featureName}</TableCell>
                                        {allPlans.map((plan) => {
                                            const has = (plan.features || []).some((f) => f.featuresName === featureName);
                                            return (
                                                <TableCell key={plan.planId} align="center">
                                                    {has
                                                        ? <CheckCircleOutlineIcon sx={{ color: "#22C55E", fontSize: 22 }} />
                                                        : <CancelOutlinedIcon sx={{ color: "#D1D5DB", fontSize: 22 }} />
                                                    }
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )} */}
        </Box>
    );
}

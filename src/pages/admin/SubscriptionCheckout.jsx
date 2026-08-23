

// import React, { useState, useMemo } from "react";

// import {
//     Box,
//     Stack,
//     Typography,
//     Divider,
//     ToggleButtonGroup,
//     ToggleButton,
//     CircularProgress,
// } from "@mui/material";

// import LockIcon from "@mui/icons-material/Lock";
// import GroupsIcon from "@mui/icons-material/Groups";

// import { useLocation, useNavigate } from "react-router-dom";

// import { PrimaryButton } from "../../components/ui/base/buttons";
// import { toastAPI } from "../../services/toastBridge";
// import { useSubscription } from "../../hooks/useSubscription";
// import paymentService from "../../api/services/payment.service";

// export default function SubscriptionCheckout() {
//     const location = useLocation();
//     const navigate = useNavigate();
//     const { refreshFeatures } = useSubscription();

//     const selectedPlan = location.state?.selectedPlan;

//     const [billingCycle, setBillingCycle] = useState("Monthly");
//     const [paying, setPaying] = useState(false);



//     const price = useMemo(() => {
//         return (
//             selectedPlan?.pricing?.find(
//                 (p) => p.planType === billingCycle
//             )?.price || 0
//         );
//     }, [selectedPlan, billingCycle]);

//     const gst = price * 0.18;
//     const total = price + gst;

//     const nextBillingDate = useMemo(() => {
//         const d = new Date();
//         if (billingCycle === "Monthly")
//             d.setMonth(d.getMonth() + 1);
//         else d.setFullYear(d.getFullYear() + 1);
//         return d.toLocaleDateString("en-IN", {
//             day: "numeric",
//             month: "short",
//             year: "numeric",
//         });
//     }, [billingCycle]);

//     const handlePayment = async () => {
//         if (paying) return;
//         setPaying(true);

//         try {
//             const response = await paymentService.selectPlan({
//                 planId: selectedPlan?.planId,
//                 billingCycle,
//             });

//             // Free plan – no payment needed
//             if (response?.success && !response?.paymentRequired) {
//                 toastAPI.success(
//                     response.message || "Plan activated"
//                 );
//                 await refreshFeatures();
//                 navigate("/subscription");
//                 return;
//             }

//             const data = response?.data;

//             if (!data?.orderId) {
//                 toastAPI.error("Failed to create payment order");
//                 setPaying(false);
//                 return;
//             }

//             // Open Razorpay checkout
//             const options = {
//                 key: data.key,
//                 amount: data.amount,
//                 currency: data.currency || "INR",
//                 name: "HR Vico",
//                 description: `${selectedPlan?.planName} - ${billingCycle} Subscription`,
//                 order_id: data.orderId,
//                 image: "/logo.png",

//                 handler: async function (razorpayResponse) {
//                     try {
//                         await paymentService.verifyPayment({
//                             razorpay_order_id:
//                                 razorpayResponse.razorpay_order_id,
//                             razorpay_payment_id:
//                                 razorpayResponse.razorpay_payment_id,
//                             razorpay_signature:
//                                 razorpayResponse.razorpay_signature,
//                         });

//                         await refreshFeatures();
//                         navigate("/subscription");
//                     } catch {
//                         toastAPI.error(
//                             "Payment verification failed"
//                         );
//                         setPaying(false);
//                     }
//                 },

//                 // Add this
//                 prefill: {
//                     name: "",
//                     email: "",
//                     contact: "9876543210",
//                 },

//                 // Add this
//                 method: {
//                     upi: true,
//                     card: true,
//                     netbanking: true,
//                     wallet: true,
//                     emi: true,
//                 },

//                 // Add this
//                 config: {
//                     display: {
//                         preferences: {
//                             show_default_blocks: true,
//                         },
//                     },
//                 },

//                 theme: {
//                     color: "#7C3AED",
//                 },

//                 modal: {
//                     ondismiss: function () {
//                         toastAPI.error("Payment cancelled");
//                         setPaying(false);
//                     },
//                 },
//             };

//             const razor = new window.Razorpay(options);

//             razor.on("payment.failed", function (resp) {
//                 toastAPI.error(
//                     resp.error?.description ||
//                     "Payment failed. Please try again."
//                 );
//                 setPaying(false);
//             });

//             razor.open();
//         } catch (err) {
//             toastAPI.error(
//                 err?.response?.data?.message ||
//                 "Payment initiation failed"
//             );
//             setPaying(false);
//         }
//     };

//     if (!selectedPlan) {
//         return (
//             <Box
//                 sx={{
//                     minHeight: "100vh",
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                 }}
//             >
//                 <Typography color="text.secondary">
//                     No plan selected.{" "}
//                     <Typography
//                         component="span"
//                         sx={{
//                             color: "#7C3AED",
//                             cursor: "pointer",
//                             fontWeight: 600,
//                         }}
//                         onClick={() => navigate("/subscription")}
//                     >
//                         Go back
//                     </Typography>
//                 </Typography>
//             </Box>
//         );
//     }

//     return (
//         <Box
//             sx={{
//                 minHeight: "100vh",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 p: 2,
//             }}
//         >
//             <Box
//                 sx={{
//                     width: "100%",
//                     maxWidth: "420px",
//                 }}
//             >
//                 {/* CARD */}
//                 <Box
//                     sx={{
//                         bgcolor: "#fff",
//                         borderRadius: "20px",
//                         overflow: "hidden",
//                         border: "1px solid #E2E8F0",
//                         boxShadow:
//                             "0 8px 30px rgba(0,0,0,0.05)",
//                     }}
//                 >
//                     {/* HEADER */}
//                     <Box
//                         sx={{
//                             background:
//                                 "linear-gradient(135deg, #6D28D9 0%, #7C3AED 100%)",
//                             px: 3,
//                             py: 2.2,
//                             color: "#fff",
//                         }}
//                     >
//                         <Typography
//                             sx={{
//                                 fontSize: "32px",
//                                 fontWeight: 800,
//                             }}
//                         >
//                             {selectedPlan?.planName ||
//                                 "Premium"}{" "}
//                             Plan
//                         </Typography>
//                     </Box>

//                     {/* BODY */}
//                     <Box p={3}>
//                         {/* BILLING CYCLE TOGGLE */}
//                         <Box mb={2.5}>
//                             <Typography
//                                 sx={{
//                                     fontSize: "13px",
//                                     color: "#525252",
//                                     mb: 1,
//                                 }}
//                             >
//                                 BILLING CYCLE
//                             </Typography>

//                             <ToggleButtonGroup
//                                 value={billingCycle}
//                                 exclusive
//                                 onChange={(_, val) => {
//                                     if (val) setBillingCycle(val);
//                                 }}
//                                 fullWidth
//                                 size="small"
//                                 sx={{
//                                     "& .MuiToggleButton-root": {
//                                         textTransform: "none",
//                                         fontWeight: 600,
//                                         borderRadius: "10px",
//                                     },
//                                     "& .Mui-selected": {
//                                         bgcolor:
//                                             "#7C3AED !important",
//                                         color: "#fff !important",
//                                     },
//                                 }}
//                             >
//                                 <ToggleButton value="Monthly">
//                                     Monthly
//                                 </ToggleButton>
//                                 <ToggleButton value="Yearly">
//                                     Yearly
//                                 </ToggleButton>
//                             </ToggleButtonGroup>
//                         </Box>

//                         {/* PLAN */}
//                         <Stack
//                             direction="row"
//                             justifyContent="space-between"
//                             alignItems="center"
//                             mb={2.5}
//                         >
//                             <Typography
//                                 sx={{
//                                     fontSize: "17px",
//                                     color: "#1E293B",
//                                 }}
//                             >
//                                 Selected Plan
//                             </Typography>

//                             <Typography
//                                 sx={{
//                                     fontSize: "20px",
//                                     fontWeight: 700,
//                                     color: "#111827",
//                                 }}
//                             >
//                                 ₹{price}/
//                                 {billingCycle === "Monthly"
//                                     ? "Month"
//                                     : "Year"}
//                             </Typography>
//                         </Stack>

//                         <Divider sx={{ mb: 2.5 }} />

//                         {/* PRICE DETAILS */}
//                         <Stack spacing={2} mb={3}>
//                             <Stack
//                                 direction="row"
//                                 justifyContent="space-between"
//                             >
//                                 <Typography
//                                     sx={{
//                                         color: "#525252",
//                                         fontSize: "15px",
//                                     }}
//                                 >
//                                     Subtotal
//                                 </Typography>
//                                 <Typography fontSize="15px">
//                                     ₹{price.toFixed(2)}
//                                 </Typography>
//                             </Stack>

//                             <Stack
//                                 direction="row"
//                                 justifyContent="space-between"
//                             >
//                                 <Typography
//                                     sx={{
//                                         color: "#525252",
//                                         fontSize: "15px",
//                                     }}
//                                 >
//                                     GST (18%)
//                                 </Typography>
//                                 <Typography fontSize="15px">
//                                     ₹{gst.toFixed(2)}
//                                 </Typography>
//                             </Stack>

//                             <Stack
//                                 direction="row"
//                                 justifyContent="space-between"
//                             >
//                                 <Typography
//                                     sx={{
//                                         color: "#525252",
//                                         fontSize: "15px",
//                                     }}
//                                 >
//                                     Discounts
//                                 </Typography>
//                                 <Typography
//                                     sx={{
//                                         color: "#22C55E",
//                                         fontSize: "15px",
//                                     }}
//                                 >
//                                     -₹0.00
//                                 </Typography>
//                             </Stack>
//                         </Stack>

//                         <Divider sx={{ mb: 3 }} />

//                         {/* TOTAL */}
//                         <Stack
//                             direction="row"
//                             justifyContent="space-between"
//                             alignItems="flex-end"
//                             mb={3}
//                         >
//                             <Box>
//                                 <Typography
//                                     sx={{
//                                         fontSize: "12px",
//                                         color: "#525252",
//                                         mb: 0.5,
//                                     }}
//                                 >
//                                     TOTAL AMOUNT
//                                 </Typography>

//                                 <Typography
//                                     sx={{
//                                         fontSize: "44px",
//                                         lineHeight: 1,
//                                         fontWeight: 900,
//                                         color: "#111827",
//                                     }}
//                                 >
//                                     ₹{total.toFixed(2)}
//                                 </Typography>
//                             </Box>

//                             <Typography
//                                 sx={{
//                                     color: "#525252",
//                                     fontSize: "12px",
//                                 }}
//                             >
//                                 Next billing on{" "}
//                                 {nextBillingDate}
//                             </Typography>
//                         </Stack>

//                         {/* BUTTON */}
//                         <PrimaryButton
//                             fullWidth
//                             onClick={handlePayment}
//                             disabled={paying}
//                             sx={{
//                                 height: 52,
//                                 borderRadius: "14px",
//                                 fontWeight: 700,
//                                 fontSize: "18px",
//                                 background:
//                                     "linear-gradient(135deg, #6D28D9 0%, #7C3AED 100%)",
//                                 boxShadow:
//                                     "0 10px 20px rgba(124,58,237,0.20)",
//                             }}
//                         >
//                             {paying ? (
//                                 <CircularProgress
//                                     size={24}
//                                     sx={{ color: "#fff" }}
//                                 />
//                             ) : (
//                                 <>
//                                     <LockIcon
//                                         sx={{
//                                             mr: 1,
//                                             fontSize: 22,
//                                         }}
//                                     />
//                                     Complete Payment
//                                 </>
//                             )}
//                         </PrimaryButton>

//                         {/* FOOTER */}
//                         <Typography
//                             textAlign="center"
//                             sx={{
//                                 color: "#525252",
//                                 fontSize: "13px",
//                                 mt: 2.5,
//                             }}
//                         >
//                             Secure SSL Encrypted Payment
//                         </Typography>
//                     </Box>
//                 </Box>

//                 {/* USERS */}
//                 <Box
//                     sx={{
//                         mt: 2,
//                         bgcolor: "#EEF2FF",
//                         borderRadius: "16px",
//                         p: 2,
//                         border: "1px solid #C7D2FE",
//                     }}
//                 >
//                     <Stack
//                         direction="row"
//                         spacing={1}
//                         alignItems="center"
//                     >
//                         <GroupsIcon
//                             sx={{
//                                 color: "#4F46E5",
//                                 fontSize: 24,
//                             }}
//                         />

//                         <Typography
//                             sx={{
//                                 fontWeight: 700,
//                                 color: "#3730A3",
//                                 fontSize: "18px",
//                             }}
//                         >
//                             Up to {selectedPlan?.userLimit}{" "}
//                             Employees
//                         </Typography>
//                     </Stack>
//                 </Box>
//             </Box>
//         </Box>
//     );
// }

import React, { useState, useMemo } from "react";

import {
    Box,
    Stack,
    Typography,
    Divider,
    ToggleButtonGroup,
    ToggleButton,
    CircularProgress,
} from "@mui/material";

import LockIcon from "@mui/icons-material/Lock";
import GroupsIcon from "@mui/icons-material/Groups";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";

import { useLocation, useNavigate } from "react-router-dom";

import { PrimaryButton } from "../../components/ui/base/buttons";
import { toastAPI } from "../../services/toastBridge";
import { useSubscription } from "../../hooks/useSubscription";
import { useProfile } from "../../context/useProfile";
import paymentService from "../../api/services/payment.service";

export default function SubscriptionCheckout() {
    const location = useLocation();
    const navigate = useNavigate();
    const { refreshFeatures } = useSubscription();
    const { profile } = useProfile();

    const selectedPlan = location.state?.selectedPlan;
    const currentPlan = location.state?.currentPlan;

    const [billingCycle, setBillingCycle] = useState("Monthly");
    const [paying, setPaying] = useState(false);

    const price = useMemo(() => {
        return (
            selectedPlan?.pricing?.find(
                (p) => p.planType === billingCycle
            )?.price || 0
        );
    }, [selectedPlan, billingCycle]);

    const gst = price * 0.18;
    const total = price + gst;

    const nextBillingDate = useMemo(() => {
        const d = new Date();
        if (billingCycle === "Monthly")
            d.setMonth(d.getMonth() + 1);
        else d.setFullYear(d.getFullYear() + 1);
        return d.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }, [billingCycle]);

    // Compute what features the user gains with this plan
    const newFeatures = useMemo(() => {
        if (!selectedPlan?.features || !currentPlan?.features) return selectedPlan?.features || [];
        const currentNames = new Set((currentPlan.features || []).map((f) => f.featuresName));
        return (selectedPlan.features || []).filter((f) => !currentNames.has(f.featuresName));
    }, [selectedPlan, currentPlan]);

    const handlePayment = async () => {
        if (paying) return;
        setPaying(true);

        try {
            const response = await paymentService.selectPlan({
                planId: selectedPlan?.planId,
                billingCycle,
            });

            // Free plan – no payment needed
            if (response?.success && !response?.paymentRequired) {
                toastAPI.success(response.message || "Plan activated");
                await refreshFeatures();
                navigate("/subscription");
                return;
            }

            const data = response?.data;

            if (!data?.orderId) {
                toastAPI.error("Failed to create payment order");
                setPaying(false);
                return;
            }

            // Open Razorpay checkout
            const options = {
                key: data.key,
                amount: data.amount,
                currency: data.currency || "INR",
                name: "HR Vico",
                description: `${selectedPlan?.planName} - ${billingCycle} Subscription`,
                order_id: data.orderId,
                image: "/logo.png",

                handler: async function (razorpayResponse) {
                    try {
                        await paymentService.verifyPayment({
                            razorpay_order_id: razorpayResponse.razorpay_order_id,
                            razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                            razorpay_signature: razorpayResponse.razorpay_signature,
                        });
                        await refreshFeatures();
                        navigate("/subscription");
                    } catch {
                        toastAPI.error("Payment verification failed");
                        setPaying(false);
                    }
                },

                prefill: {
                    name: [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || "",
                    email: profile?.email || "",
                    contact: profile?.phoneNumber || profile?.phone || "",
                },

                method: {
                    upi: true,
                    card: true,
                    netbanking: true,
                    wallet: true,
                    emi: true,
                },

                config: {
                    display: {
                        preferences: { show_default_blocks: true },
                    },
                },

                theme: { color: "#7C3AED" },

                modal: {
                    ondismiss: function () {
                        toastAPI.error("Payment cancelled");
                        setPaying(false);
                    },
                },
            };

            const razor = new window.Razorpay(options);
            razor.on("payment.failed", function (resp) {
                toastAPI.error(resp.error?.description || "Payment failed. Please try again.");
                setPaying(false);
            });
            razor.open();
        } catch (err) {
            toastAPI.error(err?.response?.data?.message || "Payment initiation failed");
            setPaying(false);
        }
    };

    if (!selectedPlan) {
        return (
            <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">
                    No plan selected.{" "}
                    <Typography component="span" sx={{ color: "#7C3AED", cursor: "pointer", fontWeight: 600 }} onClick={() => navigate("/subscription")}>
                        Go back
                    </Typography>
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2 }}>
            <Box sx={{ width: "100%", maxWidth: "440px" }}>
                {/* BACK BUTTON */}
                <Typography
                    onClick={() => navigate("/subscription")}
                    sx={{ color: "#7C3AED", fontWeight: 600, fontSize: "0.9rem", cursor: "pointer", mb: 2, display: "inline-flex", alignItems: "center", gap: 0.5, "&:hover": { textDecoration: "underline" } }}
                >
                    ← Back to plans
                </Typography>

                {/* ═══════════ MAIN CARD ═══════════ */}
                <Box sx={{ bgcolor: "#fff", borderRadius: "20px", overflow: "hidden", border: "1px solid #E2E8F0", boxShadow: "0 8px 30px rgba(0,0,0,0.05)" }}>
                    {/* HEADER */}
                    <Box sx={{ background: "linear-gradient(135deg, #6D28D9 0%, #7C3AED 100%)", px: 3, py: 2.5, color: "#fff" }}>
                        <Typography sx={{ fontSize: "14px", fontWeight: 500, opacity: 0.8, mb: 0.5 }}>
                            {currentPlan ? "Upgrade to" : "Subscribe to"}
                        </Typography>
                        <Typography sx={{ fontSize: "32px", fontWeight: 800 }}>
                            {selectedPlan?.planName || "Premium"}
                        </Typography>
                    </Box>

                    {/* BODY */}
                    <Box p={3}>
                        {/* BILLING CYCLE TOGGLE */}
                        <Box mb={2.5}>
                            <Typography sx={{ fontSize: "13px", color: "#525252", mb: 1 }}>
                                BILLING CYCLE
                            </Typography>
                            <ToggleButtonGroup
                                value={billingCycle}
                                exclusive
                                onChange={(_, val) => { if (val) setBillingCycle(val); }}
                                fullWidth
                                size="small"
                                sx={{
                                    "& .MuiToggleButton-root": { textTransform: "none", fontWeight: 600, borderRadius: "10px" },
                                    "& .Mui-selected": { bgcolor: "#7C3AED !important", color: "#fff !important" },
                                }}
                            >
                                <ToggleButton value="Monthly">Monthly</ToggleButton>
                                <ToggleButton value="Yearly">Yearly</ToggleButton>
                            </ToggleButtonGroup>
                        </Box>

                        {/* PLAN */}
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
                            <Typography sx={{ fontSize: "17px", color: "#1E293B" }}>Selected Plan</Typography>
                            <Typography sx={{ fontSize: "20px", fontWeight: 700, color: "#111827" }}>
                                ₹{price}/{billingCycle === "Monthly" ? "Month" : "Year"}
                            </Typography>
                        </Stack>

                        <Divider sx={{ mb: 2.5 }} />

                        {/* PRICE DETAILS */}
                        <Stack spacing={2} mb={3}>
                            <Stack direction="row" justifyContent="space-between">
                                <Typography sx={{ color: "#525252", fontSize: "15px" }}>Subtotal</Typography>
                                <Typography fontSize="15px">₹{price.toFixed(2)}</Typography>
                            </Stack>
                            <Stack direction="row" justifyContent="space-between">
                                <Typography sx={{ color: "#525252", fontSize: "15px" }}>GST (18%)</Typography>
                                <Typography fontSize="15px">₹{gst.toFixed(2)}</Typography>
                            </Stack>
                        </Stack>

                        <Divider sx={{ mb: 3 }} />

                        {/* TOTAL */}
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-end" mb={3}>
                            <Box>
                                <Typography sx={{ fontSize: "12px", color: "#525252", mb: 0.5 }}>TOTAL AMOUNT</Typography>
                                <Typography sx={{ fontSize: "44px", lineHeight: 1, fontWeight: 900, color: "#111827" }}>
                                    ₹{total.toFixed(2)}
                                </Typography>
                            </Box>
                            <Typography sx={{ color: "#525252", fontSize: "12px" }}>
                                Next billing on {nextBillingDate}
                            </Typography>
                        </Stack>

                        {/* BUTTON */}
                        <PrimaryButton
                            fullWidth
                            onClick={handlePayment}
                            disabled={paying}
                            sx={{
                                height: 52, borderRadius: "14px", fontWeight: 700, fontSize: "18px",
                                background: "linear-gradient(135deg, #6D28D9 0%, #7C3AED 100%)",
                                boxShadow: "0 10px 20px rgba(124,58,237,0.20)",
                            }}
                        >
                            {paying ? (
                                <CircularProgress size={24} sx={{ color: "#fff" }} />
                            ) : (
                                <>
                                    <LockIcon sx={{ mr: 1, fontSize: 22 }} />
                                    {price === 0 ? "Activate Free Plan" : "Complete Payment"}
                                </>
                            )}
                        </PrimaryButton>

                        {/* SECURITY MESSAGING */}
                        <Stack spacing={1} mt={2.5} alignItems="center">
                            <Stack direction="row" spacing={0.75} alignItems="center">
                                <VerifiedUserIcon sx={{ fontSize: 16, color: "#22C55E" }} />
                                <Typography sx={{ color: "#525252", fontSize: "13px" }}>
                                    Secure SSL Encrypted Payment
                                </Typography>
                            </Stack>
                            <Typography sx={{ color: "#94A3B8", fontSize: "12px" }}>
                                Cancel or change your plan anytime
                            </Typography>
                        </Stack>
                    </Box>
                </Box>

                {/* ═══════════ USERS INFO ═══════════ */}
                <Box sx={{ mt: 2, bgcolor: "#EEF2FF", borderRadius: "16px", p: 2, border: "1px solid #C7D2FE" }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <GroupsIcon sx={{ color: "#4F46E5", fontSize: 24 }} />
                        <Typography sx={{ fontWeight: 700, color: "#3730A3", fontSize: "18px" }}>
                            Up to {selectedPlan?.userLimit} Employees
                        </Typography>
                    </Stack>
                </Box>

                {/* ═══════════ UPGRADE SUMMARY — what you gain ═══════════ */}
                {newFeatures.length > 0 && (
                    <Box sx={{ mt: 2, bgcolor: "#F0FDF4", borderRadius: "16px", p: 2.5, border: "1px solid #BBF7D0" }}>
                        <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                            <ArrowUpwardIcon sx={{ color: "#16A34A", fontSize: 20 }} />
                            <Typography sx={{ fontWeight: 700, color: "#15803D", fontSize: "15px" }}>
                                What you're gaining
                            </Typography>
                        </Stack>
                        <Stack spacing={1}>
                            {newFeatures.map((f, i) => (
                                <Stack key={i} direction="row" spacing={1} alignItems="center">
                                    <CheckCircleOutlineIcon sx={{ color: "#22C55E", fontSize: 18 }} />
                                    <Typography sx={{ fontSize: "0.85rem", color: "#166534" }}>
                                        {f.featuresName}
                                    </Typography>
                                </Stack>
                            ))}
                        </Stack>
                    </Box>
                )}
            </Box>
        </Box>
    );
}

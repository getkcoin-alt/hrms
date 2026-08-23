
// import { useState, useCallback, useEffect, useMemo } from "react";
// import { SubscriptionContext } from "./SubscriptionContext";
// import adminDashboardService from "../api/services/adminDashboard.service";

// const STORAGE_KEY = "hrms-subscription-features";
// const PLAN_KEY = "hrms-subscription-plan";

// export default function SubscriptionProvider({ children }) {
//     const [allowedFeatures, setAllowedFeatures] = useState(() => {
//         try {
//             return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
//         } catch {
//             return [];
//         }
//     });
//     const [planName, setPlanName] = useState(() => {
//         try { return localStorage.getItem(PLAN_KEY) || null; } catch { return null; }
//     });
//     const [loading, setLoading] = useState(false);

//     // Initialize from login response (called by login page)
//     const initFromLogin = useCallback((features, plan) => {
//         const featureKeys = Array.isArray(features) ? features : [];
//         setAllowedFeatures(featureKeys);
//         setPlanName(plan || null);
//         try {
//             localStorage.setItem(STORAGE_KEY, JSON.stringify(featureKeys));
//             if (plan) localStorage.setItem(PLAN_KEY, plan);
//         } catch { /* */ }
//     }, []);

//     // Refresh from subscription API (for plan changes without re-login)
//     const refreshFeatures = useCallback(async () => {
//         setLoading(true);
//         try {
//             const res = await adminDashboardService.MySubscription();
//             // The httpClient already unwraps response.data, so res = { success, data: { currentPlan } }
//             const currentPlan = res?.data?.currentPlan || res?.currentPlan;
//             if (currentPlan && currentPlan.features) {
//                 const features = (currentPlan.features || []).map((f) =>
//                     f.featureKey || f.featuresName?.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")
//                 );
//                 const plan = currentPlan.planName || null;
//                 setAllowedFeatures(features);
//                 setPlanName(plan);
//                 try {
//                     localStorage.setItem(STORAGE_KEY, JSON.stringify(features));
//                     if (plan) localStorage.setItem(PLAN_KEY, plan);
//                 } catch { /* */ }
//             }
//         } catch (err) {
//             console.error("SubscriptionProvider: Failed to fetch features", err);
//             // Keep cached features on error
//         } finally {
//             setLoading(false);
//         }
//     }, []);

//     // Auto-fetch features if token exists but features are empty
//     useEffect(() => {
//         const token = localStorage.getItem("token");
//         const role = localStorage.getItem("role");
//         if (token && (role === "admin" || role === "employee") && allowedFeatures.length === 0) {
//             refreshFeatures();
//         }
//     }, []); // eslint-disable-line react-hooks/exhaustive-deps

//     // Check if a feature is allowed
//     const hasFeature = useCallback((featureKey) => {
//         if (!featureKey) return true; // no restriction
//         return allowedFeatures.includes(featureKey);
//     }, [allowedFeatures]);

//     // Clear on logout
//     const clearSubscription = useCallback(() => {
//         setAllowedFeatures([]);
//         setPlanName(null);
//         try {
//             localStorage.removeItem(STORAGE_KEY);
//             localStorage.removeItem(PLAN_KEY);
//         } catch { /* */ }
//     }, []);

//     const value = useMemo(() => ({
//         allowedFeatures,
//         planName,
//         loading,
//         hasFeature,
//         initFromLogin,
//         refreshFeatures,
//         clearSubscription,
//     }), [allowedFeatures, planName, loading, hasFeature, initFromLogin, refreshFeatures, clearSubscription]);

//     return (
//         <SubscriptionContext.Provider value={value}>
//             {children}
//         </SubscriptionContext.Provider>
//     );
// }


import { useState, useCallback, useEffect, useMemo } from "react";
import { SubscriptionContext } from "./SubscriptionContext";
import adminDashboardService from "../api/services/adminDashboard.service";
import { expandFeatures } from "../config/featureMap";

const STORAGE_KEY = "hrms-subscription-features";
const PLAN_KEY = "hrms-subscription-plan";

export default function SubscriptionProvider({ children }) {
    const [allowedFeatures, setAllowedFeatures] = useState(() => {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return expandFeatures(raw);
        } catch {
            return [];
        }
    });
    const [planName, setPlanName] = useState(() => {
        try { return localStorage.getItem(PLAN_KEY) || null; } catch { return null; }
    });
    const [loading, setLoading] = useState(false);

    // Initialize from login response (called by login page)
    const initFromLogin = useCallback((features, plan) => {
        const featureKeys = expandFeatures(Array.isArray(features) ? features : []);
        setAllowedFeatures(featureKeys);
        setPlanName(plan || null);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(featureKeys));
            if (plan) localStorage.setItem(PLAN_KEY, plan);
        } catch { /* */ }
    }, []);

    // Refresh from subscription API (for plan changes without re-login)
    const refreshFeatures = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminDashboardService.MySubscription();
            // The httpClient already unwraps response.data, so res = { success, data: { currentPlan } }
            const currentPlan = res?.data?.currentPlan || res?.currentPlan;
            if (currentPlan && currentPlan.features) {
                const rawKeys = (currentPlan.features || []).map((f) =>
                    f.featureKey || f.featuresName?.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")
                );
                const features = expandFeatures(rawKeys);
                const plan = currentPlan.planName || null;
                setAllowedFeatures(features);
                setPlanName(plan);
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(features));
                    if (plan) localStorage.setItem(PLAN_KEY, plan);
                } catch { /* */ }
            }
        } catch (err) {
            console.error("SubscriptionProvider: Failed to fetch features", err);
            // Keep cached features on error
        } finally {
            setLoading(false);
        }
    }, []);

    // Auto-fetch features if token exists but features are empty
    useEffect(() => {
        const token = localStorage.getItem("token");
        const role = localStorage.getItem("role");
        if (token && (role === "admin" || role === "employee") && allowedFeatures.length === 0) {
            refreshFeatures();
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Check if a feature is allowed
    const hasFeature = useCallback((featureKey) => {
        if (!featureKey) return true; // no restriction
        return allowedFeatures.includes(featureKey);
    }, [allowedFeatures]);

    // Clear on logout
    const clearSubscription = useCallback(() => {
        setAllowedFeatures([]);
        setPlanName(null);
        try {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(PLAN_KEY);
        } catch { /* */ }
    }, []);

    const value = useMemo(() => ({
        allowedFeatures,
        planName,
        loading,
        hasFeature,
        initFromLogin,
        refreshFeatures,
        clearSubscription,
    }), [allowedFeatures, planName, loading, hasFeature, initFromLogin, refreshFeatures, clearSubscription]);

    return (
        <SubscriptionContext.Provider value={value}>
            {children}
        </SubscriptionContext.Provider>
    );
}

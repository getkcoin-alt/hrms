/**
 * Feature Map — Single source of truth for subscription-based feature gating.
 *
 * How it works:
 * 1. ALWAYS_INCLUDED_SIDEBAR — sidebar items available on ALL plans (no superadmin entry needed)
 * 2. FEATURE_MAP — maps featureKeys to sidebar items they control
 * 3. PLAN_INHERITANCE — "Everything in Standard" auto-expands to include all Standard features
 * 4. IMPLIED_FEATURES — "if you have X, you also get Y" (handles superadmin gaps)
 *
 * Always visible (not gated): Dashboard, Announcement, Notification, Subscription
 */

// Sidebar items unlocked on EVERY plan (core features, no superadmin entry needed)
const ALWAYS_INCLUDED_SIDEBAR = [
    "Employees",
    "Attendance",
    "LeaveManagement",
    "Holiday",
];

// Feature to Sidebar mapping (only gated features listed here)
const FEATURE_MAP = {
    // Basic tier
    manage_employee_documents: {
        label: "Manage Employee Documents",
        sidebarIds: ["MyDocument"],
        paths: ["/documents"],
    },

    // Standard tier
    appraisals_management: {
        label: "Appraisals Management",
        sidebarIds: ["Appraisals"],
        paths: ["/appraisals"],
    },
    payroll_management: {
        label: "Payroll Management",
        sidebarIds: ["PayrollManagement"],
        paths: ["/payroll-management"],
    },
    reimbursement: {
        label: "Reimbursement",
        sidebarIds: ["Reimbursement"],
        paths: ["/reimbursement"],
    },

    // Premium tier
    job_management: {
        label: "Job Management",
        sidebarIds: ["JobManagement"],
        paths: ["/job-management"],
    },
    website_health_monitoring: {
        label: "Website Health Monitoring",
        sidebarIds: ["HealthMonitor"],
        paths: ["/health-monitor"],
    },

    // Non-sidebar features (recognized but dont gate sidebar)
    employee_management: { label: "Employee Management", sidebarIds: [], paths: [] },
    attendance_management: { label: "Attendance Management", sidebarIds: [], paths: [] },
    leave_management: { label: "Leave Management", sidebarIds: [], paths: [] },
    holiday_calendar: { label: "Holiday Calendar", sidebarIds: [], paths: [] },
    reports_analytics: { label: "Reports & Analytics", sidebarIds: [], paths: [] },
    chat_box_audio_video: { label: "Chat Box (Audio/Video)", sidebarIds: [], paths: [] },
    texting_chat_box: { label: "Texting Chat Box", sidebarIds: [], paths: [] },
    mobile_dashboard_app: { label: "Mobile Dashboard App", sidebarIds: [], paths: [] },
    hr_automation: { label: "HR Automation", sidebarIds: [], paths: [] },
    multi_branch_management: { label: "Multi-Branch Management", sidebarIds: [], paths: [] },
    priority_support: { label: "Priority Support", sidebarIds: [], paths: [] },
    priority_onboarding: { label: "Priority Onboarding", sidebarIds: [], paths: [] },
};

// Plan Inheritance
const FREE_FEATURES = [
    "attendance_management", "leave_management",
    "holiday_calendar", "reports_analytics",
];

const BASIC_FEATURES = [
    ...FREE_FEATURES,
    "manage_employee_documents", "texting_chat_box",
];

const STANDARD_FEATURES = [
    ...BASIC_FEATURES,
    "reimbursement", "appraisals_management", "payroll_management",
    "mobile_dashboard_app", "hr_automation", "chat_box_audio_video",
];

const PLAN_INHERITANCE = {
    everything_in_free: FREE_FEATURES,
    everything_in_basic: BASIC_FEATURES,
    everything_in_standard: STANDARD_FEATURES,
};

// Implied Features
const IMPLIED_FEATURES = {
    payroll_management: ["reimbursement"],
    job_management: ["website_health_monitoring"],
    chat_box_audio_video: ["texting_chat_box"],  // video chat implies text chat
};

export const expandFeatures = (featureKeys) => {
    const expanded = new Set();
    (featureKeys || []).forEach((key) => {
        if (PLAN_INHERITANCE[key]) {
            PLAN_INHERITANCE[key].forEach((f) => expanded.add(f));
        } else {
            expanded.add(key);
        }
    });
    [...expanded].forEach((key) => {
        if (IMPLIED_FEATURES[key]) {
            IMPLIED_FEATURES[key].forEach((f) => expanded.add(f));
        }
    });
    return [...expanded];
};

export const getLockedSidebarIds = (allowedFeatures) => {
    const allowed = new Set(allowedFeatures || []);
    const unlocked = new Set(ALWAYS_INCLUDED_SIDEBAR);

    Object.entries(FEATURE_MAP).forEach(([key, config]) => {
        if (allowed.has(key)) {
            config.sidebarIds.forEach((id) => unlocked.add(id));
        }
    });

    const locked = new Set();
    Object.values(FEATURE_MAP).forEach((config) => {
        config.sidebarIds.forEach((id) => {
            if (!unlocked.has(id)) locked.add(id);
        });
    });

    return locked;
};

export const isPathLocked = (pathname, allowedFeatures) => {
    const allowed = new Set(allowedFeatures || []);

    for (const [key, config] of Object.entries(FEATURE_MAP)) {
        if (allowed.has(key)) continue;
        if (config.paths.some((p) => pathname.startsWith(p))) {
            const unlockedByOther = Object.entries(FEATURE_MAP).some(
                ([otherKey, otherConfig]) => allowed.has(otherKey) && otherConfig.paths.some((p) => pathname.startsWith(p))
            );
            if (unlockedByOther) continue;
            return { locked: true, featureKey: key, label: config.label };
        }
    }

    return { locked: false };
};

export default FEATURE_MAP;

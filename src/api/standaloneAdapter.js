const DEMO_FEATURES = [
  "manage_employee_documents",
  "appraisals_management",
  "payroll_management",
  "reimbursement",
  "job_management",
  "website_health_monitoring",
  "employee_management",
  "attendance_management",
  "leave_management",
  "holiday_calendar",
  "reports_analytics",
  "chat_box_audio_video",
  "texting_chat_box",
  "mobile_dashboard_app",
  "hr_automation",
  "multi_branch_management",
  "priority_support",
  "priority_onboarding",
];

const DEMO_PROFILE = {
  id: "demo-admin",
  userId: "demo-admin",
  firstName: "Demo Administrator",
  lastName: "",
  name: "Demo Administrator",
  email: "demo@hrms.local",
  role: "admin",
  designation: "HR Administrator",
  companyName: "HRMS Demo Company",
  image: "/assets/images/dummy-user.png",
  companyLogo: "/assets/logo.png",
  status: "Active",
  isActive: true,
};

const DEMO_ADMIN_DASHBOARD = {
  totalEmployees: 24,
  totalDepartments: 6,
  attendanceStats: { present: 18, halfday: 2, absent: 4 },
  charts: {
    departmentAttendance: {
      xAxis: ["HR", "Engineering", "Sales", "Finance", "Operations"],
      yAxis: [92, 88, 84, 95, 86],
    },
  },
  leaveApplication: 3,
  leaveApplicationList: [],
  announcements: [],
  upcomingBirthdays: [],
  upcomingHolidays: [],
  upcomingAppraisals: [],
  employees: [],
  departments: [],
};

const DEMO_USER_DASHBOARD = {
  welcome: {
    name: "Demo Employee",
    designation: "Team Member",
    image: "/assets/images/dummy-user.png",
  },
  departments: [],
  attendance: {
    summary: { present: 18, halfday: 2, absent: 4 },
    dateWise: [],
  },
  leaveStats: {},
  leaveApplicationList: [],
  latestMemberList: [],
  announcements: [],
  upcomingBirthdays: [],
  upcomingHolidays: [],
};

const EMPTY_COLLECTION_RESPONSE = {
  success: true,
  data: [],
  items: [],
  rows: [],
  list: [],
  results: [],
  companies: [],
  employees: [],
  departments: [],
  designations: [],
  notifications: [],
  announcements: [],
  holidays: [],
  plans: [],
  invoices: [],
  total: 0,
  totalCount: 0,
  count: 0,
  page: 1,
  limit: 10,
  pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
};

const parseRequestData = (data) => {
  if (!data) return {};
  if (typeof data !== "string") return data;

  try {
    return JSON.parse(data);
  } catch {
    return {};
  }
};

const buildLoginResponse = (config) => {
  const payload = parseRequestData(config.data);
  const email = payload?.email || DEMO_PROFILE.email;

  return {
    success: true,
    message: "Standalone demo login successful",
    token: "standalone-demo-token",
    role: "admin",
    user: {
      ...DEMO_PROFILE,
      email,
      allowedFeatures: DEMO_FEATURES,
      planName: "Standalone Demo",
    },
  };
};

const buildStandaloneResponse = (config) => {
  const url = String(config.url || "").toLowerCase();
  const method = String(config.method || "get").toLowerCase();

  if (
    url.includes("userlogin") ||
    url.includes("verifyloginotp") ||
    url.includes("verify-login")
  ) {
    return buildLoginResponse(config);
  }

  if (url.includes("sendloginotp") || url.includes("forgotpassword")) {
    return {
      success: true,
      message: "Demo verification accepted locally",
      data: { resetToken: "standalone-reset-token" },
      resetToken: "standalone-reset-token",
    };
  }

  if (url.includes("verifyotp")) {
    return {
      success: true,
      message: "Demo verification accepted locally",
      token: "standalone-reset-token",
      resetToken: "standalone-reset-token",
    };
  }

  if (url.includes("resetpassword")) {
    return { success: true, message: "Demo password updated locally" };
  }

  if (url.includes("getprofile") || url.includes("auth/profile")) {
    return {
      success: true,
      profile: DEMO_PROFILE,
      data: DEMO_PROFILE,
      user: DEMO_PROFILE,
    };
  }

  if (url.includes("dashboard/dashboardsummary")) {
    return { success: true, data: DEMO_ADMIN_DASHBOARD };
  }

  if (url.includes("user/dashboard/dashboard")) {
    return { success: true, data: DEMO_USER_DASHBOARD };
  }

  if (url.includes("superadmin/dashboard/getdashboard")) {
    return {
      success: true,
      counts: {
        totalCompanies: 4,
        weeklyActiveCompanies: 3,
        totalIncome: 125000,
      },
      charts: {
        registeredCompanies: { xAxis: [], yAxis: [] },
        earnings: { xAxis: [], yAxis: [] },
      },
    };
  }

  if (url.includes("mysubscription")) {
    return {
      success: true,
      data: {
        currentPlan: {
          planName: "Standalone Demo",
          features: DEMO_FEATURES.map((featureKey) => ({ featureKey })),
        },
      },
    };
  }

  if (url.includes("chat/create")) {
    return {
      success: true,
      data: { conversationId: "standalone-conversation", messages: [] },
    };
  }

  if (method !== "get") {
    return {
      success: true,
      message: "Saved locally in standalone demo mode",
      data: parseRequestData(config.data),
    };
  }

  return { ...EMPTY_COLLECTION_RESPONSE };
};

export const standaloneAxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, 80));

  return {
    data: buildStandaloneResponse(config),
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: null,
  };
};

export { DEMO_FEATURES, DEMO_PROFILE };

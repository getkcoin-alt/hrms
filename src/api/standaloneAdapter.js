import {
  ALLOWANCES,
  ANNOUNCEMENTS,
  APPRAISALS,
  ASSIGNED_LEAVES,
  BLOG_CATEGORIES,
  BLOGS,
  CHAT_MESSAGES,
  COMPANY_LOGO,
  DEDUCTIONS,
  DEMO_FEATURES,
  DEMO_PROFILE,
  EMPLOYEES,
  HOLIDAYS,
  JOB_APPLICATIONS,
  JOBS,
  LEAVE_REQUESTS,
  LEAVE_TYPES,
  ORGANIZATION,
  PLANS,
  PROMOTIONS,
  buildOrgChart,
  createStandaloneDataStore,
  dateFromToday,
} from "./standaloneData.js";
import {
  getDemoPersona,
  getStoredDemoPersonaKey,
} from "../config/demoPersonas.js";

const store = createStandaloneDataStore();
const DEMO_FILE_URL =
  "data:text/plain;charset=utf-8,Northstar%20Digital%20Labs%20demo%20document";

const toPlainObject = (data) => {
  if (!data) return {};

  if (
    typeof FormData !== "undefined" &&
    data instanceof FormData &&
    typeof data.entries === "function"
  ) {
    return Object.fromEntries(data.entries());
  }

  if (typeof data !== "string") return data;

  try {
    return JSON.parse(data);
  } catch {
    return {};
  }
};

const requestDetails = (config) => {
  const rawUrl = String(config.url || "/");
  const parsed = new URL(rawUrl, "https://standalone.local");
  const params = Object.fromEntries(parsed.searchParams.entries());

  if (config.params && typeof config.params === "object") {
    Object.assign(params, config.params);
  }

  return {
    path: parsed.pathname.toLowerCase().replace(/\/+$/, "") || "/",
    params,
    method: String(config.method || "get").toLowerCase(),
    payload: toPlainObject(config.data),
  };
};

const getRecordId = (path) => decodeURIComponent(path.split("/").filter(Boolean).at(-1) || "");

const includesSearch = (item, search) => {
  if (!search) return true;
  return JSON.stringify(item).toLowerCase().includes(String(search).trim().toLowerCase());
};

const filterRecords = (records, params = {}) => {
  let filtered = [...records];
  if (params.search) {
    filtered = filtered.filter((item) => includesSearch(item, params.search));
  }

  const departmentId = params.departmentId || params.department;
  if (departmentId && departmentId !== "__ALL__") {
    filtered = filtered.filter(
      (item) =>
        String(item.departmentId || "") === String(departmentId) ||
        String(item.department || "") === String(departmentId),
    );
  }

  if (params.status) {
    filtered = filtered.filter(
      (item) => String(item.status || "").toLowerCase() === String(params.status).toLowerCase(),
    );
  }

  return filtered;
};

const paginate = (records, params = {}) => {
  const filtered = filterRecords(records, params);
  const requestedPage = Number(params.page);
  const requestedLimit = Number(params.limit);
  const hasPagination = Number.isFinite(requestedPage) || Number.isFinite(requestedLimit);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : filtered.length || 10;
  const data = hasPagination
    ? filtered.slice((page - 1) * limit, page * limit)
    : filtered;

  return { data, total: filtered.length, page, limit };
};

const listResponse = (records, params = {}, aliases = {}) => {
  const result = paginate(records, params);
  const totalPages = result.limit ? Math.ceil(result.total / result.limit) : 1;

  return {
    success: true,
    data: result.data,
    items: result.data,
    rows: result.data,
    list: result.data,
    results: result.data,
    total: result.total,
    count: result.total,
    totalCount: result.total,
    totalRecords: result.total,
    page: result.page,
    limit: result.limit,
    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages,
    },
    ...aliases,
  };
};

const findRecord = (records, id, keys = []) =>
  records.find((item) =>
    ["id", "_id", ...keys].some((key) => String(item?.[key] || "") === String(id)),
  ) || records[0] || null;

const getActivePersona = () => getDemoPersona(getStoredDemoPersonaKey());

const getActiveProfile = () => {
  const persona = getActivePersona();
  const employee = store.employees.find(
    (item) => item.userId === persona.userId || item.employeeId === persona.employeeId,
  );

  return {
    ...DEMO_PROFILE,
    ...employee,
    id: employee?.id || persona.userId,
    _id: employee?._id || persona.userId,
    userId: persona.userId,
    employeeId: persona.employeeId,
    firstName: persona.firstName,
    lastName: persona.lastName,
    name: persona.name,
    fullName: persona.name,
    email: persona.email,
    workEmail: persona.email,
    designation: persona.designation,
    designationName: persona.designation,
    department: persona.department,
    departmentName: persona.department,
    role: persona.accessRole,
    displayRole: persona.label,
    personaKey: persona.key,
    personaLabel: persona.label,
    companyId: ORGANIZATION.companyId,
    companyName: ORGANIZATION.companyName,
    companyLogo: COMPANY_LOGO,
    image: employee?.image || DEMO_PROFILE.image,
    allowedFeatures: DEMO_FEATURES,
    planName: "Growth",
    isActive: true,
    status: "Active",
  };
};

const getActiveEmployee = () => getActiveProfile();

const getActiveLeaveAssignment = () => {
  const profile = getActiveProfile();
  return store.assignedLeaves.find((item) => item.userId === profile.userId);
};

const getDirectReports = () => {
  const profile = getActiveProfile();
  return store.employees.filter((item) => item.reportingManagerId === profile.userId);
};

const featureDetails = DEMO_FEATURES.map((featureKey) => ({
  featureKey,
  featuresName: featureKey
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" "),
  description: "Included in the Northstar Growth plan.",
  included: true,
}));

const availablePlans = PLANS.map((plan) => ({
  ...plan,
  planName: plan.plan,
  pricing: [
    { planType: "Monthly", billingCycle: "Monthly", price: plan.pricePerMonth },
    { planType: "Yearly", billingCycle: "Yearly", price: plan.pricePerYear },
  ],
  features: featureDetails.filter((_, index) => index < plan.features.length),
}));

const buildLoginResponse = (payload) => {
  const profile = getActiveProfile();
  return {
    success: true,
    message: "Welcome to Northstar Digital Labs",
    token: "standalone-demo-token",
    role: profile.role,
    user: {
      ...profile,
      email: payload?.email || profile.email,
    },
  };
};

const upcomingBirthdays = EMPLOYEES.slice(1, 5).map((item, index) => {
  const upcoming = dateFromToday(3 + index * 6);
  return {
    ...item,
    dateOfBirth: `199${index + 1}-${upcoming.slice(5)}`,
    birthday: upcoming,
  };
});

const dashboardLeave = (item) => {
  const person = findRecord(store.employees, item.userId, ["userId"]);
  return {
    ...item,
    name: item.employeeName || person?.name,
    designation: person?.designation,
    image: person?.image,
  };
};

const dashboardAnnouncement = (item) => ({
  ...item,
  date: item.date || item.publishDate || item.startDate,
});

const adminDashboard = () => ({
  totalEmployees: store.employees.length,
  totalDepartments: store.departments.length,
  attendanceStats: { present: 19, halfday: 2, absent: 2, onLeave: 1 },
  charts: {
    departmentAttendance: {
      xAxis: store.departments.map((item) => item.department),
      yAxis: [94, 91, 96, 88, 97, 93],
    },
  },
  leaveApplication: store.leaveRequests.filter((item) => item.status === "pending").length,
  leaveApplicationList: store.leaveRequests
    .filter((item) => item.status === "pending")
    .slice(0, 5)
    .map(dashboardLeave),
  announcements: store.announcements.slice(0, 4).map(dashboardAnnouncement),
  upcomingBirthdays,
  upcomingHolidays: store.holidays.slice(0, 4),
  upcomingAppraisals: store.appraisals.filter((item) => item.status === "Scheduled").slice(0, 4),
  employees: store.employees,
  departments: store.departments,
});

const userDashboard = () => {
  const profile = getActiveProfile();
  const assignment = getActiveLeaveAssignment();
  const directReportIds = new Set(getDirectReports().map((item) => item.userId));
  const relevantLeaveRequests =
    profile.personaKey === "manager"
      ? store.leaveRequests.filter((item) => directReportIds.has(item.userId))
      : store.leaveRequests.filter((item) => item.userId === profile.userId);

  return {
    welcome: {
      name: profile.name,
      designation: profile.designation,
      image: profile.image,
      greetingText: `Welcome ${profile.firstName}!`,
      quote:
        profile.personaKey === "manager"
          ? "Your engineering team is on track today."
          : "Here is everything happening in your workplace today.",
    },
    departments: store.departments,
    attendance: {
      summary: { present: 19, halfday: 2, absent: 1, onLeave: 1 },
      dateWise: buildUserAttendance({ fromDate: dateFromToday(-6), toDate: dateFromToday(0) }),
    },
    leaveStats: assignment
      ? {
          totalLeaves: assignment.total,
          total: assignment.total,
          used: assignment.used,
          remaining: assignment.remaining,
          byType: assignment.leaves.map((leave) => ({
            ...leave,
            leaveTypeId: leave.leaveId,
            leaveTypeName: leave.leaveType,
          })),
        }
      : { totalLeaves: 44, total: 44, used: 4, remaining: 40, byType: [] },
    leaveApplicationList: relevantLeaveRequests.slice(0, 5).map(dashboardLeave),
    latestMemberList: (
      profile.personaKey === "manager"
        ? getDirectReports().slice(0, 5)
        : store.employees.slice(-5).reverse()
    ).map((member) => ({ ...member, joinedAt: member.joiningDate })),
    announcements: store.announcements.slice(0, 4).map(dashboardAnnouncement),
    upcomingBirthdays,
    upcomingHolidays: store.holidays.slice(0, 4),
  };
};

function buildUserAttendance(params = {}) {
  const from = params.fromDate ? new Date(`${params.fromDate}T00:00:00`) : new Date(Date.now() - 6 * 86400000);
  const to = params.toDate ? new Date(`${params.toDate}T00:00:00`) : new Date();
  const records = [];

  for (let cursor = new Date(from); cursor <= to; cursor.setDate(cursor.getDate() + 1)) {
    const date = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
    const isWeekend = cursor.getDay() === 0 || cursor.getDay() === 6;
    const sequence = cursor.getDate() % 9;
    const status = isWeekend ? "weekend" : sequence === 0 ? "absent" : sequence === 4 ? "halfday" : "present";
    records.push({
      attendanceId: `attendance-${date}`,
      date,
      status,
      checkIn: status === "present" || status === "halfday" ? (sequence === 2 ? "09:42:00" : "09:14:00") : null,
      checkOut: status === "present" ? "18:21:00" : status === "halfday" ? "14:05:00" : null,
      totalHours: status === "present" ? "09:07:00" : status === "halfday" ? "04:23:00" : "00:00:00",
      late: sequence === 2,
      isCheckedIn: status === "present" || status === "halfday",
      workLocation: "Bengaluru HQ",
    });
  }

  return records;
}

const buildMonthlyAttendance = (params = {}) => {
  const today = new Date();
  const year = Number(params.year) || today.getFullYear();
  const month = Number(params.month) || today.getMonth() + 1;
  const lastDay = new Date(year, month, 0).getDate();
  const requestedDay = Number(params.day);
  const days = requestedDay ? [requestedDay] : Array.from({ length: lastDay }, (_, index) => index + 1);
  const dateHeader = days.map(
    (day) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  );
  const selectedEmployees = filterRecords(store.employees, params);

  const data = selectedEmployees.map((item, employeeIndex) => ({
    userId: item.userId,
    employeeId: item.employeeId,
    name: item.name,
    department: item.department,
    attendance: dateHeader.map((date, dateIndex) => {
      const parsedDate = new Date(`${date}T00:00:00`);
      const future = parsedDate > today;
      const weekend = parsedDate.getDay() === 0 || parsedDate.getDay() === 6;
      const sequence = (employeeIndex + dateIndex) % 13;
      const status = future ? "upcoming" : weekend ? "weekend" : sequence === 0 ? "absent" : sequence === 6 ? "halfday" : "present";
      return {
        date,
        status,
        checkIn: status === "present" || status === "halfday" ? "09:16:00" : null,
        checkOut: status === "present" ? "18:18:00" : status === "halfday" ? "14:02:00" : null,
      };
    }),
  }));

  return { success: true, data, dateHeader, total: data.length };
};

const documentGroups = () => {
  const groups = new Map();
  store.documents.forEach((document) => {
    if (!groups.has(document.userId)) {
      groups.set(document.userId, {
        userId: document.userId,
        employeeId: document.employeeId,
        employeeName: document.employeeName,
        department: document.department,
        pending: 0,
        approved: 0,
        rejected: 0,
        uploadDate: document.uploadDate,
      });
    }
    const group = groups.get(document.userId);
    const key = String(document.status || "pending").toLowerCase();
    group[key] = (group[key] || 0) + 1;
  });
  return [...groups.values()];
};

const managers = () =>
  store.employees
    .filter((item) => store.employees.some((employee) => employee.reportingManagerId === item.userId))
    .map((item) => {
      const reportees = store.employees.filter((employee) => employee.reportingManagerId === item.userId);
      return { ...item, reporteeCount: reportees.length, reportees };
    });

const jobDashboard = () => ({
  cards: {
    totalJobs: store.jobs.length,
    activeJobs: store.jobs.filter((item) => item.status === "ACTIVE").length,
    totalApplications: store.applications.length,
    shortlistedApplications: store.applications.filter((item) => item.status === "SHORTLISTED").length,
  },
  applicationOverview: {
    applied: store.applications.filter((item) => item.status === "APPLIED").length,
    interviewScheduled: store.applications.filter((item) => item.status === "INTERVIEW_SCHEDULED").length,
    shortlisted: store.applications.filter((item) => item.status === "SHORTLISTED").length,
  },
  applicationsThisWeek: [
    { _id: 2, count: 2 },
    { _id: 3, count: 1 },
    { _id: 4, count: 3 },
    { _id: 5, count: 2 },
    { _id: 6, count: 4 },
  ],
  recentApplications: store.applications.slice(0, 5),
  recentJobs: store.jobs.slice(0, 5),
});

const currentSubscription = () => ({
  planId: "plan-growth",
  planName: "Growth",
  status: "Active",
  billingCycle: "Annual",
  startDate: dateFromToday(-94),
  endDate: dateFromToday(271),
  nextBillingDate: dateFromToday(271),
  daysLeft: 271,
  amount: 99990,
  currency: "INR",
  paymentStatus: "Paid",
  paymentMethod: "Corporate card ending 4242",
  userLimit: 100,
  currentUsers: store.employees.length,
  features: featureDetails,
  pricing: [
    { planType: "Monthly", billingCycle: "Monthly", price: 9999 },
    { planType: "Yearly", billingCycle: "Yearly", price: 99990 },
  ],
});

const handleChat = (path, payload, params) => {
  const activeProfile = getActiveProfile();
  if (path.includes("company-users")) {
    return listResponse(store.employees.filter((item) => item.userId !== activeProfile.userId), params);
  }
  if (path.endsWith("/chat/list")) return { success: true, data: store.conversations };
  if (path.includes("/chat/messages/")) {
    const conversationId = getRecordId(path);
    return { success: true, data: store.messages[conversationId] || [], hasMore: false };
  }
  if (path.endsWith("/chat/create")) {
    const receiver = findRecord(store.employees, payload.receiverId, ["userId"]);
    const id = payload.isGroup ? `chat-group-${Date.now()}` : `chat-${receiver?.userId || "demo"}`;
    return {
      success: true,
      data: {
        _id: id,
        id,
        type: payload.isGroup ? "group" : "direct",
        isGroup: Boolean(payload.isGroup),
        groupName: payload.groupName,
        name: payload.groupName || receiver?.name || "Northstar teammate",
        participant: receiver,
        participants: payload.isGroup
          ? store.employees.filter((item) => payload.members?.includes(item.userId))
          : [activeProfile, receiver].filter(Boolean),
        unreadCount: 0,
        updatedAt: new Date().toISOString(),
      },
    };
  }
  if (path.includes("/chat/group-members/")) {
    const conversation = findRecord(store.conversations, getRecordId(path));
    return { success: true, data: conversation?.participants || [] };
  }
  return { success: true, data: [], message: "Chat updated locally" };
};

const mutationResponse = (path, payload) => ({
  success: true,
  message: path.includes("delete") ? "Removed from the standalone demo" : "Saved in the standalone demo",
  data: payload,
});

export const buildStandaloneResponse = (config) => {
  const { path, params, method, payload } = requestDetails(config);

  if (path.includes("userlogin") || path.includes("verifyloginotp") || path.includes("verify-login")) {
    return buildLoginResponse(payload);
  }
  if (path.includes("sendloginotp") || path.includes("forgotpassword")) {
    return { success: true, message: "Verification accepted locally", data: { resetToken: "standalone-reset-token" }, resetToken: "standalone-reset-token" };
  }
  if (path.includes("verifyotp")) return { success: true, message: "Verification accepted locally", token: "standalone-reset-token", resetToken: "standalone-reset-token" };
  if (path.includes("resetpassword")) return { success: true, message: "Password updated locally" };

  if (path.includes("/chat/")) return handleChat(path, payload, params);
  if (path.includes("/chatbot/message")) return { success: true, data: { answer: "Northstar's demo assistant has all organization modules available locally.", reply: "Northstar's demo assistant has all organization modules available locally." } };

  if (path === "/superadmin/auth/profile" || path === "/profile/getprofile") {
    const profile = getActiveProfile();
    return { success: true, profile, data: profile, user: profile };
  }
  if (path === "/admin/profile/getcompanyprofile") {
    return { success: true, data: { companyDetail: ORGANIZATION, adminDetail: getActiveProfile() } };
  }
  if (path === "/user/personaldetail/getpersonaldetails") {
    const profile = getActiveEmployee();
    return { success: true, data: profile, profile };
  }

  if (path === "/admin/dashboard/dashboardsummary") return { success: true, data: adminDashboard() };
  if (path === "/user/dashboard/dashboard") return { success: true, data: userDashboard() };
  if (path === "/superadmin/dashboard/getdashboard") {
    return {
      success: true,
      counts: { totalCompanies: store.companies.length, weeklyActiveCompanies: 3, totalIncome: store.invoices.reduce((sum, item) => sum + item.amount, 0) },
      charts: {
        registeredCompanies: { xAxis: ["Apr", "May", "Jun", "Jul", "Aug"], yAxis: [1, 1, 2, 3, 4] },
        earnings: { xAxis: ["Apr", "May", "Jun", "Jul", "Aug"], yAxis: [48000, 62000, 76000, 89000, 114000] },
      },
    };
  }

  if (path.includes("/admin/subscription/mysubscription")) {
    return { success: true, data: { currentPlan: currentSubscription(), availablePlans } };
  }
  if (path.includes("/admin/subscription/download")) return { success: true, downloadUrl: DEMO_FILE_URL };

  if (path === "/admin/employee/getallemployees") {
    const result = listResponse(store.employees, params);
    return { ...result, employeeData: result.data, employees: result.data, totalEmployees: result.total };
  }
  if (path.includes("/admin/employee/getemployeebyid/")) {
    return { success: true, data: findRecord(store.employees, getRecordId(path), ["userId", "employeeId"]), employee: findRecord(store.employees, getRecordId(path), ["userId", "employeeId"]) };
  }
  if (path.includes("/admin/employee/getprofile")) {
    const id = params.id || params.userId || params.employeeId;
    return { success: true, data: findRecord(store.employees, id, ["userId", "employeeId"]) };
  }
  if (path === "/admin/document/getemployee") return listResponse(store.employees, params, { employees: filterRecords(store.employees, params) });

  if (path === "/admin/department/getdepartment" || path === "/admin/document/getdepartments") {
    return listResponse(store.departments, params, { departments: filterRecords(store.departments, params) });
  }
  if (path.includes("/admin/department/getdepartmentbyid/")) return { success: true, data: findRecord(store.departments, getRecordId(path), ["departmentId"]) };

  if (path === "/admin/designation/getalldesignations") return listResponse(store.designations, params, { designations: filterRecords(store.designations, params) });
  if (path === "/admin/designation/getdesignationsbydepartment") {
    const data = store.designations.filter((item) => !params.departmentId || item.departmentId === params.departmentId);
    return { ...listResponse(data, params), designations: data };
  }
  if (path.includes("/admin/designation/getdesignationbyid/")) return { success: true, data: findRecord(store.designations, getRecordId(path), ["designationId"]) };

  if (path === "/admin/attendance/getmonthlyattendance") return buildMonthlyAttendance(params);
  if (path === "/admin/attendance/allattendance") {
    const data = buildMonthlyAttendance({ ...params, day: params.day || new Date().getDate() }).data;
    return listResponse(data, params, { attendance: data });
  }
  if (path === "/user/attendance/userattendance") {
    const attendance = buildUserAttendance(params);
    return { success: true, data: attendance, attendance, total: attendance.length };
  }
  if (path === "/user/attendance/popup") {
    const date = params.date || dateFromToday(0);
    return { success: true, data: { date, status: "present", checkIn: "09:14:00", checkOut: "18:21:00", totalHours: "09:07:00", workLocation: "Bengaluru HQ", sessions: [{ checkIn: "09:14:00", checkOut: "18:21:00", duration: "09:07:00" }] } };
  }

  if (path === "/admin/leave/getallleave") return listResponse(store.leaveTypes, params, { leaveTypes: filterRecords(store.leaveTypes, params) });
  if (path.includes("/admin/leave/leavetypebyid/")) return { success: true, data: findRecord(store.leaveTypes, getRecordId(path), ["leaveTypeId"]) };
  if (path === "/admin/leave/appliedleave") return listResponse(store.leaveRequests, params, { leaves: filterRecords(store.leaveRequests, params) });
  if (path === "/admin/leave/getallassignedleaves") return listResponse(store.assignedLeaves, params, { totalEmployees: filterRecords(store.assignedLeaves, params).length });
  if (path.includes("/admin/leave/getassignedleavebyid/")) return { success: true, data: store.assignedLeaves[0] };
  if (path === "/admin/leave/getemployeebydepartment" || path === "/admin/document/getemployeesbydepartment") {
    const employees = filterRecords(store.employees, params);
    return { ...listResponse(employees, params), employees };
  }
  if (path === "/user/leave/getleaverequest") {
    const leaveRequests = store.leaveRequests.filter(
      (item) => item.userId === getActiveProfile().userId,
    );
    return listResponse(leaveRequests, params, { leaveRequests });
  }
  if (path === "/user/leave/leavebalance") {
    const leaveBalances = getActiveLeaveAssignment()?.leaves || LEAVE_TYPES;
    return listResponse(leaveBalances, params, { leaveBalances });
  }
  if (path === "/manager/leave/pending-leaves") {
    const directReportIds = new Set(getDirectReports().map((item) => item.userId));
    return listResponse(
      store.leaveRequests.filter(
        (item) => item.status === "pending" && directReportIds.has(item.userId),
      ),
      params,
    );
  }

  if (path === "/admin/holiday/getholiday" || path === "/user/holiday/getholiday" || path === "/admin/holiday/year") return listResponse(store.holidays, params, { holidays: filterRecords(store.holidays, params) });
  if (path.includes("/admin/holiday/getholidaybyid/")) return { success: true, data: findRecord(store.holidays, getRecordId(path), ["holidayId"]) };

  if (path === "/admin/announcement/getallannouncements" || path === "/user/announcement/getallannouncements") return listResponse(store.announcements, params, { announcements: filterRecords(store.announcements, params) });
  if (path.includes("/admin/announcement/getannouncementbyid/")) return { success: true, data: findRecord(store.announcements, getRecordId(path), ["announcementId"]) };

  if (path === "/admin/appraisal/getall") {
    const appraisals = filterRecords(store.appraisals, params).map((item) => ({
      ...item,
      appraisalPercentage: item.appraisalPercentage || item.appraisalPercent,
      department: typeof item.department === "string"
        ? { name: item.department, departmentId: item.departmentId }
        : item.department,
      designation: typeof item.designation === "string"
        ? { name: item.designation, designationId: item.designationId }
        : item.designation,
    }));
    return listResponse(appraisals, params, { appraisals });
  }
  if (path.includes("/admin/appraisal/getappraisalbyid/")) return { success: true, data: findRecord(store.appraisals, getRecordId(path), ["appraisalId"]) };

  if (path === "/admin/payroll/getall") return listResponse(store.payrolls, params, { payrolls: filterRecords(store.payrolls, params) });
  if (path === "/user/payroll/getpayslip") {
    const data = store.payrolls.filter((item) => item.userId === getActiveProfile().userId);
    return { ...listResponse(data, params), payrollsWithMonthName: data };
  }
  if (path.includes("/admin/payroll/viewpayslip/") || path.includes("/user/payroll/viewpayslip/") || path === "/admin/payroll/searchpayroll") {
    const id = getRecordId(path);
    const data = path.endsWith("searchpayroll")
      ? findRecord(store.payrolls, params.userId, ["userId", "employeeId"])
      : findRecord(store.payrolls, id, ["payrollId", "userId"]);
    return { success: true, data };
  }
  if (path.includes("/admin/salary/getcontractbyid/")) {
    const person = findRecord(store.employees, getRecordId(path), ["userId", "employeeId"]);
    return { success: true, data: { contractId: `contract-${person?.userId || "demo"}`, employee: person, basicSalary: person?.salary || 100000, startDate: person?.dateOfHiring, allowances: ALLOWANCES, deductions: DEDUCTIONS, status: "Active" } };
  }
  if (path === "/admin/salary/getallowances") return listResponse(store.allowances, params, { allowances: filterRecords(store.allowances, params) });
  if (path === "/admin/salary/getdeductions") return listResponse(store.deductions, params, { deductions: filterRecords(store.deductions, params) });
  if (path.includes("/admin/salary/getallowancebyid/")) return { success: true, data: findRecord(store.allowances, getRecordId(path), ["allowanceId"]) };
  if (path.includes("/admin/salary/getdeductionbyid/")) return { success: true, data: findRecord(store.deductions, getRecordId(path), ["deductionId"]) };

  if (path === "/admin/reimbursement/getreimbursementsforadmin") return listResponse(store.reimbursements, params, { reimbursements: filterRecords(store.reimbursements, params) });
  if (path === "/user/reimbursement/getmyreimbursements") {
    const reimbursements = store.reimbursements.filter(
      (item) => item.userId === getActiveProfile().userId,
    );
    return listResponse(reimbursements, params, { reimbursements });
  }
  if (path.includes("/reimbursement/getreimbursementbyid/")) return { success: true, data: findRecord(store.reimbursements, getRecordId(path), ["reimbursementId"]) };
  if (path.includes("/reimbursement/viewreimbursementbill/")) return { success: true, data: { fileUrl: DEMO_FILE_URL } };

  if (path === "/admin/document/getalldocuments") return listResponse(documentGroups(), params);
  if (path === "/user/document/alldocuments") return listResponse(store.documents.filter((item) => item.userId === getActiveProfile().userId), params);
  if (path.includes("/admin/document/viewemployeealldocuments/")) return listResponse(store.documents.filter((item) => item.userId === getRecordId(path)), params);
  if (path.includes("/admin/document/view/") || (path.startsWith("/user/document/") && method === "get")) {
    const data = findRecord(store.documents, getRecordId(path), ["documentId"]);
    return { success: true, data: { ...data, fileUrl: data?.fileUrl || DEMO_FILE_URL } };
  }

  if (path === "/admin/job/dashboard") return { success: true, data: jobDashboard() };
  if (path === "/admin/job/getjobs" || path === "/admin/recruitment/getalljobopenings" || path === "/admin/sdk/jobs") return listResponse(store.jobs, params, { jobs: filterRecords(store.jobs, params) });
  if (path.includes("/admin/recruitment/getjobopeningbyid/")) return { success: true, data: findRecord(store.jobs, getRecordId(path), ["jobId"]) };
  if (path === "/admin/application/getall") return listResponse(store.applications, params, { applications: filterRecords(store.applications, params) });
  if (path === "/admin/job/getallapplications") return listResponse(store.applications, params, { applications: filterRecords(store.applications, params) });

  if (path === "/admin/hierarchy/managers") return listResponse(managers(), params);
  if (path === "/admin/hierarchy/org-chart") return { success: true, data: buildOrgChart(), totalEmployees: store.employees.length };
  if (path === "/user/hierarchy/my-reportees") return listResponse(getDirectReports(), params);
  if (path === "/user/hierarchy/my-manager") {
    const activeEmployee = getActiveEmployee();
    const manager = store.employees.find(
      (item) => item.userId === activeEmployee.reportingManagerId,
    );
    return { success: true, data: manager || null };
  }
  if (path === "/user/hierarchy/my-hierarchy") return { success: true, data: buildOrgChart() };

  if (path === "/user/birthday/getbirthdays") return listResponse(upcomingBirthdays, params);
  if (path === "/user/notification/getall") return listResponse(store.notifications, params, { notifications: filterRecords(store.notifications, params), unreadCount: store.notifications.filter((item) => !item.isRead).length });

  if (path === "/superadmin/companies/getallcompanies") return listResponse(store.companies, params, { companies: filterRecords(store.companies, params), totalCompanies: filterRecords(store.companies, params).length });
  if (path.includes("/superadmin/companies/getcompanybyid/") || path.includes("/superadmin/companies/getcompanydeletepreview/")) {
    const company = findRecord(store.companies, getRecordId(path), ["companyId"]);
    return { success: true, data: { ...company, activeEmployees: company?.employeeCount || 0, pendingPayrolls: 0, openLeaveRequests: 2 } };
  }
  if (path === "/superadmin/companies/country") return { success: true, data: ["India", "Singapore", "United Arab Emirates", "United Kingdom"], countries: ["India", "Singapore", "United Arab Emirates", "United Kingdom"] };
  if (path.includes("/superadmin/companies/country/currency/")) return { success: true, data: { currency: getRecordId(path) === "singapore" ? "SGD" : "INR" }, currency: getRecordId(path) === "singapore" ? "SGD" : "INR" };
  if (path === "/superadmin/admin/getalladmin") return listResponse(store.admins, params, { admins: filterRecords(store.admins, params) });
  if (path.includes("/superadmin/admin/getadminbyid/")) return { success: true, data: findRecord(store.admins, getRecordId(path), ["userId"]), admin: findRecord(store.admins, getRecordId(path), ["userId"]) };
  if (path === "/superadmin/subscriptionplan/getallplans") return listResponse(store.plans, params, { plans: filterRecords(store.plans, params) });
  if (path.includes("/superadmin/subscriptionplan/getplanbyid/")) return { success: true, data: findRecord(store.plans, getRecordId(path), ["planId"]), plan: findRecord(store.plans, getRecordId(path), ["planId"]) };
  if (path === "/superadmin/invoices/getallinvoices") return listResponse(store.invoices, params, { invoices: filterRecords(store.invoices, params) });
  if (path.startsWith("/superadmin/invoices/getallinvoices/")) return { success: true, data: findRecord(store.invoices, getRecordId(path), ["invoiceId"]) };
  if (path === "/demo/get-demo-request") return listResponse(store.inboundRequests, params);

  if (path === "/superadmin/blog") return listResponse(store.blogs, params, { blogs: filterRecords(store.blogs, params), records: filterRecords(store.blogs, params) });
  if (path.includes("/superadmin/blog/id/") && method === "get") return { success: true, data: findRecord(store.blogs, getRecordId(path), ["blogId"]) };
  if (path === "/superadmin/blogcategory/blog-categories") return listResponse(store.blogCategories, params, { categories: filterRecords(store.blogCategories, params) });
  if (path === "/superadmin/promotion/getall") return listResponse(store.promotions, params, { promotions: filterRecords(store.promotions, params) });

  if (path === "/healthcheck/health-check") {
    const urls = Array.isArray(payload.urls) ? payload.urls : [];
    return { success: true, data: urls.map((url, index) => ({ url, status: "UP", statusCode: 200, responseTime: 82 + index * 37, checkedAt: new Date().toISOString() })) };
  }

  if (path === "/meeting/create") return { success: true, data: { meetingId: "meeting-standalone", meetingCode: "NORTHSTAR-DEMO", domain: "standalone" } };
  if (path.startsWith("/meeting/")) return { success: true, data: { meetingId: "meeting-standalone", meetingCode: "NORTHSTAR-DEMO", status: "active", participants: [] } };

  if (method !== "get") return mutationResponse(path, payload);

  return listResponse([], params);
};

export const standaloneAxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, 100));
  let data = buildStandaloneResponse(config);

  if (config.responseType === "blob" && typeof Blob !== "undefined") {
    data = new Blob([JSON.stringify(data)], { type: "application/pdf" });
  }

  return {
    data,
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: null,
  };
};

export { DEMO_FEATURES, DEMO_PROFILE };

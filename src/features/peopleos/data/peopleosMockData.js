import {
  ANNOUNCEMENTS,
  EMPLOYEES,
  HOLIDAYS,
  JOBS,
  LEAVE_REQUESTS,
  REIMBURSEMENTS,
} from "../../../api/standaloneData";

const isoFromToday = (offset, hour = 17) => {
  const value = new Date();
  value.setDate(value.getDate() + offset);
  value.setHours(hour, 30, 0, 0);
  return value.toISOString();
};

export const PERSONA_HOME = {
  admin: {
    eyebrow: "Organization command centre",
    title: "Good morning, Priya",
    subtitle: "Northstar is running smoothly. Three people decisions need your attention today.",
    metrics: [
      { label: "Active employees", value: "23", trend: "+2 this quarter", tone: "primary" },
      { label: "Attendance today", value: "91%", trend: "21 of 23 checked in", tone: "success" },
      { label: "Open positions", value: "6", trend: "60 candidates in pipeline", tone: "info" },
      { label: "People tasks", value: "8", trend: "3 due today", tone: "warning" },
    ],
  },
  hr: {
    eyebrow: "People operations",
    title: "Good morning, Nikhil",
    subtitle: "Your hiring, onboarding, and policy work is organized below.",
    metrics: [
      { label: "New joiners", value: "3", trend: "Next 30 days", tone: "primary" },
      { label: "Pending documents", value: "4", trend: "2 need follow-up", tone: "warning" },
      { label: "Open positions", value: "6", trend: "5 interviews this week", tone: "info" },
      { label: "People requests", value: "7", trend: "2 due today", tone: "success" },
    ],
  },
  manager: {
    eyebrow: "Engineering team workspace",
    title: "Good morning, Aarav",
    subtitle: "Your team has two approvals and one important check-in today.",
    metrics: [
      { label: "Direct reports", value: "5", trend: "All active", tone: "primary" },
      { label: "Team availability", value: "80%", trend: "1 planned leave", tone: "success" },
      { label: "Pending approvals", value: "2", trend: "1 due today", tone: "warning" },
      { label: "Goals on track", value: "83%", trend: "+6% this month", tone: "info" },
    ],
  },
  employee: {
    eyebrow: "My day at Northstar",
    title: "Good morning, Meera",
    subtitle: "You are checked in. Here is what needs your attention today.",
    metrics: [
      { label: "Attendance", value: "On time", trend: "Checked in at 9:21 AM", tone: "success" },
      { label: "Leave balance", value: "37 days", trend: "Across 4 leave types", tone: "primary" },
      { label: "My tasks", value: "4", trend: "1 due today", tone: "warning" },
      { label: "Next payday", value: "7 days", trend: "Payroll in progress", tone: "info" },
    ],
  },
  super_admin: {
    eyebrow: "Platform operations",
    title: "Good morning, Kavya",
    subtitle: "All demo organizations and core platform services are healthy.",
    metrics: [
      { label: "Organizations", value: "18", trend: "+3 this month", tone: "primary" },
      { label: "Active users", value: "1,284", trend: "+8.4% this month", tone: "success" },
      { label: "Platform health", value: "99.98%", trend: "All systems operational", tone: "info" },
      { label: "Admin tasks", value: "5", trend: "1 needs review", tone: "warning" },
    ],
  },
};

export const WORK_ITEMS = [
  { id: "work-001", title: "Approve Rohan Kapoor's leave", description: "Casual leave · 2 days · Engineering", type: "Leave", employee: "Rohan Kapoor", department: "Engineering", priority: "High", dueAt: isoFromToday(0, 13), status: "Pending", personas: ["admin", "hr", "manager"], path: "/leave-management/leave-application" },
  { id: "work-002", title: "Review Product Designer offer", description: "Compensation is 4% above approved band", type: "Hiring", employee: "Mira Thomas", department: "Product", priority: "High", dueAt: isoFromToday(0, 16), status: "Pending", personas: ["admin", "hr"], path: "/job-management/application-details" },
  { id: "work-003", title: "Complete Meera's quarterly check-in", description: "Add manager notes and confirm next-quarter goals", type: "Performance", employee: "Meera Iyer", department: "Engineering", priority: "Medium", dueAt: isoFromToday(1, 17), status: "In progress", personas: ["manager"], path: "/appraisals" },
  { id: "work-004", title: "Verify Sana Khan's onboarding documents", description: "Bank proof and signed NDA are ready for review", type: "Document", employee: "Sana Khan", department: "People & Culture", priority: "Medium", dueAt: isoFromToday(1, 14), status: "Pending", personas: ["admin", "hr"], path: "/documents" },
  { id: "work-005", title: "Approve design research reimbursement", description: "₹1,850 · Materials for customer interviews", type: "Expense", employee: "Tara Bose", department: "Product", priority: "Low", dueAt: isoFromToday(2, 17), status: "Pending", personas: ["admin", "hr"], path: "/reimbursement" },
  { id: "work-006", title: "Update your quarterly goals", description: "Two key results need a progress update", type: "Performance", employee: "Meera Iyer", department: "Engineering", priority: "High", dueAt: isoFromToday(0, 18), status: "In progress", personas: ["employee"], path: "/personalDetails" },
  { id: "work-007", title: "Upload learning allowance receipt", description: "React performance course · ₹4,999", type: "Document", employee: "Meera Iyer", department: "Engineering", priority: "Medium", dueAt: isoFromToday(4, 17), status: "Pending", personas: ["employee"], path: "/reimbursement/add" },
  { id: "work-008", title: "Confirm Founders' Day attendance", description: "RSVP for the company town hall and celebration", type: "Engagement", employee: "Meera Iyer", department: "Engineering", priority: "Low", dueAt: isoFromToday(3, 12), status: "Pending", personas: ["employee", "manager"], path: "/announcement" },
  { id: "work-009", title: "Review Rahul Bhat's leave request", description: "Casual leave · 3 days · Sales & Partnerships", type: "Leave", employee: "Rahul Bhat", department: "Sales & Partnerships", priority: "Medium", dueAt: isoFromToday(1, 12), status: "Pending", personas: ["admin", "hr"], path: "/leave-management/leave-application" },
  { id: "work-010", title: "Publish wellness week reminder", description: "Draft is approved and scheduled for all employees", type: "Engagement", employee: "All employees", department: "People & Culture", priority: "Low", dueAt: isoFromToday(2, 10), status: "In progress", personas: ["admin", "hr"], path: "/announcement" },
  { id: "work-011", title: "Review platform access request", description: "Northstar Finance requested payroll export access", type: "Access", employee: "Diya Joshi", department: "Finance", priority: "High", dueAt: isoFromToday(0, 15), status: "Pending", personas: ["super_admin"], path: "/admin" },
  { id: "work-012", title: "Approve new organization setup", description: "Brightwave Labs · Growth plan · 76 seats", type: "Platform", employee: "Brightwave Labs", department: "Platform", priority: "Medium", dueAt: isoFromToday(2, 17), status: "Pending", personas: ["super_admin"], path: "/companies" },
  { id: "work-013", title: "Complete security review", description: "Quarterly admin permission certification", type: "Compliance", employee: "Platform team", department: "Platform", priority: "Medium", dueAt: isoFromToday(5, 17), status: "In progress", personas: ["super_admin"], path: "/settings/general-settings" },
];

export const AI_ACTIONS = {
  admin: [
    { id: "ai-admin-1", title: "Payroll variance detected", insight: "Engineering payroll is 6.2% higher than last month, driven by two new joiners and one allowance correction.", confidence: 94, action: "Review payroll", path: "/payroll-management/payroll", impact: "₹2.8L variance explained" },
    { id: "ai-admin-2", title: "Retention conversation suggested", insight: "Three high-performing employees have not had a career check-in in over 90 days.", confidence: 88, action: "Create check-ins", path: "/appraisals", impact: "3 employees" },
  ],
  hr: [
    { id: "ai-hr-1", title: "Interview plan ready", insight: "Scriza AI grouped 60 candidates by role and highlighted the five strongest profiles for this week's interviews.", confidence: 91, action: "Review shortlist", path: "/job-management/application-details", impact: "4.5 hours saved" },
    { id: "ai-hr-2", title: "Onboarding risk found", insight: "One upcoming joiner is missing bank details and policy acknowledgement seven days before joining.", confidence: 97, action: "Review checklist", path: "/documents", impact: "1 joiner at risk" },
  ],
  manager: [
    { id: "ai-manager-1", title: "Team capacity needs attention", insight: "Planned leave overlaps with the Atlas release window. Moving one code review will keep delivery on track.", confidence: 89, action: "Review team plan", path: "/my-team", impact: "1 delivery risk" },
    { id: "ai-manager-2", title: "Check-in brief prepared", insight: "Meera's recent work, goals, peer feedback, and learning activity are summarized for your conversation.", confidence: 93, action: "Open employee profile", path: "/people/employees/usr-1002", impact: "12 minutes saved" },
  ],
  employee: [
    { id: "ai-employee-1", title: "Your week, summarized", insight: "You completed 8 work items, contributed to two releases, and have one quarterly goal update due today.", confidence: 96, action: "Update goal", path: "/personalDetails", impact: "1 action due" },
    { id: "ai-employee-2", title: "Learning benefit available", insight: "Your ₹25,000 annual learning allowance is unused. Three role-relevant courses match your growth goals.", confidence: 86, action: "View benefit", path: "/announcement", impact: "₹25,000 available" },
  ],
  super_admin: [
    { id: "ai-super-1", title: "Healthy platform growth", insight: "Active seats grew 8.4% with no material increase in support volume or error rate.", confidence: 95, action: "View organizations", path: "/companies", impact: "+101 active users" },
    { id: "ai-super-2", title: "Access review recommended", insight: "Two organization administrators have not signed in for 60 days but retain billing permissions.", confidence: 92, action: "Review admins", path: "/admin", impact: "2 stale accounts" },
  ],
};

export const WORKFLOW_TEMPLATES = [
  { id: "wf-01", name: "New employee onboarding", description: "Coordinate documents, IT access, payroll, buddy assignment, and check-ins.", steps: 8, active: 3, owner: "People & Culture", icon: "person" },
  { id: "wf-02", name: "Leave approval", description: "Route leave requests to managers with coverage and balance checks.", steps: 4, active: 2, owner: "People Managers", icon: "calendar" },
  { id: "wf-03", name: "Quarterly check-in", description: "Collect employee updates, manager feedback, goals, and acknowledgements.", steps: 6, active: 8, owner: "People & Culture", icon: "review" },
  { id: "wf-04", name: "Employee offboarding", description: "Manage knowledge transfer, access removal, assets, and final payroll.", steps: 7, active: 1, owner: "People & Culture", icon: "exit" },
];

export const INSIGHT_QUESTIONS = [
  { id: "ins-01", question: "Where is attrition risk increasing?", answer: "Customer Success shows the highest modeled risk at 14%, concentrated in employees with 18–30 months tenure.", metric: "14%", label: "highest team risk", trend: "+3.1% vs last quarter", tone: "warning" },
  { id: "ins-02", question: "Are we hiring fast enough?", answer: "Median time-to-hire is 24 days, three days faster than last quarter. Engineering remains the longest at 31 days.", metric: "24 days", label: "median time-to-hire", trend: "3 days faster", tone: "success" },
  { id: "ins-03", question: "What is changing in workforce cost?", answer: "Monthly payroll grew 5.8%, mostly from planned Engineering hiring. Overtime and exception costs remain flat.", metric: "+5.8%", label: "monthly payroll", trend: "Within plan", tone: "info" },
  { id: "ins-04", question: "Which teams need manager attention?", answer: "Engineering has three overdue check-ins while Customer Success has the lowest engagement pulse this month.", metric: "2 teams", label: "need attention", trend: "5 suggested actions", tone: "primary" },
];

export const GLOBAL_SEARCH_ITEMS = [
  ...EMPLOYEES.map((item) => ({ id: item.userId, title: item.name, subtitle: `${item.designation} · ${item.department}`, category: "People", path: `/people/employees/${item.userId}`, roles: ["admin", "hr", "manager", "super_admin"] })),
  ...JOBS.map((item) => ({ id: item.jobId, title: item.title, subtitle: `${item.department} · ${item.status === "ACTIVE" ? "Open" : "Closed"}`, category: "Jobs", path: "/job-management/manage-jobs", roles: ["admin", "hr"] })),
  ...LEAVE_REQUESTS.map((item) => ({ id: item.leaveRequestId, title: `${item.employeeName} · ${item.leaveType}`, subtitle: `${item.totalDays} day${item.totalDays === 1 ? "" : "s"} · ${item.status}`, category: "Leave", path: "/leave-management/leave-application", roles: ["admin", "hr", "manager"] })),
  ...REIMBURSEMENTS.map((item) => ({ id: item.reimbursementId, title: `${item.employeeName} · ₹${item.amount.toLocaleString("en-IN")}`, subtitle: `${item.purpose} · ${item.status}`, category: "Expenses", path: "/reimbursement", roles: ["admin", "hr"] })),
];

export const HOME_UPDATES = { announcements: ANNOUNCEMENTS.slice(0, 3), holidays: HOLIDAYS.slice(0, 2) };


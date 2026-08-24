export const CAPABILITY_CATALOG = [
  { id: "people-directory", category: "People", name: "People Directory", description: "Every employee, relationship, and lifecycle record.", icon: "people", roles: ["admin", "hr"], path: "/employees", tags: ["employee", "directory", "profile"] },
  { id: "my-profile", category: "People", name: "My Profile", description: "Personal details, employment information, and requests.", icon: "profile", roles: ["employee", "manager"], path: "/personalDetails", tags: ["personal", "employee"] },
  { id: "employee-360", category: "People", name: "Employee 360", description: "Journey, work profile, documents, leave, and compensation.", icon: "profile", roles: ["admin", "hr", "manager", "super_admin"], path: "/people/employees/usr-1002", tags: ["timeline", "manager", "insight"] },
  { id: "add-employee", category: "People", name: "Add Employee", description: "Guided onboarding with access, documents, and workflow setup.", icon: "add-person", roles: ["admin", "hr"], path: "/employees/add", tags: ["hire", "onboard", "invite"] },
  { id: "departments", category: "People", name: "Departments", description: "Teams, ownership, headcount, and operating structure.", icon: "department", roles: ["admin", "hr", "employee", "manager"], pathByPersona: { employee: "/departments", manager: "/departments", default: "/departments" }, tags: ["team", "structure"] },
  { id: "designations", category: "People", name: "Designations", description: "Role architecture, levels, and job titles.", icon: "badge", roles: ["admin", "hr"], path: "/designation", tags: ["role", "title", "level"] },
  { id: "managers", category: "People", name: "Manager Directory", description: "People leaders, reporting load, and coverage.", icon: "manager", roles: ["admin", "hr"], path: "/employees/managers", tags: ["leader", "reporting"] },
  { id: "org-chart", category: "People", name: "Org Chart", description: "Navigate reporting lines and organizational structure.", icon: "org", roles: ["admin", "hr"], path: "/employees/org-chart", tags: ["hierarchy", "reporting"] },
  { id: "my-team", category: "People", name: "My Team", description: "Direct reports, team status, and manager actions.", icon: "team", roles: ["manager"], path: "/my-team", tags: ["manager", "reportees"] },

  { id: "attendance", category: "Time", name: "Attendance", description: "Daily presence, exceptions, shifts, and trends.", icon: "attendance", roles: ["admin", "hr", "employee", "manager"], pathByPersona: { employee: "/attendance", manager: "/attendance", default: "/attendances/view" }, tags: ["check in", "time", "shift"] },
  { id: "mark-attendance", category: "Time", name: "Mark Attendance", description: "Manage manual attendance and corrections.", icon: "check", roles: ["admin", "hr"], path: "/attendances/mark", tags: ["presence", "correction"] },
  { id: "leave", category: "Time", name: "Leave", description: "Balances, requests, approvals, and team coverage.", icon: "leave", roles: ["admin", "hr", "employee", "manager"], pathByPersona: { employee: "/leave-management", manager: "/leave-management", default: "/leave-management/leave-application" }, tags: ["time off", "holiday", "approval"] },
  { id: "leave-policy", category: "Time", name: "Leave Policies", description: "Country-aware leave types, eligibility, and allocations.", icon: "policy", roles: ["admin", "hr"], path: "/leave-management/leave-type", tags: ["leave type", "policy"] },
  { id: "assign-leave", category: "Time", name: "Assign Leave", description: "Allocate and correct employee leave balances.", icon: "calendar", roles: ["admin", "hr"], path: "/leave-management/assign-leave", tags: ["balance", "allocation"] },
  { id: "holiday-calendar", category: "Time", name: "Holiday Calendar", description: "Country, region, and organization holiday calendars.", icon: "holiday", roles: ["admin", "hr", "employee", "manager"], path: "/holiday", tags: ["public holiday", "calendar"] },

  { id: "talent-overview", category: "Talent", name: "Talent Overview", description: "Hiring health, funnel speed, and open demand.", icon: "talent", roles: ["admin", "hr"], path: "/job-management/dashboard", tags: ["recruitment", "hiring"] },
  { id: "jobs", category: "Talent", name: "Jobs", description: "Create, publish, and manage global job openings.", icon: "jobs", roles: ["admin", "hr", "employee", "manager"], pathByPersona: { employee: "/job-openings", manager: "/job-openings", default: "/job-management/manage-jobs" }, tags: ["opening", "career", "role"] },
  { id: "candidates", category: "Talent", name: "Candidates", description: "Applications, AI-assisted screening, and interview workflow.", icon: "candidates", roles: ["admin", "hr"], path: "/job-management/application-details", tags: ["applicant", "ATS", "interview"] },
  { id: "performance", category: "Talent", name: "Performance", description: "Goals, check-ins, reviews, and growth plans.", icon: "performance", roles: ["admin", "hr", "manager"], pathByPersona: { manager: "/my-team", default: "/appraisals" }, tags: ["appraisal", "goal", "review"] },
  { id: "internal-opportunities", category: "Talent", name: "Internal Opportunities", description: "Mentoring, gigs, mobility, and employee-led growth.", icon: "growth", roles: ["admin", "hr", "employee", "manager", "super_admin"], path: "/community", tags: ["career", "gig", "mentor"] },

  { id: "payroll", category: "Pay", name: "Run Payroll", description: "Gross-to-net review, exceptions, and country controls.", icon: "payroll", roles: ["admin", "hr"], path: "/payroll-management/payroll", tags: ["salary", "wage", "pay"] },
  { id: "my-pay", category: "Pay", name: "My Pay", description: "Payslips, earnings, deductions, and payment history.", icon: "wallet", roles: ["employee", "manager"], path: "/payroll-management", tags: ["payslip", "salary"] },
  { id: "allowances", category: "Pay", name: "Allowances", description: "Manage recurring and one-time earning components.", icon: "allowance", roles: ["admin", "hr"], path: "/payroll-management/allowance", tags: ["benefit", "earning"] },
  { id: "deductions", category: "Pay", name: "Deductions", description: "Statutory and organization deduction components.", icon: "deduction", roles: ["admin", "hr"], path: "/payroll-management/deduction", tags: ["tax", "statutory"] },
  { id: "reimbursements", category: "Pay", name: "Reimbursements", description: "Submit, review, and settle employee expenses.", icon: "receipt", roles: ["admin", "hr", "employee", "manager"], path: "/reimbursement", tags: ["expense", "claim"] },

  { id: "documents", category: "Operations", name: "Documents", description: "Contracts, identity records, letters, and expiry alerts.", icon: "document", roles: ["admin", "hr", "employee", "manager"], path: "/documents", tags: ["file", "contract", "letter"] },
  { id: "announcements", category: "Operations", name: "Announcements", description: "Targeted company communication and acknowledgements.", icon: "announcement", roles: ["admin", "hr", "employee", "manager"], path: "/announcement", tags: ["news", "communication"] },
  { id: "notifications", category: "Operations", name: "Notifications", description: "Action alerts, reminders, and delivery preferences.", icon: "notification", roles: ["admin", "hr", "employee", "manager"], path: "/notification", tags: ["alert", "reminder"] },
  { id: "country-os", category: "Operations", name: "Country OS", description: "Local vocabulary, authorities, documents, and rule readiness.", icon: "country", roles: ["admin", "hr", "employee", "manager", "super_admin"], path: "/country-os", tags: ["global", "local", "compliance"] },
  { id: "workflows", category: "Operations", name: "Workflows", description: "Human-controlled automation for repeatable people processes.", icon: "workflow", roles: ["admin", "hr", "super_admin"], path: "/workflows", tags: ["automation", "process"] },
  { id: "community", category: "Operations", name: "Community", description: "Recognition, communities, mentoring, and belonging.", icon: "community", roles: ["admin", "hr", "employee", "manager", "super_admin"], path: "/community", tags: ["social", "recognition", "culture"] },

  { id: "my-work", category: "Intelligence", name: "My Work", description: "One prioritized inbox for requests, approvals, and follow-ups.", icon: "work", roles: ["admin", "hr", "employee", "manager", "super_admin"], path: "/my-work", tags: ["task", "approval", "inbox"] },
  { id: "insights", category: "Intelligence", name: "People Insights", description: "Business questions, workforce signals, and drilldowns.", icon: "insights", roles: ["admin", "hr", "manager", "super_admin"], pathByPersona: { manager: "/my-team", default: "/insights" }, tags: ["analytics", "report", "risk"] },
  { id: "scriza-ai", category: "Intelligence", name: "Scriza AI", description: "Explain people data and prepare reviewable actions.", icon: "ai", roles: ["admin", "hr", "employee", "manager", "super_admin"], path: "/scriza-ai", tags: ["assistant", "copilot", "ask"] },
  { id: "app-directory", category: "Intelligence", name: "All Apps", description: "The complete Scriza capability directory—nothing hidden.", icon: "apps", roles: ["admin", "hr", "employee", "manager", "super_admin"], path: "/apps", tags: ["feature", "module", "launcher"] },

  { id: "health", category: "Platform", name: "System Health", description: "Availability, endpoints, and operational diagnostics.", icon: "health", roles: ["admin"], path: "/health-monitor", tags: ["uptime", "monitor"] },
  { id: "subscription", category: "Platform", name: "Subscription", description: "Plan, enabled capabilities, and organization billing.", icon: "subscription", roles: ["admin", "super_admin"], pathByPersona: { super_admin: "/subscription-plans", default: "/subscription" }, tags: ["plan", "billing"] },
  { id: "organizations", category: "Platform", name: "Organizations", description: "Global customer organizations and platform setup.", icon: "company", roles: ["super_admin"], path: "/companies", tags: ["tenant", "company"] },
  { id: "platform-admins", category: "Platform", name: "Platform Admins", description: "Administrator access and platform permissions.", icon: "admin", roles: ["super_admin"], path: "/admin", tags: ["access", "permission"] },
];

export const resolveCapabilityPath = (item, persona) => item.pathByPersona?.[persona] || item.pathByPersona?.default || item.path;

export const COMMUNITY_POSTS = [
  { id: "post-1", type: "recognition", author: "Zoya Ali", authorRole: "Customer Success Director", flag: "🇰🇪", time: "18 min", title: "Customer obsession, lived", body: "Celebrating Karan and Riya for turning a difficult Atlas rollout into a customer story the whole company can learn from.", tags: ["Customer first", "+120 points"], reactions: 48, comments: 9 },
  { id: "post-2", type: "milestone", author: "Aarav Mehta", authorRole: "Engineering Manager", flag: "🇮🇳", time: "1 hr", title: "A release worth remembering", body: "The platform team shipped the new audit layer with zero downtime across all nine country workspaces.", tags: ["Craft", "Global scale"], reactions: 76, comments: 14 },
  { id: "post-3", type: "welcome", author: "Nikhil Jain", authorRole: "HR Business Partner", flag: "🇳🇬", time: "3 hr", title: "Welcome to Northstar", body: "Three new teammates joined our Lagos and Nairobi hubs today. Drop in and say hello.", tags: ["Belonging", "New joiners"], reactions: 91, comments: 23 },
];

export const COMMUNITIES = [
  { id: "community-1", name: "Women building Africa", members: 284, activity: "24 new posts", color: "#FFE4E7", emoji: "🌍" },
  { id: "community-2", name: "AI builders guild", members: 418, activity: "Live session Friday", color: "#EEEAFE", emoji: "✦" },
  { id: "community-3", name: "First-time managers", members: 163, activity: "12 mentors available", color: "#E5F0FF", emoji: "↗" },
  { id: "community-4", name: "Wellbeing circle", members: 327, activity: "7-day reset starts Monday", color: "#DDF8EC", emoji: "☀" },
];

export const INTERNAL_OPPORTUNITIES = [
  { id: "gig-1", title: "Country launch squad · Kenya", type: "6-week gig", owner: "Global People Ops", skills: ["Payroll", "Research"], applicants: 8 },
  { id: "gig-2", title: "Mentor a new engineering lead", type: "Mentorship", owner: "Engineering", skills: ["Leadership", "Coaching"], applicants: 4 },
  { id: "gig-3", title: "Design the annual culture week", type: "Cross-team project", owner: "Community", skills: ["Events", "Storytelling"], applicants: 17 },
];

export const GLOBAL_SIGNALS = [
  { id: "signal-1", label: "Belonging", value: 86, delta: "+4", color: "#6D5DFC" },
  { id: "signal-2", label: "Manager health", value: 78, delta: "+2", color: "#2563EB" },
  { id: "signal-3", label: "Growth mobility", value: 71, delta: "+8", color: "#0F9F8F" },
  { id: "signal-4", label: "Payroll confidence", value: 94, delta: "+1", color: "#D97706" },
];

const DAY_MS = 24 * 60 * 60 * 1000;
const AVATAR = "/assets/images/dummy-user.png";
const COMPANY_LOGO = "/assets/logo.png";

const dateFromToday = (offset = 0) => {
  const date = new Date(Date.now() + offset * DAY_MS);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const timestampFromToday = (offset = 0, hour = 9) =>
  `${dateFromToday(offset)}T${String(hour).padStart(2, "0")}:30:00.000Z`;

export const DEMO_FEATURES = [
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

export const ORGANIZATION = {
  companyId: "company-northstar",
  companyName: "Northstar Digital Labs",
  legalName: "Northstar Digital Labs India Pvt. Ltd.",
  industry: "Software & Technology",
  email: "people@northstar.demo",
  phoneNumber: "+91 80 4123 7788",
  country: "India",
  state: "Karnataka",
  city: "Bengaluru",
  address: "Indiranagar, Bengaluru, Karnataka 560038",
  currency: "INR",
  timezone: "Asia/Kolkata",
  website: "northstar.demo",
  logo: COMPANY_LOGO,
  companyLogo: COMPANY_LOGO,
  status: "Active",
  plan: "Growth",
  planType: "Annual",
  employeeCount: 24,
  createdAt: "2022-04-18T09:00:00.000Z",
};

export const DEMO_PROFILE = {
  id: "usr-1011",
  _id: "usr-1011",
  userId: "usr-1011",
  employeeId: "NS-1011",
  firstName: "Priya",
  lastName: "Sharma",
  name: "Priya Sharma",
  email: "priya.sharma@northstar.demo",
  phoneNumber: "+91 98765 41011",
  role: "admin",
  designation: "People Operations Lead",
  department: "People & Culture",
  companyId: ORGANIZATION.companyId,
  companyName: ORGANIZATION.companyName,
  image: AVATAR,
  companyLogo: COMPANY_LOGO,
  status: "Active",
  isActive: true,
  allowedFeatures: DEMO_FEATURES,
  planName: "Growth",
};

export const DEPARTMENTS = [
  { departmentId: "dep-eng", department: "Engineering", code: "ENG", description: "Product engineering, platform, QA, and infrastructure.", managerName: "Aarav Mehta", status: "Active", employeeCount: 6, createdAt: timestampFromToday(-620) },
  { departmentId: "dep-product", department: "Product", code: "PRD", description: "Product strategy, research, design, and analytics.", managerName: "Neha Rao", status: "Active", employeeCount: 4, createdAt: timestampFromToday(-600) },
  { departmentId: "dep-people", department: "People & Culture", code: "PPL", description: "People operations, hiring, engagement, and workplace programs.", managerName: "Priya Sharma", status: "Active", employeeCount: 3, createdAt: timestampFromToday(-580) },
  { departmentId: "dep-sales", department: "Sales & Partnerships", code: "SAL", description: "Revenue, partnerships, and new business growth.", managerName: "Vikram Singh", status: "Active", employeeCount: 4, createdAt: timestampFromToday(-560) },
  { departmentId: "dep-finance", department: "Finance", code: "FIN", description: "Planning, payroll, accounting, and compliance.", managerName: "Manish Patel", status: "Active", employeeCount: 3, createdAt: timestampFromToday(-540) },
  { departmentId: "dep-success", department: "Customer Success", code: "CS", description: "Onboarding, adoption, support, and customer outcomes.", managerName: "Zoya Ali", status: "Active", employeeCount: 4, createdAt: timestampFromToday(-520) },
];

export const DESIGNATIONS = [
  { designationId: "des-eng-manager", designation: "Engineering Manager", departmentId: "dep-eng", department: "Engineering", status: "Active" },
  { designationId: "des-senior-engineer", designation: "Senior Software Engineer", departmentId: "dep-eng", department: "Engineering", status: "Active" },
  { designationId: "des-engineer", designation: "Software Engineer", departmentId: "dep-eng", department: "Engineering", status: "Active" },
  { designationId: "des-qa", designation: "QA Engineer", departmentId: "dep-eng", department: "Engineering", status: "Active" },
  { designationId: "des-devops", designation: "DevOps Engineer", departmentId: "dep-eng", department: "Engineering", status: "Active" },
  { designationId: "des-product-head", designation: "Head of Product", departmentId: "dep-product", department: "Product", status: "Active" },
  { designationId: "des-product-manager", designation: "Product Manager", departmentId: "dep-product", department: "Product", status: "Active" },
  { designationId: "des-designer", designation: "UI/UX Designer", departmentId: "dep-product", department: "Product", status: "Active" },
  { designationId: "des-product-analyst", designation: "Product Analyst", departmentId: "dep-product", department: "Product", status: "Active" },
  { designationId: "des-people-lead", designation: "People Operations Lead", departmentId: "dep-people", department: "People & Culture", status: "Active" },
  { designationId: "des-hrbp", designation: "HR Business Partner", departmentId: "dep-people", department: "People & Culture", status: "Active" },
  { designationId: "des-talent", designation: "Talent Acquisition Specialist", departmentId: "dep-people", department: "People & Culture", status: "Active" },
  { designationId: "des-sales-director", designation: "Sales Director", departmentId: "dep-sales", department: "Sales & Partnerships", status: "Active" },
  { designationId: "des-account-exec", designation: "Account Executive", departmentId: "dep-sales", department: "Sales & Partnerships", status: "Active" },
  { designationId: "des-sdr", designation: "Sales Development Representative", departmentId: "dep-sales", department: "Sales & Partnerships", status: "Active" },
  { designationId: "des-partnerships", designation: "Partnerships Manager", departmentId: "dep-sales", department: "Sales & Partnerships", status: "Active" },
  { designationId: "des-finance-manager", designation: "Finance Manager", departmentId: "dep-finance", department: "Finance", status: "Active" },
  { designationId: "des-finance-analyst", designation: "Finance Analyst", departmentId: "dep-finance", department: "Finance", status: "Active" },
  { designationId: "des-payroll", designation: "Payroll Specialist", departmentId: "dep-finance", department: "Finance", status: "Active" },
  { designationId: "des-success-director", designation: "Customer Success Director", departmentId: "dep-success", department: "Customer Success", status: "Active" },
  { designationId: "des-success-manager", designation: "Customer Success Manager", departmentId: "dep-success", department: "Customer Success", status: "Active" },
  { designationId: "des-success-associate", designation: "Customer Success Associate", departmentId: "dep-success", department: "Customer Success", status: "Active" },
  { designationId: "des-implementation", designation: "Implementation Specialist", departmentId: "dep-success", department: "Customer Success", status: "Active" },
];

const EMPLOYEE_SEEDS = [
  ["Aarav", "Mehta", "dep-eng", "des-eng-manager", null, 185000],
  ["Meera", "Iyer", "dep-eng", "des-senior-engineer", "usr-1001", 145000],
  ["Rohan", "Kapoor", "dep-eng", "des-engineer", "usr-1001", 98000],
  ["Kavya", "Nair", "dep-eng", "des-engineer", "usr-1001", 94000],
  ["Dev", "Shah", "dep-eng", "des-qa", "usr-1001", 88000],
  ["Isha", "Verma", "dep-eng", "des-devops", "usr-1001", 118000],
  ["Neha", "Rao", "dep-product", "des-product-head", null, 178000],
  ["Arjun", "Sethi", "dep-product", "des-product-manager", "usr-1007", 128000],
  ["Tara", "Bose", "dep-product", "des-designer", "usr-1007", 102000],
  ["Kabir", "Malhotra", "dep-product", "des-product-analyst", "usr-1007", 84000],
  ["Priya", "Sharma", "dep-people", "des-people-lead", null, 138000],
  ["Nikhil", "Jain", "dep-people", "des-hrbp", "usr-1011", 92000],
  ["Sana", "Khan", "dep-people", "des-talent", "usr-1011", 78000],
  ["Vikram", "Singh", "dep-sales", "des-sales-director", null, 170000],
  ["Ananya", "Gupta", "dep-sales", "des-account-exec", "usr-1014", 108000],
  ["Rahul", "Bhat", "dep-sales", "des-sdr", "usr-1014", 72000],
  ["Simran", "Kaur", "dep-sales", "des-partnerships", "usr-1014", 116000],
  ["Manish", "Patel", "dep-finance", "des-finance-manager", null, 152000],
  ["Diya", "Joshi", "dep-finance", "des-finance-analyst", "usr-1018", 86000],
  ["Aditya", "Menon", "dep-finance", "des-payroll", "usr-1018", 82000],
  ["Zoya", "Ali", "dep-success", "des-success-director", null, 164000],
  ["Karan", "Wadhwa", "dep-success", "des-success-manager", "usr-1021", 112000],
  ["Riya", "Sen", "dep-success", "des-success-associate", "usr-1021", 74000],
  ["Mohit", "Arora", "dep-success", "des-implementation", "usr-1021", 96000],
];

export const EMPLOYEES = EMPLOYEE_SEEDS.map((seed, index) => {
  const [firstName, lastName, departmentId, designationId, managerId, salary] = seed;
  const department = DEPARTMENTS.find((item) => item.departmentId === departmentId);
  const designation = DESIGNATIONS.find((item) => item.designationId === designationId);
  const managerSeed = managerId
    ? EMPLOYEE_SEEDS[Number(managerId.split("-")[1]) - 1001]
    : null;
  const userId = `usr-${1001 + index}`;
  const employeeId = `NS-${1001 + index}`;
  const name = `${firstName} ${lastName}`;

  return {
    id: userId,
    _id: userId,
    userId,
    employeeId,
    empId: employeeId,
    firstName,
    lastName,
    name,
    fullName: name,
    email: `${firstName}.${lastName}@northstar.demo`.toLowerCase(),
    workEmail: `${firstName}.${lastName}@northstar.demo`.toLowerCase(),
    phoneNumber: `+91 98765 4${String(1001 + index).slice(-4)}`,
    departmentId,
    department: department.department,
    departmentName: department.department,
    designationId,
    designation: designation.designation,
    designationName: designation.designation,
    reportingManagerId: managerId,
    reportingManagerName: managerSeed ? `${managerSeed[0]} ${managerSeed[1]}` : "Leadership Team",
    dateOfHiring: dateFromToday(-(1100 - index * 31)),
    dateOfHire: dateFromToday(-(1100 - index * 31)),
    joiningDate: dateFromToday(-(1100 - index * 31)),
    dateOfBirth: `199${index % 8}-${String((index % 12) + 1).padStart(2, "0")}-${String((index % 24) + 1).padStart(2, "0")}`,
    gender: index % 2 === 0 ? "Male" : "Female",
    employmentType: "Full Time",
    workLocation: index % 3 === 0 ? "Hybrid" : "Bengaluru",
    branch: "Bengaluru HQ",
    salary,
    status: index === 15 ? "Inactive" : "Active",
    isActive: index !== 15,
    image: AVATAR,
    avatar: AVATAR,
    role: index === 10 ? "admin" : "user",
  };
});

const employee = (userId) => EMPLOYEES.find((item) => item.userId === userId);

export const LEAVE_TYPES = [
  { leaveTypeId: "leave-casual", leaveType: "Casual Leave", name: "Casual Leave", days: 12, status: "Active", createdAt: timestampFromToday(-400) },
  { leaveTypeId: "leave-sick", leaveType: "Sick Leave", name: "Sick Leave", days: 10, status: "Active", createdAt: timestampFromToday(-400) },
  { leaveTypeId: "leave-earned", leaveType: "Earned Leave", name: "Earned Leave", days: 18, status: "Active", createdAt: timestampFromToday(-400) },
  { leaveTypeId: "leave-wellness", leaveType: "Wellness Day", name: "Wellness Day", days: 4, status: "Active", createdAt: timestampFromToday(-180) },
];

export const LEAVE_REQUESTS = [
  { leaveRequestId: "lr-007", userId: "usr-1002", employeeName: "Meera Iyer", employeeId: "NS-1002", department: "Engineering", departmentId: "dep-eng", leaveType: "Earned Leave", leaveDate: dateFromToday(20), startDate: dateFromToday(20), endDate: dateFromToday(22), totalDays: 3, days: 3, reason: "Family trip planned in advance", status: "approved", managerApproval: "Approved", managerName: "Aarav Mehta", appliedAt: timestampFromToday(-9) },
  { leaveRequestId: "lr-001", userId: "usr-1003", employeeName: "Rohan Kapoor", employeeId: "NS-1003", department: "Engineering", departmentId: "dep-eng", leaveType: "Casual Leave", leaveDate: dateFromToday(4), startDate: dateFromToday(4), endDate: dateFromToday(5), totalDays: 2, days: 2, reason: "Family function outside Bengaluru", status: "pending", managerApproval: "Pending", managerName: "Aarav Mehta", appliedAt: timestampFromToday(-2) },
  { leaveRequestId: "lr-002", userId: "usr-1009", employeeName: "Tara Bose", employeeId: "NS-1009", department: "Product", departmentId: "dep-product", leaveType: "Wellness Day", leaveDate: dateFromToday(7), startDate: dateFromToday(7), endDate: dateFromToday(7), totalDays: 1, days: 1, reason: "Personal wellness day", status: "approved", managerApproval: "Approved", managerName: "Neha Rao", appliedAt: timestampFromToday(-5) },
  { leaveRequestId: "lr-003", userId: "usr-1013", employeeName: "Sana Khan", employeeId: "NS-1013", department: "People & Culture", departmentId: "dep-people", leaveType: "Sick Leave", leaveDate: dateFromToday(-4), startDate: dateFromToday(-4), endDate: dateFromToday(-3), totalDays: 2, days: 2, reason: "Medical recovery", status: "approved", managerApproval: "Approved", managerName: "Priya Sharma", appliedAt: timestampFromToday(-8) },
  { leaveRequestId: "lr-004", userId: "usr-1016", employeeName: "Rahul Bhat", employeeId: "NS-1016", department: "Sales & Partnerships", departmentId: "dep-sales", leaveType: "Casual Leave", leaveDate: dateFromToday(10), startDate: dateFromToday(10), endDate: dateFromToday(12), totalDays: 3, days: 3, reason: "Travel with family", status: "pending", managerApproval: "Pending", managerName: "Vikram Singh", appliedAt: timestampFromToday(-1) },
  { leaveRequestId: "lr-005", userId: "usr-1019", employeeName: "Diya Joshi", employeeId: "NS-1019", department: "Finance", departmentId: "dep-finance", leaveType: "Earned Leave", leaveDate: dateFromToday(15), startDate: dateFromToday(15), endDate: dateFromToday(19), totalDays: 5, days: 5, reason: "Annual vacation", status: "approved", managerApproval: "Approved", managerName: "Manish Patel", appliedAt: timestampFromToday(-12) },
  { leaveRequestId: "lr-006", userId: "usr-1023", employeeName: "Riya Sen", employeeId: "NS-1023", department: "Customer Success", departmentId: "dep-success", leaveType: "Casual Leave", leaveDate: dateFromToday(2), startDate: dateFromToday(2), endDate: dateFromToday(2), totalDays: 1, days: 1, reason: "Home appointment", status: "rejected", rejectionReason: "Quarterly customer review coverage required", managerApproval: "Rejected", managerName: "Zoya Ali", appliedAt: timestampFromToday(-4) },
];

export const ASSIGNED_LEAVES = EMPLOYEES.map((item, index) => {
  const used = 3 + (index % 8);
  const total = 44;
  return {
    userId: item.userId,
    departmentId: item.departmentId,
    department: item.department,
    employee: { userId: item.userId, employeeId: item.employeeId, name: item.name, firstName: item.firstName, lastName: item.lastName, image: item.image, departmentId: item.departmentId, department: item.department },
    total,
    used,
    remaining: total - used,
    year: new Date().getFullYear(),
    leaves: LEAVE_TYPES.map((type, typeIndex) => ({
      leaveId: type.leaveTypeId,
      leaveType: type.leaveType,
      total: type.days,
      used: Math.min(type.days, (index + typeIndex) % 5),
      remaining: type.days - Math.min(type.days, (index + typeIndex) % 5),
    })),
  };
});

export const HOLIDAYS = [
  { holidayId: "hol-001", holidayName: "Founders' Day", name: "Founders' Day", date: dateFromToday(9), description: "Northstar's annual company celebration and town hall.", status: "Active" },
  { holidayId: "hol-002", holidayName: "Independence Day Observance", name: "Independence Day Observance", date: dateFromToday(28), description: "Company holiday observed across India offices.", status: "Active" },
  { holidayId: "hol-003", holidayName: "People Recharge Day", name: "People Recharge Day", date: dateFromToday(51), description: "Quarterly company-wide wellness break.", status: "Active" },
  { holidayId: "hol-004", holidayName: "Festival Holiday", name: "Festival Holiday", date: dateFromToday(76), description: "Optional regional festival holiday.", status: "Active" },
  { holidayId: "hol-005", holidayName: "Year-End Break", name: "Year-End Break", date: dateFromToday(118), description: "Company year-end closure begins.", status: "Active" },
];

export const ANNOUNCEMENTS = [
  { announcementId: "ann-001", announcementHeading: "Quarterly town hall this Friday", title: "Quarterly town hall this Friday", announcementDetails: "Join the leadership team for Q3 highlights, customer wins, and the roadmap for the next quarter.", description: "Join the leadership team for Q3 highlights, customer wins, and the roadmap for the next quarter.", publishedBy: { name: "Priya Sharma", userId: "usr-1011" }, publishDate: dateFromToday(-1), startDate: dateFromToday(-1), endDate: dateFromToday(5), status: "Published", department: ["All Departments"] },
  { announcementId: "ann-002", announcementHeading: "New learning allowance is live", title: "New learning allowance is live", announcementDetails: "Every employee can now claim up to ₹25,000 annually for courses, books, and professional certifications.", description: "Every employee can now claim up to ₹25,000 annually for courses, books, and professional certifications.", publishedBy: { name: "Nikhil Jain", userId: "usr-1012" }, publishDate: dateFromToday(-6), startDate: dateFromToday(-6), endDate: dateFromToday(25), status: "Published", department: ["All Departments"] },
  { announcementId: "ann-003", announcementHeading: "Customer launch milestone", title: "Customer launch milestone", announcementDetails: "The Customer Success and Engineering teams completed the Atlas rollout ahead of schedule. Congratulations to everyone involved.", description: "The Customer Success and Engineering teams completed the Atlas rollout ahead of schedule.", publishedBy: { name: "Zoya Ali", userId: "usr-1021" }, publishDate: dateFromToday(-3), startDate: dateFromToday(-3), endDate: dateFromToday(12), status: "Published", department: ["Engineering", "Customer Success"] },
  { announcementId: "ann-004", announcementHeading: "Office wellness week", title: "Office wellness week", announcementDetails: "Daily health sessions, ergonomic desk checks, and a Friday team sports event are scheduled for next week.", description: "Daily health sessions, ergonomic desk checks, and a Friday team sports event are scheduled for next week.", publishedBy: { name: "Priya Sharma", userId: "usr-1011" }, publishDate: dateFromToday(-2), startDate: dateFromToday(8), endDate: dateFromToday(13), status: "Scheduled", department: ["All Departments"] },
];

export const APPRAISALS = EMPLOYEES.slice(1, 9).map((item, index) => ({
  appraisalId: `apr-${String(index + 1).padStart(3, "0")}`,
  userId: item.employeeId,
  employeeUserId: item.userId,
  employeeId: item.employeeId,
  employeeName: item.name,
  department: item.department,
  departmentId: item.departmentId,
  designation: item.designation,
  designationId: item.designationId,
  employeeSalary: item.salary,
  currentSalary: item.salary,
  appraisalPercent: 8 + (index % 5),
  appraisalDate: dateFromToday(18 + index * 5),
  status: index < 3 ? "Completed" : "Scheduled",
  notes: index < 3 ? "Strong delivery and cross-functional collaboration." : "Quarterly performance review scheduled.",
}));

export const PAYROLLS = EMPLOYEES.map((item, index) => {
  const basicSalary = Math.round(item.salary * 0.5);
  const totalEarnings = item.salary + 3000 + (index % 4) * 1000;
  const totalDeductions = Math.round(totalEarnings * 0.09);
  return {
    payrollId: `pay-${item.userId}`,
    _id: `pay-${item.userId}`,
    userId: item.userId,
    employeeId: item.employeeId,
    employeeName: item.name,
    employee: { userId: item.userId, employeeId: item.employeeId, name: item.name, department: item.department, designation: item.designation, email: item.email },
    month: new Date().toLocaleString("en-US", { month: "long" }),
    monthNumber: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    basicSalary,
    totalEarnings,
    grossSalary: totalEarnings,
    totalDeductions,
    deduction: totalDeductions,
    netSalary: totalEarnings - totalDeductions,
    payslipType: "Monthly",
    status: "Processed",
    paymentDate: dateFromToday(-2),
    earnings: [
      { name: "Basic Salary", amount: basicSalary },
      { name: "House Rent Allowance", amount: Math.round(item.salary * 0.25) },
      { name: "Special Allowance", amount: totalEarnings - basicSalary - Math.round(item.salary * 0.25) },
    ],
    deductions: [
      { name: "Provident Fund", amount: Math.round(totalDeductions * 0.65) },
      { name: "Professional Tax", amount: Math.round(totalDeductions * 0.35) },
    ],
  };
});

export const ALLOWANCES = [
  { allowanceId: "allow-001", id: "allow-001", name: "House Rent Allowance", status: "Active", createdAt: timestampFromToday(-460) },
  { allowanceId: "allow-002", id: "allow-002", name: "Internet & Mobile", status: "Active", createdAt: timestampFromToday(-320) },
  { allowanceId: "allow-003", id: "allow-003", name: "Learning Allowance", status: "Active", createdAt: timestampFromToday(-90) },
  { allowanceId: "allow-004", id: "allow-004", name: "Travel Allowance", status: "Active", createdAt: timestampFromToday(-210) },
];

export const DEDUCTIONS = [
  { deductionId: "ded-001", id: "ded-001", name: "Provident Fund", status: "Active", createdAt: timestampFromToday(-460) },
  { deductionId: "ded-002", id: "ded-002", name: "Professional Tax", status: "Active", createdAt: timestampFromToday(-460) },
  { deductionId: "ded-003", id: "ded-003", name: "Income Tax", status: "Active", createdAt: timestampFromToday(-460) },
];

export const REIMBURSEMENTS = [
  ["usr-1002", 4200, "Client workshop travel", "approved"],
  ["usr-1009", 1850, "Design research materials", "pending"],
  ["usr-1012", 2600, "Recruitment event supplies", "approved"],
  ["usr-1015", 7200, "Customer visit flights", "pending"],
  ["usr-1019", 950, "Finance compliance books", "approved"],
  ["usr-1022", 3400, "Customer onboarding dinner", "rejected"],
].map(([userId, amount, remark, status], index) => {
  const item = employee(userId);
  return {
    reimbursementId: `reim-${String(index + 1).padStart(3, "0")}`,
    id: `reim-${String(index + 1).padStart(3, "0")}`,
    userId,
    employeeId: item.employeeId,
    employeeName: item.name,
    department: item.department,
    departmentId: item.departmentId,
    amount,
    remark,
    purpose: remark,
    status: status.charAt(0).toUpperCase() + status.slice(1),
    date: dateFromToday(-(index + 2)),
    createdAt: timestampFromToday(-(index + 2)),
    rejectionReason: status === "rejected" ? "Expense falls outside the current travel policy." : "",
    documents: [{ fileName: `receipt-${index + 1}.pdf`, fileType: "PDF", billUrl: "data:text/plain;charset=utf-8,Northstar%20demo%20receipt" }],
  };
});

export const DOCUMENTS = EMPLOYEES.slice(0, 10).flatMap((item, index) => [
  { documentId: `doc-${index + 1}-id`, userId: item.userId, employeeId: item.employeeId, employeeName: item.name, department: item.department, documentName: "Identity Verification", documentType: "PDF", status: "Approved", uploadDate: dateFromToday(-(90 - index)), fileUrl: "data:text/plain;charset=utf-8,Northstar%20identity%20document" },
  { documentId: `doc-${index + 1}-nda`, userId: item.userId, employeeId: item.employeeId, employeeName: item.name, department: item.department, documentName: "Employment NDA", documentType: "PDF", status: index % 4 === 0 ? "Pending" : "Approved", uploadDate: dateFromToday(-(70 - index)), fileUrl: "data:text/plain;charset=utf-8,Northstar%20employment%20document" },
]);

const JOBS_BASE = [
  { jobId: "job-001", _id: "job-001", title: "Senior Frontend Engineer", department: "Engineering", departmentId: "dep-eng", location: "Bengaluru / Hybrid", employmentType: "Full Time", openings: 2, totalOpenings: 2, applicationCount: 18, status: "ACTIVE", description: "Build reliable, accessible experiences for Northstar's people platform.", skills: ["React", "TypeScript", "Testing"], createdAt: timestampFromToday(-16), closingDate: dateFromToday(18) },
  { jobId: "job-002", _id: "job-002", title: "Product Designer", department: "Product", departmentId: "dep-product", location: "Bengaluru / Hybrid", employmentType: "Full Time", openings: 1, totalOpenings: 1, applicationCount: 12, status: "ACTIVE", description: "Shape end-to-end product journeys with research-led design.", skills: ["Figma", "Research", "Design Systems"], createdAt: timestampFromToday(-12), closingDate: dateFromToday(24) },
  { jobId: "job-003", _id: "job-003", title: "Customer Success Manager", department: "Customer Success", departmentId: "dep-success", location: "Mumbai / Remote", employmentType: "Full Time", openings: 2, totalOpenings: 2, applicationCount: 9, status: "ACTIVE", description: "Own enterprise customer outcomes from onboarding through renewal.", skills: ["SaaS", "Customer Success", "Analytics"], createdAt: timestampFromToday(-9), closingDate: dateFromToday(31) },
  { jobId: "job-004", _id: "job-004", title: "Finance Operations Analyst", department: "Finance", departmentId: "dep-finance", location: "Bengaluru", employmentType: "Full Time", openings: 1, totalOpenings: 1, applicationCount: 7, status: "ACTIVE", description: "Support planning, reporting, and operational finance processes.", skills: ["Excel", "Financial Modeling", "Compliance"], createdAt: timestampFromToday(-7), closingDate: dateFromToday(21) },
  { jobId: "job-005", _id: "job-005", title: "Talent Acquisition Partner", department: "People & Culture", departmentId: "dep-people", location: "Bengaluru / Hybrid", employmentType: "Full Time", openings: 1, totalOpenings: 1, applicationCount: 14, status: "CLOSED", description: "Partner with leaders to build thoughtful, inclusive hiring programs.", skills: ["Recruiting", "Stakeholder Management", "Analytics"], createdAt: timestampFromToday(-38), closingDate: dateFromToday(-3) },
];

export const JOBS = JOBS_BASE.map((job, index) => ({
  ...job,
  position: job.title,
  noOfPosition: job.openings,
  expectedSalary: [2400000, 1800000, 1600000, 1200000, 1500000][index],
  requestedBy: ["Aarav Mehta", "Neha Rao", "Zoya Ali", "Manish Patel", "Priya Sharma"][index],
  postedDate: job.createdAt,
  lastDateToApply: job.closingDate,
  closeDate: job.status === "CLOSED" ? job.closingDate : "",
}));

export const JOB_APPLICATIONS = [
  ["app-001", "Aditi Kulkarni", "aditi.kulkarni@example.demo", "job-001", "SHORTLISTED", 91],
  ["app-002", "Yash Dubey", "yash.dubey@example.demo", "job-001", "INTERVIEW_SCHEDULED", 88],
  ["app-003", "Mira Thomas", "mira.thomas@example.demo", "job-002", "APPLIED", 84],
  ["app-004", "Neil Dsouza", "neil.dsouza@example.demo", "job-003", "SHORTLISTED", 87],
  ["app-005", "Pooja Reddy", "pooja.reddy@example.demo", "job-004", "APPLIED", 79],
  ["app-006", "Harsh Vora", "harsh.vora@example.demo", "job-005", "REJECTED", 68],
].map(([applicationId, name, email, jobId, status, atsScore], index) => ({
  applicationId,
  _id: applicationId,
  name,
  candidateName: name,
  email,
  phoneNumber: `+91 90000 20${String(index + 1).padStart(2, "0")}`,
  contact: email,
  jobId,
  job: JOBS.find((item) => item.jobId === jobId),
  jobTitle: JOBS.find((item) => item.jobId === jobId)?.title,
  status,
  atsScore,
  resume: "data:text/plain;charset=utf-8,Northstar%20demo%20resume",
  createdAt: timestampFromToday(-(index + 1)),
}));

export const NOTIFICATIONS = [
  { notificationId: "note-001", title: "Leave request pending", body: "Rohan Kapoor submitted a two-day casual leave request.", status: "unread", isRead: false, createdAt: timestampFromToday(0, 8) },
  { notificationId: "note-002", title: "Document awaiting review", body: "A new employment NDA is ready for approval.", status: "unread", isRead: false, createdAt: timestampFromToday(-1, 15) },
  { notificationId: "note-003", title: "Payroll processed", body: "This month's payroll has been processed for 24 employees.", status: "read", isRead: true, createdAt: timestampFromToday(-2, 11) },
  { notificationId: "note-004", title: "New job application", body: "Aditi Kulkarni applied for Senior Frontend Engineer.", status: "read", isRead: true, createdAt: timestampFromToday(-3, 10) },
  { notificationId: "note-005", title: "Upcoming town hall", body: "The quarterly town hall begins Friday at 4:00 PM.", status: "read", isRead: true, createdAt: timestampFromToday(-4, 16) },
  { notificationId: "note-006", title: "Appraisal cycle", body: "Eight employee appraisals are scheduled this month.", status: "read", isRead: true, createdAt: timestampFromToday(-6, 9) },
];

export const PLANS = [
  { planId: "plan-starter", plan: "Starter", description: "Core HR for small teams", pricePerMonth: 4999, pricePerYear: 49990, monthlyPrice: 4999, yearlyPrice: 49990, userLimit: 25, status: "Active", features: DEMO_FEATURES.slice(0, 7) },
  { planId: "plan-growth", plan: "Growth", description: "Complete people operations for growing teams", pricePerMonth: 9999, pricePerYear: 99990, monthlyPrice: 9999, yearlyPrice: 99990, userLimit: 100, status: "Active", features: DEMO_FEATURES },
  { planId: "plan-enterprise", plan: "Enterprise", description: "Advanced controls and support for larger organizations", pricePerMonth: 24999, pricePerYear: 249990, monthlyPrice: 24999, yearlyPrice: 249990, userLimit: 500, status: "Active", features: DEMO_FEATURES },
];

export const COMPANIES = [
  { ...ORGANIZATION, userId: "usr-1011", subscription: "Active", price: 99990 },
  { companyId: "company-summit", companyName: "Summit Retail Systems", plan: "Growth", planType: "Monthly", status: "Active", country: "India", currency: "INR", phoneNumber: "+91 22 4400 7788", employeeCount: 61, subscription: "Active", price: 9999, createdAt: timestampFromToday(-410), userId: "admin-summit" },
  { companyId: "company-blueharbor", companyName: "BlueHarbor Logistics", plan: "Enterprise", planType: "Annual", status: "Active", country: "Singapore", currency: "SGD", phoneNumber: "+65 6123 8800", employeeCount: 142, subscription: "Active", price: 249990, createdAt: timestampFromToday(-330), userId: "admin-blueharbor" },
  { companyId: "company-greenspark", companyName: "GreenSpark Energy", plan: "Starter", planType: "Monthly", status: "Inactive", country: "India", currency: "INR", phoneNumber: "+91 11 4400 6600", employeeCount: 18, subscription: "Paused", price: 4999, createdAt: timestampFromToday(-210), userId: "admin-greenspark" },
];

export const ADMINS = [
  { id: "admin-northstar", _id: "admin-northstar", userId: "usr-1011", name: "Priya Sharma", firstName: "Priya", lastName: "Sharma", email: "priya.sharma@northstar.demo", phoneNumber: "+91 98765 41011", company: ORGANIZATION.companyName, companyId: ORGANIZATION.companyId, status: "Active", image: AVATAR, createdAt: ORGANIZATION.createdAt },
  { id: "admin-summit", _id: "admin-summit", userId: "admin-summit", name: "Ritika Desai", email: "ritika@summit.demo", phoneNumber: "+91 98200 11220", company: "Summit Retail Systems", companyId: "company-summit", status: "Active", image: AVATAR, createdAt: timestampFromToday(-410) },
  { id: "admin-blueharbor", _id: "admin-blueharbor", userId: "admin-blueharbor", name: "Daniel Lim", email: "daniel@blueharbor.demo", phoneNumber: "+65 9123 7766", company: "BlueHarbor Logistics", companyId: "company-blueharbor", status: "Active", image: AVATAR, createdAt: timestampFromToday(-330) },
  { id: "admin-greenspark", _id: "admin-greenspark", userId: "admin-greenspark", name: "Naina Roy", email: "naina@greenspark.demo", phoneNumber: "+91 98110 55660", company: "GreenSpark Energy", companyId: "company-greenspark", status: "Inactive", image: AVATAR, createdAt: timestampFromToday(-210) },
];

export const INVOICES = COMPANIES.slice(0, 3).map((item, index) => ({
  invoiceId: `inv-${String(index + 1).padStart(4, "0")}`,
  invoiceNumber: `NSINV-${new Date().getFullYear()}-${String(index + 1).padStart(3, "0")}`,
  companyName: item.companyName,
  plan: item.plan,
  amount: item.price,
  transactionNumber: `TXN-82${String(index + 1).padStart(4, "0")}`,
  payDate: dateFromToday(-(index * 12 + 3)),
  lastPayDate: dateFromToday(index * 30 + 27),
  status: "Paid",
}));

export const BLOG_CATEGORIES = [
  { id: "cat-people", categoryId: "cat-people", name: "People Operations", slug: "people-operations", status: "Active" },
  { id: "cat-culture", categoryId: "cat-culture", name: "Workplace Culture", slug: "workplace-culture", status: "Active" },
  { id: "cat-product", categoryId: "cat-product", name: "Product Updates", slug: "product-updates", status: "Active" },
];

export const BLOGS = [
  { id: "blog-001", blogId: "blog-001", title: "Building a high-trust hybrid workplace", slug: "high-trust-hybrid-workplace", excerpt: "Practical rituals Northstar uses to keep hybrid teams aligned.", category: BLOG_CATEGORIES[1], status: "Published", author: "Priya Sharma", publishedAt: timestampFromToday(-18) },
  { id: "blog-002", blogId: "blog-002", title: "A simpler way to run quarterly reviews", slug: "simpler-quarterly-reviews", excerpt: "How lightweight goals and regular feedback improve appraisal quality.", category: BLOG_CATEGORIES[0], status: "Published", author: "Nikhil Jain", publishedAt: timestampFromToday(-31) },
  { id: "blog-003", blogId: "blog-003", title: "Northstar analytics: August release", slug: "analytics-august-release", excerpt: "New workforce insights for department and attendance trends.", category: BLOG_CATEGORIES[2], status: "Draft", author: "Neha Rao", publishedAt: timestampFromToday(-2) },
];

export const PROMOTIONS = [
  { id: "promo-001", promotionId: "promo-001", title: "Annual Growth Plan", description: "Two months free on annual Growth subscriptions.", status: "Active", startDate: dateFromToday(-15), endDate: dateFromToday(45) },
  { id: "promo-002", promotionId: "promo-002", title: "Startup Onboarding", description: "Complimentary onboarding for teams under 25 employees.", status: "Active", startDate: dateFromToday(-7), endDate: dateFromToday(60) },
];

export const INBOUND_REQUESTS = [
  { id: "demo-001", requestId: "demo-001", name: "Siddharth Rao", companyName: "Orbit Foods", email: "siddharth@orbitfoods.demo", phoneNumber: "+91 98990 11020", employeeCount: 82, message: "Looking for attendance and payroll automation.", status: "New", createdAt: timestampFromToday(-1) },
  { id: "demo-002", requestId: "demo-002", name: "Lena Wong", companyName: "Kite Commerce", email: "lena@kitecommerce.demo", phoneNumber: "+65 9112 8801", employeeCount: 45, message: "Interested in a multi-country HRMS demo.", status: "Contacted", createdAt: timestampFromToday(-3) },
];

export const CHAT_CONVERSATIONS = [
  { _id: "chat-people", id: "chat-people", type: "direct", name: "Nikhil Jain", participant: employee("usr-1012"), participants: [DEMO_PROFILE, employee("usr-1012")], unreadCount: 2, lastMessage: { text: "The town hall agenda is ready for review.", createdAt: timestampFromToday(0, 10), senderId: "usr-1012" }, updatedAt: timestampFromToday(0, 10) },
  { _id: "chat-leadership", id: "chat-leadership", type: "group", isGroup: true, groupName: "Leadership Team", name: "Leadership Team", participants: [employee("usr-1001"), employee("usr-1007"), DEMO_PROFILE, employee("usr-1014"), employee("usr-1018"), employee("usr-1021")], unreadCount: 0, lastMessage: { text: "Customer retention closed at 96% this quarter.", createdAt: timestampFromToday(-1, 16), senderId: "usr-1021" }, updatedAt: timestampFromToday(-1, 16) },
  { _id: "chat-finance", id: "chat-finance", type: "direct", name: "Manish Patel", participant: employee("usr-1018"), participants: [DEMO_PROFILE, employee("usr-1018")], unreadCount: 0, lastMessage: { text: "Payroll checks are complete.", createdAt: timestampFromToday(-2, 14), senderId: "usr-1018" }, updatedAt: timestampFromToday(-2, 14) },
];

export const CHAT_MESSAGES = {
  "chat-people": [
    { _id: "msg-001", id: "msg-001", conversationId: "chat-people", senderId: "usr-1011", senderName: "Priya Sharma", text: "Can you share the final town hall agenda?", createdAt: timestampFromToday(0, 9), seenBy: ["usr-1011", "usr-1012"] },
    { _id: "msg-002", id: "msg-002", conversationId: "chat-people", senderId: "usr-1012", senderName: "Nikhil Jain", text: "Yes, the town hall agenda is ready for review.", createdAt: timestampFromToday(0, 10), seenBy: ["usr-1012"] },
  ],
  "chat-leadership": [
    { _id: "msg-003", id: "msg-003", conversationId: "chat-leadership", senderId: "usr-1007", senderName: "Neha Rao", text: "The next-quarter roadmap is in the shared workspace.", createdAt: timestampFromToday(-1, 15), seenBy: ["usr-1011"] },
    { _id: "msg-004", id: "msg-004", conversationId: "chat-leadership", senderId: "usr-1021", senderName: "Zoya Ali", text: "Customer retention closed at 96% this quarter.", createdAt: timestampFromToday(-1, 16), seenBy: ["usr-1011"] },
  ],
  "chat-finance": [
    { _id: "msg-005", id: "msg-005", conversationId: "chat-finance", senderId: "usr-1018", senderName: "Manish Patel", text: "Payroll checks are complete.", createdAt: timestampFromToday(-2, 14), seenBy: ["usr-1011", "usr-1018"] },
  ],
};

export const buildOrgChart = () => {
  const managers = EMPLOYEES.filter((item) => !item.reportingManagerId);
  const buildNode = (item) => ({
    userId: item.userId,
    employeeId: item.employeeId,
    name: item.name,
    firstName: item.firstName,
    lastName: item.lastName,
    email: item.email,
    designation: item.designation,
    department: item.department,
    image: item.image,
    status: item.status,
    children: EMPLOYEES.filter((candidate) => candidate.reportingManagerId === item.userId).map(buildNode),
  });
  return managers.map(buildNode);
};

export const createStandaloneDataStore = () =>
  JSON.parse(
    JSON.stringify({
      departments: DEPARTMENTS,
      designations: DESIGNATIONS,
      employees: EMPLOYEES,
      leaveTypes: LEAVE_TYPES,
      leaveRequests: LEAVE_REQUESTS,
      assignedLeaves: ASSIGNED_LEAVES,
      holidays: HOLIDAYS,
      announcements: ANNOUNCEMENTS,
      appraisals: APPRAISALS,
      payrolls: PAYROLLS,
      allowances: ALLOWANCES,
      deductions: DEDUCTIONS,
      reimbursements: REIMBURSEMENTS,
      documents: DOCUMENTS,
      jobs: JOBS,
      applications: JOB_APPLICATIONS,
      notifications: NOTIFICATIONS,
      plans: PLANS,
      companies: COMPANIES,
      admins: ADMINS,
      invoices: INVOICES,
      blogCategories: BLOG_CATEGORIES,
      blogs: BLOGS,
      promotions: PROMOTIONS,
      inboundRequests: INBOUND_REQUESTS,
      conversations: CHAT_CONVERSATIONS,
      messages: CHAT_MESSAGES,
    }),
  );

export { AVATAR, COMPANY_LOGO, dateFromToday, timestampFromToday };

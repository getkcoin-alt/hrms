

// // export const API_BASE_URL = 'http://192.168.22.205:4005/api';
// // export const API_BASE_URL = "https://test.hrvico.com/back/api";
// export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// // export const API_BASE_URL = "https://app.hrvico.com/back/api";
// // export const API_BASE_URL = "http://localhost:4005/api";

// // export const API_BASE_URL = '/api';

// export const AUTH = {
//   LOGIN: "/logInGateway/Userlogin",
//   SEND_LOGIN_OTP: "/admin/auth/sendLoginOtp",
//   VERIFY_LOGIN_OTP: "/admin/auth/verifyLoginOtp",
//   LOGOUT: "/superadmin/auth/logout",
//   PROFILE: "/superadmin/auth/profile",
//   FORGET_PASSWORD: "/admin/auth/forgotPassword",
//   VERIFY_OTP: "/admin/auth/verifyOtp",
//   SET_NEW_PASS: "/admin/auth/resetPassword",
// };

// // Rest same...
// export const SUPER_ADMIN = {
//   PROFILE: "/profile/getProfile",
//   SUPERADMIN_PROFILE: "/superadmin/update/update-super-admin",
//   DASHBOARD: "/superadmin/dashboard/getDashboard",
//   COMPANIES: "/superadmin/companies/getAllCompanies",
//   EXPORT_PDF: (fromDate, endDate) => `/superadmin/pdf/generatePdf?fromDate=${fromDate}&toDate=${endDate}`,
//   GENERATE_INVOICE_PDF: "/superadmin/pdf/generateInvoicePdf",
//   CREATE_COMPANY: "/superadmin/companies/createCompany",
//   ALLCOUNTRY: "/superadmin/companies/country",
//   CURRENCY: (country) => `/superadmin/companies/country/currency/${country}`,
//   COMPANY: (id) => `/superadmin/companies/getCompanyById/${id}`,
//   UPDATECOMPANYPLAN: (id) => `/superadmin/companies/changePlan/${id}`,
//   UPDATECOMPANY: (id) => `/superadmin/companies/updateCompany/${id}`,
//   DELETE_COMPANY: (id) => `/superadmin/companies/deleteCompany/${id}`,

//   ADMINS: "/superadmin/admin/getAllAdmin",
//   ADMINSBYID: (id) => `/superadmin/admin/getAdminById/${id}`,
//   CREATE_ADMIN: "/superadmin/admin/createAdmin",
//   UPDATE_ADMIN: (id) => `/superadmin/admin/editAdmin/${id}`,
//   DELETE_ADMIN: (id) => `/superadmin/admin/deleteAdmin/${id}`,
//   INVOICES: "/superadmin/invoices/getAllInvoices",
//   ADDINVOICES: "/admin/subscription/generate-invoice",


//   PLANS: "/superadmin/subscriptionPlan/getAllPlans",
//   CREATE_PLAN: "/superadmin/subscriptionPlan/createPlan",
//   GETPlAN: (id) => `/superadmin/subscriptionPlan/getPlanById/${id}`,
//   UPDATEPlAN: (id) => `/superadmin/subscriptionPlan/updatePlan/${id}`,
//   DELETEPlAN: (id) => `/superadmin/subscriptionPlan/deletePlan/${id}`,

//   BLOGS: "/superadmin/blog",
//   CREATE_BLOG: "/superadmin/blog/blog",
//   BLOG_BY_ID: (id) => `/superadmin/blog/id/${id}`,
//   BLOG_BY_SLUG: (slug) => `/superadmin/blog/${slug}`,
//   UPDATE_BLOG: (id) => `/superadmin/blog/id/${id}`,
//   DELETE_BLOG: (id) => `/superadmin/blog/id/${id}`,
//   BLOG_CATEGORIES: "/superadmin/blogCategory/blog-categories",
//   BLOG_CATEGORY_BY_ID: (id) => `/superadmin/blogCategory/blog-categories/${id}`,

//   PROMOTIONS: "/superadmin/promotion/getAll",
//   CREATE_PROMOTION: "/superadmin/promotion/create",
//   PROMOTION_BY_SLUG: (slug) => `/superadmin/promotion/slug/${slug}`,
//   UPDATE_PROMOTION: (id) => `/superadmin/promotion/update/${id}`,
//   DELETE_PROMOTION: (id) => `/superadmin/promotion/delete/${id}`,

//   INBOUND_REQUESTS: "/demo/get-demo-request",


// };

// export const ADMIN = {
//   PROFILE: "/admin/profile/getCompanyProfile",
//   COMPANY_PROFILE: "/admin/profile/updateCompanyProfile",
//   ADMIN_PROFILE: "/admin/profile/updateAdminProfile",
//   DASHBOARD: "/admin/dashboard/dashboardSummary",
//   NOTIFICATIONS: "/user/notification/getAll",
//   // Notifications
//   NOTIFICATION_READ_ALL: "/user/notification/readAll",
//   NOTIFICATION_MARK_AS_READ: (id) => `/user/notification/markAsRead/${id}`,
//   // Backward-compatible aliases (avoid breaking older callers)
//   MARKALLASREAD: "/user/notification/readAll",
//   MYSUBSCRIPTION: "/admin/subscription/mysubscription",
//   GENERATE_INVOICE_PDF: "/admin/subscription/invoice",
//   DOWNLOAD_INVOICE: "/admin/subscription/download",

//   EMPLOYEES: "/admin/employee/getAllEmployees",
//   CREATE_EMPLOYEE: "/admin/employee/createEmployee",
//   EMPLOYEE: (id) => `/admin/employee/getEmployeeById/${id}`,
//   EMPLOYEE_PROFILE: (id) => `/admin/employee/getProfile/${id}`,
//   UPDATE_EMPLOYEE: (id) => `/admin/employee/updateEmployee/${id}`,
//   DELETE_EMPLOYEE: (id) => `/admin/employee/deleteEmployee/${id}`,

//   APPRAISALS: "/admin/appraisal/getAll",
//   CREATE_APPRAISAL: "/admin/appraisal/createAppraisal",
//   APPRAISAL: (id) => `/admin/appraisal/getAppraisalById/${id}`,
//   UPDATE_APPRAISAL: (id) => `/admin/appraisal/updateAppraisal/${id}`,
//   DELETE_APPRAISAL: (id) => `/admin/appraisal/deleteAppraisal/${id}`,

//   DEPARTMENTS: "/admin/department/getDepartment",
//   CREATE_DEPARTMENT: "/admin/department/createDepartment",
//   DEPARTMENT: (id) => `/admin/department/getDepartmentById/${id}`,
//   UPDATE_DEPARTMENT: (id) => `/admin/department/updateDepartment/${id}`,
//   DELETE_DEPARTMENT: (id) => `/admin/department/deleteDepartment/${id}`,

//   DESIGNATIONS: "/admin/designation/getAllDesignations",
//   CREATE_DESIGNATION: "/admin/designation/createDesignation",
//   DESIGNATION_BY_DEPARTMENT: (id) =>
//     `/admin/designation/getDesignationsByDepartment?departmentId=${id}`,
//   DESIGNATION: (id) => `/admin/designation/getDesignationById/${id}`,
//   UPDATE_DESIGNATION: (id) => `/admin/designation/updateDesignation/${id}`,
//   DELETE_DESIGNATION: (id) => `/admin/designation/deleteDesignation/${id}`,

//   ATTENDANCE: "/admin/attendance/allattendance",
//   MARK_ATTENDANCE: "/admin/attendance/markattendance",
//   ATTENDANCE_MONTHLY: "/admin/attendance/getMonthlyAttendance",

//   LEAVETYPES: "/admin/leave/getAllLeave",
//   CREATE_LEAVETYPE: "/admin/leave/createLeave",
//   GET_LEAVETYPE: (id) => `/admin/leave/leaveTypeById/${id}`,
//   UPDATE_LEAVETYPE: (id) => `/admin/leave/updateLeaveType/${id}`,
//   DELETE_LEAVETYPE: (id) => `/admin/leave/deleteLeave?leaveTypeId=${id}`,

//   APPLIEDLEAVE: "/admin/leave/appliedLeave",
//   ASSIGNLEAVE: "/admin/leave/assignLeave",
//   ASSIGNEDLEAVE: (id) => `/admin/leave/getAllAssignedLeaves?departmentId=${id}`,
//   GET_ASSIGNEDLEAVE_BY_ID: (userId, leaveId, year) => `/admin/leave/getAssignedLeaveById/${userId}/${leaveId}/${year}`,
//   UPDATE_ASSIGNEDLEAVE_BY_ID: (userId, leaveId, year) => `/admin/leave/updateAssignedLeave/${userId}/${leaveId}/${year}`,
//   EMPLOYEE_BY_DEPARTMENT: "/admin/leave/getEmployeeByDepartment",

//   REIMBURSEMENT: '/admin/reimbursement/getReimbursementsForAdmin',
//   VIEW_REIMBURSEMENT: (id) => `/admin/reimbursement/viewReimbursementBill/${id}`,
//   UPDATE_REIMBURSEMENT: (id) => `/admin/reimbursement/approveReimbursement/${id}`,
//   ADD_REIMBURSEMENT: `/admin/reimbursement/create`,
//   REIMBURSEMENT_BY_ID: (id) => `/admin/reimbursement/getReimbursementById/${id}`,
//   UPDATE_REIMBURSEMENT_DATA: (id) => `/admin/reimbursement/updateReimbursement/${id}`,

//   ALLPAYROLLS: "/admin/payroll/getall",
//   GENERATE_PAYROLL: "/admin/payroll/generatePaySlip",
//   PAYSLIP_BY_ID: (id) => `/admin/payroll/viewPayslip/${id}`,
//   PAYSLIP_DOWNLOAD: (id) => `/admin/payroll/downloadPayslip/${id}`,
//   UPDATE_PAYSLIP: (id) => `/admin/payroll/updatePayslip/${id}`,
//   DELETE_PAYSLIP: (id) => `/admin/payroll/deletePayslip/${id}`,

//   ALLJOBS: "/admin/recruitment/getAllJobOpenings",
//   CREATE_JOB: "/admin/recruitment/createJobOpening",
//   JOB_BY_ID: (id) => `/admin/recruitment/getJobOpeningById/${id}`,
//   UPDATE_JOB: (id) => `/admin/recruitment/updateJobOpening/${id}`,
//   DELETE_JOB: (id) => `/admin/recruitment/deleteJobOpening/${id}`,

//   ANNOUNCEMENTS: "/admin/announcement/getAllAnnouncements",
//   CREATE_ANNOUNCEMENT: "/admin/announcement/createAnnouncement",
//   ANNOUNCEMENT: (id) => `/admin/announcement/getAnnouncementById/${id}`,
//   UPDATE_ANNOUNCEMENT: (id) => `/admin/announcement/updateAnnouncement/${id}`,
//   DELETE_ANNOUNCEMENT: (id) => `/admin/announcement/deleteAnnouncement/${id}`,

//   DOCUMENTS: "/admin/document/getAllDocuments",
//   DOCUMENT_GET_EMPLOYEES: "/admin/document/getEmployee",
//   DOCUMENT_GET_EMPLOYEES_BY_DEPARTMENT: "/admin/document/getEmployeesByDepartment",
//   DOCUMENT_GET_DEPARTMENTS: "/admin/document/getDepartments",
//   DOCUMENT_UPLOAD: "/admin/document/upload",
//   DOCUMENT_VIEW: (id) => `/admin/document/view/${id}`,
//   DOCUMENT_DELETE: (id) => `/admin/document/delete/${id}`,
//   DOCUMENT_UPDATE: (id) => `/admin/document/update/${id}`,
//   DOCUMENT_VIEW_EMPLOYEE_ALL: (userId) =>
//     `/admin/document/viewEmployeeAllDocuments/${userId}`,
//   DOCUMENT_APPROVE: (id) => `/admin/document/approve/${id}`,
//   DOCUMENT_REJECT: (id) => `/admin/document/reject/${id}`,


//   // Job Management (new module)
//   JOB_DASHBOARD: "/admin/job/dashboard",
//   JOB_CREATE: "/admin/job/createJob",
//   JOB_GET_ALL: "/admin/job/getJobs",
//   JOB_UPDATE: (id) => `/admin/job/${id}`,
//   JOB_DELETE: (id) => `/admin/job/${id}`,

//   // Applications
//   APP_GET_ALL: "/admin/application/getAll",
//   APP_UPDATE_STATUS: (id) => `/admin/application/status/${id}`,
//   APP_SEND_OFFER: (id) => `/admin/application/offer/${id}`,

//   // Health Monitor
//   HEALTH_CHECK: "healthCheck/health-check",

//   HOLIDAYS: "/admin/holiday/getholiday",
//   CREATE_HOLIDAY: "/admin/holiday/createholiday",
//   HOLIDAYS_BY_YEAR: "/admin/holiday/year",
//   IMPORT_HOLIDAYS_BY_ID: "/admin/holiday/importHolidaysById",
//   HOLIDAY: (id) => `/admin/holiday/getHolidayById/${id}`,
//   UPDATE_HOLIDAY: (id) => `/admin/holiday/updateholiday/${id}`,
//   DELETE_HOLIDAY: (id) => `/admin/holiday/delete/${id}`,
// };

// export const PAYMENT = {
//   SELECT_PLAN: "/payment/select-plan",
//   VERIFY_PAYMENT: "/payment/verify-payment",
// };


// export const USER = {
//   DASHBOARD: "/user/dashboard/dashboard",
//   BIRTHDAYS: "/user/birthday/getbirthdays",
//   PERSONAL_DETAILS: "/user/personaldetail/getPersonalDetails",
//   UPDATE_PERSONAL_DETAILS: "/user/personaldetail/updateDetails",

//   USER_ATTENDANCE: "/user/attendance/userattendance",
//   USER_CHECK_IN: "/user/attendance/checkIn",
//   USER_CHECK_OUT: "/user/attendance/checkOut",
//   VIEWATTENDANCE: (date) => `/user/attendance/popUp?date=${date}`,

//   PAYSLIP_BY_ID: (id) => `/user/payroll/viewPayslip/${id}`,
//   LEAVE_REQUEST: "/user/Leave/getleaverequest",
//   LEAVE_BALANCE: "user/Leave/leavebalance",
//   APPLY_LEAVE: "user/Leave/leavebalance",
//   ALLUSERPAYROLLS: "/user/payroll/getPaySlip",
//   HOLIDAYS: "/user/holiday/getholiday",
//   ANNOUNCEMENT: "/user/announcement/getAllAnnouncements",
//   DOCUMENTS: "/user/document/allDocuments",
//   ADD_DOCUMENT: "/user/document/createDocument",
//   DOCUMENT_VIEW: (id) => `/user/document/${id}`,
//   DOCUMENT_UPDATE: (id) => `/user/document/${id}`,
//   DOCUMENT_DELETE: (id) => `/user/document/delete/${id}`,


//   REIMBURSEMENT: '/user/reimbursement/getmyreimbursements',
//   ADD_REIMBURSEMENT: `/user/reimbursement/create`,
//   REIMBURSEMENT_BY_ID: (id) => `/user/reimbursement/getReimbursementById/${id}`,
//   UPDATE_REIMBURSEMENT: (id) => `/user/reimbursement/updateReimbursement/${id}`,

// }




// export const API_BASE_URL = 'http://192.168.22.205:4005/api';
// export const API_BASE_URL = "https://test.hrvico.com/back/api";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// export const API_BASE_URL = "https://app.hrvico.com/back/api";
// export const API_BASE_URL = "http://localhost:4005/api";

// export const API_BASE_URL = '/api';

export const AUTH = {
  LOGIN: "/logInGateway/Userlogin",
  SEND_LOGIN_OTP: "/admin/auth/sendLoginOtp",
  VERIFY_LOGIN_OTP: "/admin/auth/verifyLoginOtp",
  LOGOUT: "/superadmin/auth/logout",
  PROFILE: "/superadmin/auth/profile",
  FORGET_PASSWORD: "/admin/auth/forgotPassword",
  VERIFY_OTP: "/admin/auth/verifyOtp",
  SET_NEW_PASS: "/admin/auth/resetPassword",
};

// Rest same...
export const SUPER_ADMIN = {
  PROFILE: "/profile/getProfile",
  SUPERADMIN_PROFILE: "/superadmin/update/update-super-admin",
  DASHBOARD: "/superadmin/dashboard/getDashboard",
  COMPANIES: "/superadmin/companies/getAllCompanies",
  EXPORT_PDF: (fromDate, endDate) => `/superadmin/pdf/generatePdf?fromDate=${fromDate}&toDate=${endDate}`,
  GENERATE_INVOICE_PDF: "/superadmin/pdf/generateInvoicePdf",
  CREATE_COMPANY: "/superadmin/companies/createCompany",
  ALLCOUNTRY: "/superadmin/companies/country",
  CURRENCY: (country) => `/superadmin/companies/country/currency/${country}`,
  COMPANY: (id) => `/superadmin/companies/getCompanyById/${id}`,
  UPDATECOMPANYPLAN: (id) => `/superadmin/companies/changePlan/${id}`,
  UPDATECOMPANY: (id) => `/superadmin/companies/updateCompany/${id}`,
  DELETE_COMPANY: (id) => `/superadmin/companies/deleteCompany/${id}`,

  ADMINS: "/superadmin/admin/getAllAdmin",
  ADMINSBYID: (id) => `/superadmin/admin/getAdminById/${id}`,
  CREATE_ADMIN: "/superadmin/admin/createAdmin",
  UPDATE_ADMIN: (id) => `/superadmin/admin/editAdmin/${id}`,
  DELETE_ADMIN: (id) => `/superadmin/admin/deleteAdmin/${id}`,
  INVOICES: "/superadmin/invoices/getAllInvoices",
  ADDINVOICES: "/admin/subscription/generate-invoice",


  PLANS: "/superadmin/subscriptionPlan/getAllPlans",
  CREATE_PLAN: "/superadmin/subscriptionPlan/createPlan",
  GETPlAN: (id) => `/superadmin/subscriptionPlan/getPlanById/${id}`,
  UPDATEPlAN: (id) => `/superadmin/subscriptionPlan/updatePlan/${id}`,
  DELETEPlAN: (id) => `/superadmin/subscriptionPlan/deletePlan/${id}`,

  BLOGS: "/superadmin/blog",
  CREATE_BLOG: "/superadmin/blog/blog",
  BLOG_BY_ID: (id) => `/superadmin/blog/id/${id}`,
  BLOG_BY_SLUG: (slug) => `/superadmin/blog/${slug}`,
  UPDATE_BLOG: (id) => `/superadmin/blog/id/${id}`,
  DELETE_BLOG: (id) => `/superadmin/blog/id/${id}`,
  BLOG_CATEGORIES: "/superadmin/blogCategory/blog-categories",
  BLOG_CATEGORY_BY_ID: (id) => `/superadmin/blogCategory/blog-categories/${id}`,

  PROMOTIONS: "/superadmin/promotion/getAll",
  CREATE_PROMOTION: "/superadmin/promotion/create",
  PROMOTION_BY_SLUG: (slug) => `/superadmin/promotion/slug/${slug}`,
  UPDATE_PROMOTION: (id) => `/superadmin/promotion/update/${id}`,
  DELETE_PROMOTION: (id) => `/superadmin/promotion/delete/${id}`,

  INBOUND_REQUESTS: "/demo/get-demo-request",


};

export const ADMIN = {
  PROFILE: "/admin/profile/getCompanyProfile",
  COMPANY_PROFILE: "/admin/profile/updateCompanyProfile",
  ADMIN_PROFILE: "/admin/profile/updateAdminProfile",
  DASHBOARD: "/admin/dashboard/dashboardSummary",
  NOTIFICATIONS: "/user/notification/getAll",
  // Notifications
  NOTIFICATION_READ_ALL: "/user/notification/readAll",
  NOTIFICATION_MARK_AS_READ: (id) => `/user/notification/markAsRead/${id}`,
  // Backward-compatible aliases (avoid breaking older callers)
  MARKALLASREAD: "/user/notification/readAll",
  MYSUBSCRIPTION: "/admin/subscription/mysubscription",
  GENERATE_INVOICE_PDF: "/admin/subscription/invoice",
  DOWNLOAD_INVOICE: "/admin/subscription/download",

  EMPLOYEES: "/admin/employee/getAllEmployees",
  CREATE_EMPLOYEE: "/admin/employee/createEmployee",
  EMPLOYEE: (id) => `/admin/employee/getEmployeeById/${id}`,
  EMPLOYEE_PROFILE: (id) => `/admin/employee/getProfile/${id}`,
  UPDATE_EMPLOYEE: (id) => `/admin/employee/updateEmployee/${id}`,
  DELETE_EMPLOYEE: (id) => `/admin/employee/deleteEmployee/${id}`,

  APPRAISALS: "/admin/appraisal/getAll",
  CREATE_APPRAISAL: "/admin/appraisal/createAppraisal",
  APPRAISAL: (id) => `/admin/appraisal/getAppraisalById/${id}`,
  UPDATE_APPRAISAL: (id) => `/admin/appraisal/updateAppraisal/${id}`,
  DELETE_APPRAISAL: (id) => `/admin/appraisal/deleteAppraisal/${id}`,

  DEPARTMENTS: "/admin/department/getDepartment",
  CREATE_DEPARTMENT: "/admin/department/createDepartment",
  DEPARTMENT: (id) => `/admin/department/getDepartmentById/${id}`,
  UPDATE_DEPARTMENT: (id) => `/admin/department/updateDepartment/${id}`,
  DELETE_DEPARTMENT: (id) => `/admin/department/deleteDepartment/${id}`,

  DESIGNATIONS: "/admin/designation/getAllDesignations",
  CREATE_DESIGNATION: "/admin/designation/createDesignation",
  DESIGNATION_BY_DEPARTMENT: (id) =>
    `/admin/designation/getDesignationsByDepartment?departmentId=${id}`,
  DESIGNATION: (id) => `/admin/designation/getDesignationById/${id}`,
  UPDATE_DESIGNATION: (id) => `/admin/designation/updateDesignation/${id}`,
  DELETE_DESIGNATION: (id) => `/admin/designation/deleteDesignation/${id}`,

  ATTENDANCE: "/admin/attendance/allattendance",
  MARK_ATTENDANCE: "/admin/attendance/markattendance",
  ATTENDANCE_MONTHLY: "/admin/attendance/getMonthlyAttendance",

  LEAVETYPES: "/admin/leave/getAllLeave",
  CREATE_LEAVETYPE: "/admin/leave/createLeave",
  GET_LEAVETYPE: (id) => `/admin/leave/leaveTypeById/${id}`,
  UPDATE_LEAVETYPE: (id) => `/admin/leave/updateLeaveType/${id}`,
  DELETE_LEAVETYPE: (id) => `/admin/leave/deleteLeave?leaveTypeId=${id}`,

  APPLIEDLEAVE: "/admin/leave/appliedLeave",
  ASSIGNLEAVE: "/admin/leave/assignLeave",
  ASSIGNEDLEAVE: (id) => `/admin/leave/getAllAssignedLeaves?departmentId=${id}`,
  GET_ASSIGNEDLEAVE_BY_ID: (userId, leaveId, year) => `/admin/leave/getAssignedLeaveById/${userId}/${leaveId}/${year}`,
  UPDATE_ASSIGNEDLEAVE_BY_ID: (userId, leaveId, year) => `/admin/leave/updateAssignedLeave/${userId}/${leaveId}/${year}`,
  EMPLOYEE_BY_DEPARTMENT: "/admin/leave/getEmployeeByDepartment",

  REIMBURSEMENT: '/admin/reimbursement/getReimbursementsForAdmin',
  VIEW_REIMBURSEMENT: (id) => `/admin/reimbursement/viewReimbursementBill/${id}`,
  UPDATE_REIMBURSEMENT: (id) => `/admin/reimbursement/approveReimbursement/${id}`,
  ADD_REIMBURSEMENT: `/admin/reimbursement/create`,
  REIMBURSEMENT_BY_ID: (id) => `/admin/reimbursement/getReimbursementById/${id}`,
  UPDATE_REIMBURSEMENT_DATA: (id) => `/admin/reimbursement/updateReimbursement/${id}`,

  ALLPAYROLLS: "/admin/payroll/getall",
  GENERATE_PAYROLL: "/admin/payroll/generatePaySlip",
  PAYSLIP_BY_ID: (id) => `/admin/payroll/viewPayslip/${id}`,
  PAYSLIP_DOWNLOAD: (id) => `/admin/payroll/downloadPayslip/${id}`,
  UPDATE_PAYSLIP: (id) => `/admin/payroll/updatePayslip/${id}`,
  DELETE_PAYSLIP: (id) => `/admin/payroll/deletePayslip/${id}`,

  ALLJOBS: "/admin/recruitment/getAllJobOpenings",
  CREATE_JOB: "/admin/recruitment/createJobOpening",
  JOB_BY_ID: (id) => `/admin/recruitment/getJobOpeningById/${id}`,
  UPDATE_JOB: (id) => `/admin/recruitment/updateJobOpening/${id}`,
  DELETE_JOB: (id) => `/admin/recruitment/deleteJobOpening/${id}`,

  ANNOUNCEMENTS: "/admin/announcement/getAllAnnouncements",
  CREATE_ANNOUNCEMENT: "/admin/announcement/createAnnouncement",
  ANNOUNCEMENT: (id) => `/admin/announcement/getAnnouncementById/${id}`,
  UPDATE_ANNOUNCEMENT: (id) => `/admin/announcement/updateAnnouncement/${id}`,
  DELETE_ANNOUNCEMENT: (id) => `/admin/announcement/deleteAnnouncement/${id}`,

  DOCUMENTS: "/admin/document/getAllDocuments",
  DOCUMENT_GET_EMPLOYEES: "/admin/document/getEmployee",
  DOCUMENT_GET_EMPLOYEES_BY_DEPARTMENT: "/admin/document/getEmployeesByDepartment",
  DOCUMENT_GET_DEPARTMENTS: "/admin/document/getDepartments",
  DOCUMENT_UPLOAD: "/admin/document/upload",
  DOCUMENT_VIEW: (id) => `/admin/document/view/${id}`,
  DOCUMENT_DELETE: (id) => `/admin/document/delete/${id}`,
  DOCUMENT_UPDATE: (id) => `/admin/document/update/${id}`,
  DOCUMENT_VIEW_EMPLOYEE_ALL: (userId) =>
    `/admin/document/viewEmployeeAllDocuments/${userId}`,
  DOCUMENT_APPROVE: (id) => `/admin/document/approve/${id}`,
  DOCUMENT_REJECT: (id) => `/admin/document/reject/${id}`,


  // Job Management (new module)
  JOB_DASHBOARD: "/admin/job/dashboard",
  JOB_CREATE: "/admin/job/createJob",
  JOB_GET_ALL: "/admin/job/getJobs",
  JOB_UPDATE: (id) => `/admin/job/${id}`,
  JOB_DELETE: (id) => `/admin/job/${id}`,

  // Applications
  APP_GET_ALL: "/admin/application/getAll",
  APP_UPDATE_STATUS: (id) => `/admin/application/status/${id}`,
  APP_SEND_OFFER: (id) => `/admin/application/offer/${id}`,

  // Health Monitor
  HEALTH_CHECK: "healthCheck/health-check",

  HOLIDAYS: "/admin/holiday/getholiday",
  CREATE_HOLIDAY: "/admin/holiday/createholiday",
  HOLIDAYS_BY_YEAR: "/admin/holiday/year",
  IMPORT_HOLIDAYS_BY_ID: "/admin/holiday/importHolidaysById",
  HOLIDAY: (id) => `/admin/holiday/getHolidayById/${id}`,
  UPDATE_HOLIDAY: (id) => `/admin/holiday/updateholiday/${id}`,
  DELETE_HOLIDAY: (id) => `/admin/holiday/delete/${id}`,
};

export const PAYMENT = {
  SELECT_PLAN: "/payment/select-plan",
  VERIFY_PAYMENT: "/payment/verify-payment",
};


export const USER = {
  DASHBOARD: "/user/dashboard/dashboard",
  BIRTHDAYS: "/user/birthday/getbirthdays",
  PERSONAL_DETAILS: "/user/personaldetail/getPersonalDetails",
  UPDATE_PERSONAL_DETAILS: "/user/personaldetail/updateDetails",

  USER_ATTENDANCE: "/user/attendance/userattendance",
  USER_CHECK_IN: "/user/attendance/checkIn",
  USER_CHECK_OUT: "/user/attendance/checkOut",
  VIEWATTENDANCE: (date) => `/user/attendance/popUp?date=${date}`,

  PAYSLIP_BY_ID: (id) => `/user/payroll/viewPayslip/${id}`,
  LEAVE_REQUEST: "/user/Leave/getleaverequest",
  LEAVE_BALANCE: "user/Leave/leavebalance",
  APPLY_LEAVE: "user/Leave/leavebalance",
  ALLUSERPAYROLLS: "/user/payroll/getPaySlip",
  HOLIDAYS: "/user/holiday/getholiday",
  ANNOUNCEMENT: "/user/announcement/getAllAnnouncements",
  DOCUMENTS: "/user/document/allDocuments",
  ADD_DOCUMENT: "/user/document/createDocument",
  DOCUMENT_VIEW: (id) => `/user/document/${id}`,
  DOCUMENT_UPDATE: (id) => `/user/document/${id}`,
  DOCUMENT_DELETE: (id) => `/user/document/delete/${id}`,


  REIMBURSEMENT: '/user/reimbursement/getmyreimbursements',
  ADD_REIMBURSEMENT: `/user/reimbursement/create`,
  REIMBURSEMENT_BY_ID: (id) => `/user/reimbursement/getReimbursementById/${id}`,
  UPDATE_REIMBURSEMENT: (id) => `/user/reimbursement/updateReimbursement/${id}`,

}




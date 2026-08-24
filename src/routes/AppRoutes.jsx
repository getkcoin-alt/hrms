

// import {
//   Routes,
//   Route,
//   useLocation,
//   useNavigate,
//   Navigate,
// } from "react-router-dom";
// import Dashboard from "../pages/superadmin/Dashboard";
// import AdminDashboard from "../pages/admin/Dashboard";
// import CompaniesPage from "../pages/superadmin/Companies";
// import ContactRequests from "../pages/superadmin/ContactRequests";
// import Invoices from "../pages/superadmin/Invoices";
// import SubscriptionPlans from "../pages/superadmin/SubscriptionPlans";
// import AddCompany from "../pages/superadmin/AddCompany";
// import Admin from "../pages/superadmin/Admin";
// import LanguageSettings from "../pages/superadmin/LanguageSettings";
// import GeneralSettings from "../pages/superadmin/GeneralSettings";
// import PaymentSettings from "../pages/superadmin/PaymentSettings";
// import EmployeesPage from "../pages/admin/Employee";
// import EmployeeAttendanceDetails from "../pages/admin/EmployeeAttendanceDetails";
// import ViewEmployeeAttendance from "../pages/admin/ViewEmployeeAttendance";
// import AddEmployeePage from "../pages/admin/AddEmployee";
// import ManagersPage from "../pages/admin/Managers";
// import OrgChartPage from "../pages/admin/Orgchart";
// import PayrollManagementPage from "../pages/admin/PayrollManagement";
// import MyDocumentPage from "../pages/admin/MyDocument";
// import EmailTemplatesPage from "../pages/superadmin/EmailTemplate";
// import GoogleCaptchaSettings from "../pages/superadmin/GoogleCaptchaSettings";
// import UserDashboard from "../pages/user/Dashboard";
// import PersonalDetails from "../pages/user/PersonalDetails";
// import LeaveManagement from "../pages/user/LeaveManagement";
// import TeamLeaves from "../pages/user/TeamLeaves";
// import MyTeam from "../pages/user/MyTeam";
// import PayrollManagement from "../pages/user/PayrollManagement";
// import UserDocumentPage from "../pages/user/MyDocument";
// import AttendancePage from "../pages/user/Attendance";
// import Holiday from "../pages/user/Holiday";
// import Announcement from "../pages/user/Announcement";
// import Notification from "../pages/user/Notification";
// import AdminReimbursement from "../pages/admin/Reimbursement";
// import Reimbursement from "../pages/user/Reimbursement";
// import AddReimbursement from "../pages/user/AddReimbursement";
// import AddReimbursementAdmin from "../pages/admin/AddReimbursement";

// import LeaveTypePage from "../pages/admin/LeaveType";
// import NotificationAdmin from "../pages/admin/Notification";
// import AnnouncementAdmin from "../pages/admin/Announcement";
// import AddAnnouncement from "../pages/admin/AddAnnouncement";
// import AddDocument from "../pages/admin/AddDocument";
// import AddUserDocument from "../pages/user/AddDocument";
// import AssignLeave from "../pages/admin/AssignLeave";
// import LeaveApplication from "../pages/admin/LeaveApplication";
// import JobOpeningPage from "../pages/admin/JobOpening";
// import AddNewJob from "../pages/admin/AddNewJob";
// import JobApplication from "../pages/admin/JobApplication";
// import JobDashboard from "../pages/admin/JobDashboard";
// import CreateNewJob from "../pages/admin/CreateNewJob";
// import ManageJobs from "../pages/admin/ManageJobs";
// import ApplicationDetails from "../pages/admin/ApplicationDetails";
// import ViewApplication from "../pages/admin/ViewApplication";
// import ViewJobDetails from "../pages/admin/ViewJobDetails";
// import HealthMonitor from "../pages/admin/HealthMonitor";
// import EmployeeJobOpenings from "../pages/user/JobOpenings";
// import EmployeeViewJob from "../pages/user/ViewJob";
// import AddAppraisals from "../pages/admin/AddAppraisals";
// import AppraisalPage from "../pages/admin/Appraisals";
// import PayslipPage from "../pages/admin/Payslip";
// import GeneratePayslipPage from "../pages/admin/GeneratePayslip";
// import HolidayPage from "../pages/admin/Holiday";
// import { useContext, useEffect, useMemo } from "react";
// import { AuthContext } from "../context/AuthContext.types";
// import Department from "../pages/admin/Department";
// import Designation from "../pages/admin/Designation";
// import { toast } from "react-toastify";
// import MySubscription from "../pages/admin/MySubscrition";
// import Profile from "../pages/admin/Profile";
// import SuperAdminProfile from "../pages/superadmin/Profile";
// import DeductionsPage from "../pages/admin/Deductions";
// import AllowancesPage from "../pages/admin/Allowances";
// import AddContract from "../pages/admin/AddContract";
// import Departments from "../pages/user/Department";
// import InboundRequests from "../pages/superadmin/InboundRequest";
// import Subscription from "../pages/admin/Subscription";
// import SubscriptionCheckout from "../pages/admin/SubscriptionCheckout";
// import BlogCMS from "../pages/superadmin/BlogCMS";
// import AddBlog from "../pages/superadmin/AddBlog";
// import ContentManagement from "../pages/superadmin/ContentManagement";
// // import ChatPage from "../pages/chat/Chat";
// // import NewChatPage from "../pages/chat/NewChat";

// export default function AppRoutes() {
//   const { role } = useContext(AuthContext);
//   const location = useLocation();
//   const navigate = useNavigate();

//   const allowedPathsByRole = useMemo(
//     () => ({
//       super_admin: [
//         "/dashboard",
//         "/companies",
//         "/companies/add",
//         "/contact-requests",
//         "/subscription-plans",
//         "/invoices",
//         "/admin",
//         "/settings/profile",
//         "/settings/general-settings",
//         "/settings/email-templates",
//         "/settings/payment-settings",
//         "/settings/language-settings",
//         "/settings/google-captcha",
//         "/inbound",
//         "/blog-cms",
//         "/blog-cms/add",
//         "/super-admin/content-management",
//       ],
//       admin: [
//         "/dashboard",
//         "/employees",
//         "/employees/add",
//         "/employees/managers",
//         "/employees/org-chart",
//         "/employees/addContract",
//         "/departments",
//         "/designation",
//         "/attendances/mark",
//         "/attendances/view",
//         "/leave-management/leave-type",
//         "/leave-management/assign-leave",
//         "/leave-management/leave-application",
//         "/recruitment/job-opening",
//         "/recruitment/job-opening/addNewJob",
//         "/recruitment/job-applications",
//         "/job-management/dashboard",
//         "/job-management/create-job",
//         "/job-management/manage-jobs",
//         "/job-management/application-details",
//         "/health-monitor",
//         "/appraisals",
//         "/appraisals/add",
//         "/payroll-management/payroll",
//         "/payroll-management/payroll/payslip",
//         "/payroll-management/payroll/generate-payslip",
//         "/payroll-management/allowance",
//         "/payroll-management/deduction",
//         "/documents",
//         "/documents/add",
//         "/document/update",
//         "/reimbursement",
//         "/announcement",
//         "/announcement/add",
//         "/holiday",
//         "/notification",
//         "/mySubscription",
//         "/profile",
//         "/subscription",
//         "/subscription/checkout"
//       ],
//       employee: [
//         "/dashboard",
//         "/personalDetails",
//         "/departments",
//         "/attendance",
//         "/leave-management",
//         "/payroll-management",
//         "/documents",
//         "/documents/add",
//         "/document/update",
//         "/reimbursement",
//         "/reimbursement/add",
//         "/reimbursement/update/:id",
//         "/holiday",
//         "/announcement",
//         "/notification",
//         "/team-leaves",
//         "/my-team",
//         "/job-openings",
//       ],
//     }),
//     [],
//   );

//   useEffect(() => {
//     if (!role) return;

//     const currentPath = location.pathname;

//     const isAllowed =
//       currentPath === "/dashboard" ||
//       allowedPathsByRole[role]?.some(
//         (allowed) =>
//           currentPath === allowed || currentPath.startsWith(allowed + "/"),
//       );

//     if (!isAllowed) {
//       toast.error("आपके पास इस पेज को एक्सेस करने की अनुमति नहीं है", {
//         position: "top-right",
//         autoClose: 4000,
//       });

//       navigate("/dashboard", { replace: true });
//     }
//   }, [location.pathname, role, navigate, allowedPathsByRole]);

//   return (
//     <Routes>
//       <Route
//         path="/dashboard"
//         element={
//           role === "super_admin" ? (
//             <Dashboard />
//           ) : role === "admin" ? (
//             <AdminDashboard />
//           ) : (
//             <UserDashboard />
//           )
//         }
//       />

//       {role === "super_admin" && (
//         <>
//           <Route path="/companies" element={<CompaniesPage />} />
//           <Route path="/companies/add" element={<AddCompany />} />
//           <Route path="/contact-requests" element={<ContactRequests />} />
//           <Route path="/subscription-plans" element={<SubscriptionPlans />} />
//           <Route path="/invoices" element={<Invoices />} />
//           <Route path="/admin" element={<Admin />} />
//           <Route path="/inbound" element={<InboundRequests />} />
//           <Route
//             path="/settings/general-settings"
//             element={<GeneralSettings />}
//           />
//           <Route
//             path="/settings/email-templates"
//             element={<EmailTemplatesPage />}
//           />
//           <Route
//             path="/settings/language-settings"
//             element={<LanguageSettings />}
//           />
//           <Route
//             path="/settings/payment-settings"
//             element={<PaymentSettings />}
//           />
//           <Route
//             path="/settings/google-captcha"
//             element={<GoogleCaptchaSettings />}
//           />
//           <Route path="/settings/profile" element={<SuperAdminProfile />} />
//           <Route path="/blog-cms" element={<BlogCMS />} />
//           <Route path="/blog-cms/add" element={<AddBlog />} />
//           <Route
//             path="/super-admin/content-management"
//             element={<ContentManagement />}
//           />

//         </>
//       )}

//       {role === "admin" && (
//         <>
//           <Route path="/employees" element={<EmployeesPage />} />
//           <Route path="/employees/add" element={<AddEmployeePage />} />
//           <Route path="/employees/addContract" element={<AddContract />} />
//           <Route path="/employees/update/:id" element={<AddEmployeePage />} />
//           <Route path="/employees/managers" element={<ManagersPage />} />
//           <Route path="/employees/org-chart" element={<OrgChartPage />} />
//           <Route path="/departments" element={<Department />} />
//           <Route path="/designation" element={<Designation />} />
//           <Route
//             path="/attendances/mark"
//             element={<EmployeeAttendanceDetails />}
//           />
//           <Route
//             path="/attendances/view"
//             element={<ViewEmployeeAttendance />}
//           />
//           <Route
//             path="/leave-management/leave-type"
//             element={<LeaveTypePage />}
//           />
//           <Route
//             path="/leave-management/assign-leave"
//             element={<AssignLeave />}
//           />
//           <Route
//             path="/leave-management/leave-application"
//             element={<LeaveApplication />}
//           />
//           <Route path="/recruitment/job-opening" element={<JobOpeningPage />} />
//           <Route
//             path="/recruitment/job-opening/addNewJob"
//             element={<AddNewJob />}
//           />
//           <Route
//             path="/recruitment/job-opening/edit/:id"
//             element={<AddNewJob />}
//           />
//           <Route
//             path="/recruitment/job-applications"
//             element={<JobApplication />}
//           />
//           {/* Job Management */}
//           <Route path="/job-management/dashboard" element={<JobDashboard />} />
//           <Route path="/job-management/create-job" element={<CreateNewJob />} />
//           <Route path="/job-management/manage-jobs" element={<ManageJobs />} />
//           <Route path="/job-management/manage-jobs/view/:id" element={<ViewJobDetails />} />
//           <Route path="/job-management/manage-jobs/edit/:id" element={<CreateNewJob />} />
//           <Route path="/job-management/application-details" element={<ApplicationDetails />} />
//           <Route path="/job-management/application-details/view/:id" element={<ViewApplication />} />
//           {/* Health Monitor */}
//           <Route path="/health-monitor" element={<HealthMonitor />} />
//           <Route path="/appraisals" element={<AppraisalPage />} />
//           <Route path="/appraisals/add" element={<AddAppraisals />} />
//           <Route path="/appraisals/update/:id" element={<AddAppraisals />} />
//           <Route
//             path="/payroll-management/payroll"
//             element={<PayrollManagementPage />}
//           />
//           <Route path="/payroll-management/allowance" element={<AllowancesPage />} />
//           <Route path="/payroll-management/deduction" element={<DeductionsPage />} />
//           <Route path="/payroll-management/payroll/payslip/:id" element={<PayslipPage />} />
//           <Route
//             path="/payroll-management/payroll/generate-payslip"
//             element={<GeneratePayslipPage />}
//           />
//           <Route
//             path="/payroll-management/update-payslip/:id"
//             element={<GeneratePayslipPage />}
//           />
//           <Route path="/documents" element={<MyDocumentPage />} />
//           <Route path="/documents/add" element={<AddDocument />} />
//           <Route path="/document/update/:id" element={<AddDocument />} />
//           <Route path="/reimbursement" element={<AdminReimbursement />} />
//           <Route path="/reimbursement/add" element={<AddReimbursementAdmin />} />
//           <Route path="/reimbursement/update/:id" element={<AddReimbursementAdmin />} />
//           <Route path="/announcement" element={<AnnouncementAdmin />} />
//           <Route path="/announcement/add" element={<AddAnnouncement />} />
//           <Route
//             path="/announcement/update/:id"
//             element={<AddAnnouncement />}
//           />
//           <Route path="/holiday" element={<HolidayPage />} />
//           <Route path="/notification" element={<NotificationAdmin />} />
//           <Route path="/mySubscription" element={<MySubscription />} />
//           <Route path="/subscription" element={<Subscription />} />
//           <Route path="/subscription/checkout" element={<SubscriptionCheckout />} />
//           <Route path="/profile" element={<Profile />} />
//         </>
//       )}

//       {role === "employee" && (
//         <>
//           <Route path="/profile" element={<Profile />} />
//           <Route path="/personalDetails" element={<PersonalDetails />} />
//           <Route path="/departments" element={<Departments />} />
//           <Route path="/attendance" element={<AttendancePage />} />
//           <Route path="/leave-management" element={<LeaveManagement />} />
//           {/* <Route path="/recruitment" element={<Recruitment />} /> */}
//           <Route path="/payroll-management" element={<PayrollManagement />} />
//           <Route path="/documents" element={<UserDocumentPage />} />
//           <Route path="/documents/add" element={<AddUserDocument />} />
//           <Route path="/document/update/:id" element={<AddDocument />} />
//           <Route path="/reimbursement" element={<Reimbursement />} />
//           <Route path="/reimbursement/add" element={<AddReimbursement />} />
//           <Route path="/reimbursement/update/:id" element={<AddReimbursement />} />
//           <Route path="/job-openings" element={<EmployeeJobOpenings />} />
//           <Route path="/job-openings/view/:id" element={<EmployeeViewJob />} />
//           <Route path="/holiday" element={<Holiday />} />
//           <Route path="/announcement" element={<Announcement />} />
//           <Route path="/notification" element={<Notification />} />
//           <Route path="/team-leaves" element={<TeamLeaves />} />
//           <Route path="/my-team" element={<MyTeam />} />
//         </>
//       )}

//       <Route path="*" element={<Navigate to="/dashboard" replace />} />
//     </Routes>
//   );
// }
import {
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import Dashboard from "../pages/superadmin/Dashboard";
import AdminDashboard from "../pages/admin/Dashboard";
import CompaniesPage from "../pages/superadmin/Companies";
import ContactRequests from "../pages/superadmin/ContactRequests";
import Invoices from "../pages/superadmin/Invoices";
import SubscriptionPlans from "../pages/superadmin/SubscriptionPlans";
import AddCompany from "../pages/superadmin/AddCompany";
import Admin from "../pages/superadmin/Admin";
import LanguageSettings from "../pages/superadmin/LanguageSettings";
import GeneralSettings from "../pages/superadmin/GeneralSettings";
import PaymentSettings from "../pages/superadmin/PaymentSettings";
import EmployeesPage from "../pages/admin/Employee";
import EmployeeAttendanceDetails from "../pages/admin/EmployeeAttendanceDetails";
import ViewEmployeeAttendance from "../pages/admin/ViewEmployeeAttendance";
import AddEmployeePage from "../pages/admin/AddEmployee";
import ManagersPage from "../pages/admin/Managers";
import OrgChartPage from "../pages/admin/Orgchart";
import PayrollManagementPage from "../pages/admin/PayrollManagement";
import MyDocumentPage from "../pages/admin/MyDocument";
import EmailTemplatesPage from "../pages/superadmin/EmailTemplate";
import GoogleCaptchaSettings from "../pages/superadmin/GoogleCaptchaSettings";
import UserDashboard from "../pages/user/Dashboard";
import PersonalDetails from "../pages/user/PersonalDetails";
import LeaveManagement from "../pages/user/LeaveManagement";
import TeamLeaves from "../pages/user/TeamLeaves";
import MyTeam from "../pages/user/MyTeam";
import PayrollManagement from "../pages/user/PayrollManagement";
import UserDocumentPage from "../pages/user/MyDocument";
import AttendancePage from "../pages/user/Attendance";
import Holiday from "../pages/user/Holiday";
import Announcement from "../pages/user/Announcement";
import Notification from "../pages/user/Notification";
import AdminReimbursement from "../pages/admin/Reimbursement";
import Reimbursement from "../pages/user/Reimbursement";
import AddReimbursement from "../pages/user/AddReimbursement";
import AddReimbursementAdmin from "../pages/admin/AddReimbursement";

import LeaveTypePage from "../pages/admin/LeaveType";
import NotificationAdmin from "../pages/admin/Notification";
import AnnouncementAdmin from "../pages/admin/Announcement";
import AddAnnouncement from "../pages/admin/AddAnnouncement";
import AddDocument from "../pages/admin/AddDocument";
import AddUserDocument from "../pages/user/AddDocument";
import AssignLeave from "../pages/admin/AssignLeave";
import LeaveApplication from "../pages/admin/LeaveApplication";
import JobOpeningPage from "../pages/admin/JobOpening";
import AddNewJob from "../pages/admin/AddNewJob";
import JobApplication from "../pages/admin/JobApplication";
import JobDashboard from "../pages/admin/JobDashboard";
import CreateNewJob from "../pages/admin/CreateNewJob";
import ManageJobs from "../pages/admin/ManageJobs";
import ApplicationDetails from "../pages/admin/ApplicationDetails";
import ViewApplication from "../pages/admin/ViewApplication";
import ViewJobDetails from "../pages/admin/ViewJobDetails";
import HealthMonitor from "../pages/admin/HealthMonitor";
import EmployeeJobOpenings from "../pages/user/JobOpenings";
import EmployeeViewJob from "../pages/user/ViewJob";
import AddAppraisals from "../pages/admin/AddAppraisals";
import AppraisalPage from "../pages/admin/Appraisals";
import PayslipPage from "../pages/admin/Payslip";
import GeneratePayslipPage from "../pages/admin/GeneratePayslip";
import HolidayPage from "../pages/admin/Holiday";
import { useContext, useEffect, useMemo } from "react";
import { AuthContext } from "../context/AuthContext.types";
import Department from "../pages/admin/Department";
import Designation from "../pages/admin/Designation";
import { toast } from "react-toastify";
import MySubscription from "../pages/admin/MySubscrition";
import Profile from "../pages/admin/Profile";
import SuperAdminProfile from "../pages/superadmin/Profile";
import DeductionsPage from "../pages/admin/Deductions";
import AllowancesPage from "../pages/admin/Allowances";
import AddContract from "../pages/admin/AddContract";
import Departments from "../pages/user/Department";
import InboundRequests from "../pages/superadmin/InboundRequest";
import Subscription from "../pages/admin/Subscription";
import SubscriptionCheckout from "../pages/admin/SubscriptionCheckout";
import BlogCMS from "../pages/superadmin/BlogCMS";
import AddBlog from "../pages/superadmin/AddBlog";
import Categories from "../pages/superadmin/Categories";
import Promotions from "../pages/superadmin/Promotions";
import Today from "../features/peopleos/pages/Today";
import MyWork from "../features/peopleos/pages/MyWork";
import ScrizaAIWorkspace from "../features/peopleos/pages/ScrizaAIWorkspace";
import InsightsOverview from "../features/peopleos/pages/InsightsOverview";
import WorkflowsOverview from "../features/peopleos/pages/WorkflowsOverview";
import Employee360 from "../features/peopleos/pages/Employee360";
import AddEmployeeWizard from "../features/peopleos/pages/AddEmployeeWizard";
import AppDirectory from "../features/peopleos/pages/AppDirectory";
import CountryOS from "../features/peopleos/pages/CountryOS";
import CommunityHub from "../features/peopleos/pages/CommunityHub";
// import ChatPage from "../pages/chat/Chat";
// import NewChatPage from "../pages/chat/NewChat";

export default function AppRoutes() {
  const { role } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const allowedPathsByRole = useMemo(
    () => ({
      super_admin: [
        "/dashboard",
        "/overview",
        "/my-work",
        "/scriza-ai",
        "/apps",
        "/country-os",
        "/community",
        "/insights",
        "/workflows",
        "/people/employees",
        "/companies",
        "/companies/add",
        "/contact-requests",
        "/subscription-plans",
        "/invoices",
        "/admin",
        "/settings/profile",
        "/settings/general-settings",
        "/settings/email-templates",
        "/settings/payment-settings",
        "/settings/language-settings",
        "/settings/google-captcha",
        "/inbound",
        "/blog-cms",
        "/blog-cms/add",
        "/categories",
        "/promotions",
      ],
      admin: [
        "/dashboard",
        "/overview",
        "/my-work",
        "/scriza-ai",
        "/apps",
        "/country-os",
        "/community",
        "/insights",
        "/workflows",
        "/people/employees",
        "/employees",
        "/employees/add",
        "/employees/managers",
        "/employees/org-chart",
        "/employees/addContract",
        "/departments",
        "/designation",
        "/attendances/mark",
        "/attendances/view",
        "/leave-management/leave-type",
        "/leave-management/assign-leave",
        "/leave-management/leave-application",
        "/recruitment/job-opening",
        "/recruitment/job-opening/addNewJob",
        "/recruitment/job-applications",
        "/job-management/dashboard",
        "/job-management/create-job",
        "/job-management/manage-jobs",
        "/job-management/application-details",
        "/health-monitor",
        "/appraisals",
        "/appraisals/add",
        "/payroll-management/payroll",
        "/payroll-management/payroll/payslip",
        "/payroll-management/payroll/generate-payslip",
        "/payroll-management/allowance",
        "/payroll-management/deduction",
        "/documents",
        "/documents/add",
        "/document/update",
        "/reimbursement",
        "/announcement",
        "/announcement/add",
        "/holiday",
        "/notification",
        "/mySubscription",
        "/profile",
        "/subscription",
        "/subscription/checkout"
      ],
      employee: [
        "/dashboard",
        "/overview",
        "/my-work",
        "/scriza-ai",
        "/apps",
        "/country-os",
        "/community",
        "/people/employees",
        "/personalDetails",
        "/departments",
        "/attendance",
        "/leave-management",
        "/payroll-management",
        "/documents",
        "/documents/add",
        "/document/update",
        "/reimbursement",
        "/reimbursement/add",
        "/reimbursement/update/:id",
        "/holiday",
        "/announcement",
        "/notification",
        "/team-leaves",
        "/my-team",
        "/job-openings",
      ],
    }),
    [],
  );

  useEffect(() => {
    if (!role) return;

    const currentPath = location.pathname;

    const isAllowed =
      currentPath === "/dashboard" ||
      allowedPathsByRole[role]?.some(
        (allowed) =>
          currentPath === allowed || currentPath.startsWith(allowed + "/"),
      );

    if (!isAllowed) {
      toast.error("आपके पास इस पेज को एक्सेस करने की अनुमति नहीं है", {
        position: "top-right",
        autoClose: 4000,
      });

      navigate("/dashboard", { replace: true });
    }
  }, [location.pathname, role, navigate, allowedPathsByRole]);

  return (
    <Routes>
      <Route
        path="/dashboard"
        element={<Today />}
      />
      <Route
        path="/overview"
        element={
          role === "super_admin" ? (
            <Dashboard />
          ) : role === "admin" ? (
            <AdminDashboard />
          ) : (
            <UserDashboard />
          )
        }
      />
      <Route path="/my-work" element={<MyWork />} />
      <Route path="/scriza-ai" element={<ScrizaAIWorkspace />} />
      <Route path="/apps" element={<AppDirectory />} />
      <Route path="/country-os" element={<CountryOS />} />
      <Route path="/community" element={<CommunityHub />} />
      <Route path="/people/employees/:id" element={<Employee360 />} />

      {role === "super_admin" && (
        <>
          <Route path="/insights" element={<InsightsOverview />} />
          <Route path="/workflows" element={<WorkflowsOverview />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/add" element={<AddCompany />} />
          <Route path="/contact-requests" element={<ContactRequests />} />
          <Route path="/subscription-plans" element={<SubscriptionPlans />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/inbound" element={<InboundRequests />} />
          <Route
            path="/settings/general-settings"
            element={<GeneralSettings />}
          />
          <Route
            path="/settings/email-templates"
            element={<EmailTemplatesPage />}
          />
          <Route
            path="/settings/language-settings"
            element={<LanguageSettings />}
          />
          <Route
            path="/settings/payment-settings"
            element={<PaymentSettings />}
          />
          <Route
            path="/settings/google-captcha"
            element={<GoogleCaptchaSettings />}
          />
          <Route path="/settings/profile" element={<SuperAdminProfile />} />
          <Route path="/blog-cms" element={<BlogCMS />} />
          <Route path="/blog-cms/add" element={<AddBlog />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/promotions" element={<Promotions />} />
        </>
      )}

      {role === "admin" && (
        <>
          <Route path="/insights" element={<InsightsOverview />} />
          <Route path="/workflows" element={<WorkflowsOverview />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/employees/add" element={<AddEmployeeWizard />} />
          <Route path="/employees/addContract" element={<AddContract />} />
          <Route path="/employees/update/:id" element={<AddEmployeePage />} />
          <Route path="/employees/managers" element={<ManagersPage />} />
          <Route path="/employees/org-chart" element={<OrgChartPage />} />
          <Route path="/departments" element={<Department />} />
          <Route path="/designation" element={<Designation />} />
          <Route
            path="/attendances/mark"
            element={<EmployeeAttendanceDetails />}
          />
          <Route
            path="/attendances/view"
            element={<ViewEmployeeAttendance />}
          />
          <Route
            path="/leave-management/leave-type"
            element={<LeaveTypePage />}
          />
          <Route
            path="/leave-management/assign-leave"
            element={<AssignLeave />}
          />
          <Route
            path="/leave-management/leave-application"
            element={<LeaveApplication />}
          />
          <Route path="/recruitment/job-opening" element={<JobOpeningPage />} />
          <Route
            path="/recruitment/job-opening/addNewJob"
            element={<AddNewJob />}
          />
          <Route
            path="/recruitment/job-opening/edit/:id"
            element={<AddNewJob />}
          />
          <Route
            path="/recruitment/job-applications"
            element={<JobApplication />}
          />
          {/* Job Management */}
          <Route path="/job-management/dashboard" element={<JobDashboard />} />
          <Route path="/job-management/create-job" element={<CreateNewJob />} />
          <Route path="/job-management/manage-jobs" element={<ManageJobs />} />
          <Route path="/job-management/manage-jobs/view/:id" element={<ViewJobDetails />} />
          <Route path="/job-management/manage-jobs/edit/:id" element={<CreateNewJob />} />
          <Route path="/job-management/application-details" element={<ApplicationDetails />} />
          <Route path="/job-management/application-details/view/:id" element={<ViewApplication />} />
          {/* Health Monitor */}
          <Route path="/health-monitor" element={<HealthMonitor />} />
          <Route path="/appraisals" element={<AppraisalPage />} />
          <Route path="/appraisals/add" element={<AddAppraisals />} />
          <Route path="/appraisals/update/:id" element={<AddAppraisals />} />
          <Route
            path="/payroll-management/payroll"
            element={<PayrollManagementPage />}
          />
          <Route path="/payroll-management/allowance" element={<AllowancesPage />} />
          <Route path="/payroll-management/deduction" element={<DeductionsPage />} />
          <Route path="/payroll-management/payroll/payslip/:id" element={<PayslipPage />} />
          <Route
            path="/payroll-management/payroll/generate-payslip"
            element={<GeneratePayslipPage />}
          />
          <Route
            path="/payroll-management/update-payslip/:id"
            element={<GeneratePayslipPage />}
          />
          <Route path="/documents" element={<MyDocumentPage />} />
          <Route path="/documents/add" element={<AddDocument />} />
          <Route path="/document/update/:id" element={<AddDocument />} />
          <Route path="/reimbursement" element={<AdminReimbursement />} />
          <Route path="/reimbursement/add" element={<AddReimbursementAdmin />} />
          <Route path="/reimbursement/update/:id" element={<AddReimbursementAdmin />} />
          <Route path="/announcement" element={<AnnouncementAdmin />} />
          <Route path="/announcement/add" element={<AddAnnouncement />} />
          <Route
            path="/announcement/update/:id"
            element={<AddAnnouncement />}
          />
          <Route path="/holiday" element={<HolidayPage />} />
          <Route path="/notification" element={<NotificationAdmin />} />
          <Route path="/mySubscription" element={<MySubscription />} />
          <Route path="/subscription" element={<Subscription />} />
          <Route path="/subscription/checkout" element={<SubscriptionCheckout />} />
          <Route path="/profile" element={<Profile />} />
        </>
      )}

      {role === "employee" && (
        <>
          <Route path="/profile" element={<Profile />} />
          <Route path="/personalDetails" element={<PersonalDetails />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/leave-management" element={<LeaveManagement />} />
          {/* <Route path="/recruitment" element={<Recruitment />} /> */}
          <Route path="/payroll-management" element={<PayrollManagement />} />
          <Route path="/documents" element={<UserDocumentPage />} />
          <Route path="/documents/add" element={<AddUserDocument />} />
          <Route path="/document/update/:id" element={<AddDocument />} />
          <Route path="/reimbursement" element={<Reimbursement />} />
          <Route path="/reimbursement/add" element={<AddReimbursement />} />
          <Route path="/reimbursement/update/:id" element={<AddReimbursement />} />
          <Route path="/job-openings" element={<EmployeeJobOpenings />} />
          <Route path="/job-openings/view/:id" element={<EmployeeViewJob />} />
          <Route path="/holiday" element={<Holiday />} />
          <Route path="/announcement" element={<Announcement />} />
          <Route path="/notification" element={<Notification />} />
          <Route path="/team-leaves" element={<TeamLeaves />} />
          <Route path="/my-team" element={<MyTeam />} />
        </>
      )}

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

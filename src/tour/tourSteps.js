// src/tour/tourSteps.js
export const getTourSteps = (role) => {//isMobile
  // Common top part (navbar elements) — same for all roles
  const commonNavbarSteps = [
    {
      element: '[data-tour="navbar-profile"]',
      popover: {
        title: "Your Profile",
        description:
          "Click here to view your account details, update profile, and log out securely.",
        side: "bottom",
        align: "start",
      },
    },
    // {
    //   element: '[data-tour="navbar-notification"]',
    //   popover: {
    //     title: "Notifications",
    //     description:
    //       "Stay updated with real-time alerts, messages, approvals, and important announcements.",
    //     side: "bottom",
    //     align: "start",
    //   },
    // },
    // {
    //   element: isMobile
    //     ? '[data-tour="navbar-search-mobile"]'
    //     : '[data-tour="navbar-search"]',
    //   popover: {
    //     title: "Quick Search",
    //     description: isMobile
    //       ? "Tap here to search employees, documents, leaves, payroll entries, etc."
    //       : "Search anything quickly — employees, attendance, leaves, documents, and more.",
    //     side: "bottom",
    //     align: "start",
    //   },
    // },
  ];

  // Common ending step
  const finalStep = {
    popover: {
      title: "Tour Completed! 🎉",
      description:
        "You're now familiar with the main features. Feel free to explore and use the system comfortably!",
    },
  };

  // ────────────────────────────────────────────────
  // SUPER ADMIN TOUR (already existing — slightly cleaned)
  // ────────────────────────────────────────────────
  if (role === "super_admin") {
    return [
      ...commonNavbarSteps,
      {
        element: '[data-tour="sidebar-dashboard"]',
        popover: {
          title: "Dashboard",
          description:
            "Overview of the entire platform — key metrics, recent activities, and system health.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-companies"]',
        popover: {
          title: "Companies",
          description:
            "Manage all registered companies — add, edit, view subscriptions, and control access.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-subscriptionplans"]',
        popover: {
          title: "Subscription Plans",
          description:
            "Create, edit, and manage pricing plans — define features, limits, and validity.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-invoices"]',
        popover: {
          title: "Invoices",
          description:
            "View and manage all invoices — track payments, due dates, and generate reports.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-admin"]',
        popover: {
          title: "Admin Users",
          description:
            "Add and manage platform administrators who can manage companies and employees.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-settings"]',
        popover: {
          title: "Settings",
          description:
            "Global configuration — general settings, email templates, payment gateways, language, captcha, etc.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="navbar-toggle"]',
        popover: {
          title: "Sidebar Control",
          description:
            "Collapse or expand the sidebar for more working space or better visibility.",
          side: "left",
          align: "start",
        },
      },
      finalStep,
    ];
  }

  // ────────────────────────────────────────────────
  // ADMIN TOUR (company-level admin)
  // ────────────────────────────────────────────────
  if (role === "admin") {
    return [
      ...commonNavbarSteps,
      {
        element: '[data-tour="sidebar-dashboard"]',
        popover: {
          title: "Dashboard",
          description:
            "Your company overview — employee stats, attendance summary, upcoming leaves, and more.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-employees"]',
        popover: {
          title: "Employees",
          description:
            "Manage your team — view employee details, departments, designations, and profiles.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-attendance"]',
        popover: {
          title: "Attendance",
          description:
            "Mark daily attendance and view detailed attendance reports for your employees.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-leavemanagement"]',
        popover: {
          title: "Leave Management",
          description:
            "Define leave types, assign leaves, approve/reject applications, and track balances.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-appraisals"]',
        popover: {
          title: "Appraisals",
          description:
            "Manage performance reviews, set goals, and evaluate employee performance.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-payrollmanagement"]',
        popover: {
          title: "Payroll Management",
          description:
            "Generate salary slips, process payroll, handle deductions, bonuses, and taxes.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-mydocument"]',
        popover: {
          title: "My Documents",
          description:
            "Upload, view, and manage important company and personal documents.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-reimbursement"]',
        popover: {
          title: "Reimbursement",
          description:
            "Handle employee expense claims — submit, approve, and track reimbursements.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-holiday"]',
        popover: {
          title: "Holidays",
          description:
            "View and manage company holidays — add new holidays and apply them to the calendar.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-announcement"]',
        popover: {
          title: "Announcements",
          description:
            "Post company-wide announcements and important updates for all employees.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-notification"]',
        popover: {
          title: "Notifications",
          description:
            "View all system and in-app notifications related to your company.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="navbar-toggle"]',
        popover: {
          title: "Sidebar Control",
          description: "Collapse or expand sidebar for better focus or visibility.",
          side: "left",
          align: "start",
        },
      },
      finalStep,
    ];
  }

  // ────────────────────────────────────────────────
  // EMPLOYEE TOUR
  // ────────────────────────────────────────────────
  if (role === "employee") {
    return [
      ...commonNavbarSteps,
      {
        element: '[data-tour="sidebar-dashboard"]',
        popover: {
          title: "Dashboard",
          description:
            "Your personal overview — attendance summary, upcoming leaves, payslip preview, and announcements.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-personaldetails"]',
        popover: {
          title: "Personal Details",
          description:
            "View and update your profile information, contact details, and documents.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-attendances"]',
        popover: {
          title: "My Attendance",
          description:
            "Check your daily attendance records, monthly summary, and working hours.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-leavemanagement"]',
        popover: {
          title: "Leave Management",
          description:
            "Apply for leaves, check leave balance, view approved/rejected requests.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-reimbursement"]',
        popover: {
          title: "Reimbursement",
          description:
            "Submit expense claims, upload bills, and track reimbursement status.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-payrollmanagement"]',
        popover: {
          title: "Payroll & Payslips",
          description:
            "View your salary structure, payslips, deductions, and earnings history.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-mydocument"]',
        popover: {
          title: "My Documents",
          description:
            "Access and download your important documents — offer letter, ID proofs, certificates, etc.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-holiday"]',
        popover: {
          title: "Holidays",
          description:
            "View upcoming company holidays and calendar.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-announcement"]',
        popover: {
          title: "Announcements",
          description:
            "Read company announcements, policy updates, and important notices.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="sidebar-notification"]',
        popover: {
          title: "Notifications",
          description:
            "See all your personal notifications — leave approvals, payslip release, etc.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="navbar-toggle"]',
        popover: {
          title: "Sidebar Control",
          description: "Collapse or expand sidebar anytime for more screen space.",
          side: "left",
          align: "start",
        },
      },
      finalStep,
    ];
  }

  // Fallback — empty or minimal tour if role is unknown
  return commonNavbarSteps.concat(finalStep);
};



































// // src/tour/tourSteps.js
// export const getTourSteps = (role, isMobile) => {
//   if (role === "super_admin") {
//     return [
//       {
//         element: '[data-tour="navbar-profile"]',
//         popover: {
//           title: "Your Profile",
//           description:
//             "Click here to view your account details and log out securely.",
//           side: "bottom",
//           align: "start",
//         },
//       },
//       {
//         element: '[data-tour="navbar-notification"]',
//         popover: {
//           title: "Notifications",
//           description:
//             "Check real-time // alerts and updates. Click the bell to see new messages, invoices, or system notifications.",
//           side: "bottom",
//           align: "start",
//         },
//       },
//       {
//         element: isMobile
//           ? '[data-tour="navbar-search-mobile"]'
//           : '[data-tour="navbar-search"]',
//         popover: {
//           title: "Search",
//           description: isMobile
//             ? "Tap the search icon to quickly find anything in the app."
//             : "Search across employees, companies, invoices, and more — just start typing!",
//           side: "bottom",
//           align: "start",
//         },
//       },
//     //   {
//     //     element: ".MuiDrawer-paper",
//     //     popover: {
//     //       title: "This is your Sidebar! 🧭",
//     //       description: `
//     //         This is your main navigation area.<br><br>
//     //         From here you can access all sections of the application.<br><br>
//     //         <strong>Would you like to take a detailed tour of all sidebar sections?</strong>
//     //         <br><br>(Dashboard, Companies, Invoices, Settings, etc.)
//     //         `,
//     //       side: "right",
//     //       align: "start",
//     //     },
//     //   },
//       {
//           element: '[data-tour="sidebar-dashboard"]',
//           popover: {
//               title: 'Dashboard',
//               description: 'Your home view — see key stats, recent activity, and quick overview of the entire system.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-companies"]',
//           popover: {
//               title: 'Companies',
//               description: 'Manage all client companies: view list, add new, edit details, and control subscriptions.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-subscriptionplans"]',
//           popover: {
//               title: 'Subscription Plans',
//               description: 'Create and manage pricing plans — define features, limits, and assign to companies.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-invoices"]',
//           popover: {
//               title: 'Invoices',
//               description: 'Track all invoices: view status, amounts, due dates, and manage payments across companies.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-admin"]',
//           popover: {
//               title: 'Admin Users',
//               description: 'Add or manage super admins — control who has full access to the system.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-settings"]',
//           popover: {
//               title: 'Settings',
//               description: 'Configure the app: general info, email templates, payments, language, and security options.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//         element: '[data-tour="navbar-toggle"]',
//         popover: {
//           title: "Sidebar Toggle",
//           description:
//             "Click to collapse or expand the sidebar — choose between full labels or compact icon view.",
//           side: "left",
//           align: "start",
//         },
//       },
//       {
//         popover: {
//           title: "All Set! 🎉",
//           description:
//             "You now know the main features of HRMS. Explore freely and manage everything with ease!",
//         },
//       },
//     ];
//   }
//   if (role === "admin") {
//     return [
//       {
//         element: '[data-tour="navbar-profile"]',
//         popover: {
//           title: "Your Profile",
//           description:
//             "Click here to view your account details and log out securely.",
//           side: "bottom",
//           align: "start",
//         },
//       },
//       {
//         element: '[data-tour="navbar-notification"]',
//         popover: {
//           title: "Notifications",
//           description:
//             "Check real-time // alerts and updates. Click the bell to see new messages, invoices, or system notifications.",
//           side: "bottom",
//           align: "start",
//         },
//       },
//       {
//         element: isMobile
//           ? '[data-tour="navbar-search-mobile"]'
//           : '[data-tour="navbar-search"]',
//         popover: {
//           title: "Search",
//           description: isMobile
//             ? "Tap the search icon to quickly find anything in the app."
//             : "Search across employees, companies, invoices, and more — just start typing!",
//           side: "bottom",
//           align: "start",
//         },
//       },
//     //   {
//     //     element: ".MuiDrawer-paper",
//     //     popover: {
//     //       title: "This is your Sidebar! 🧭",
//     //       description: `
//     //         This is your main navigation area.<br><br>
//     //         From here you can access all sections of the application.<br><br>
//     //         <strong>Would you like to take a detailed tour of all sidebar sections?</strong>
//     //         <br><br>(Dashboard, Companies, Invoices, Settings, etc.)
//     //         `,
//     //       side: "right",
//     //       align: "start",
//     //     },
//     //   },
//       {
//           element: '[data-tour="sidebar-dashboard"]',
//           popover: {
//               title: 'Dashboard',
//               description: 'Your home view — see key stats, recent activity, and quick overview of the entire system.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-companies"]',
//           popover: {
//               title: 'Companies',
//               description: 'Manage all client companies: view list, add new, edit details, and control subscriptions.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-subscriptionplans"]',
//           popover: {
//               title: 'Subscription Plans',
//               description: 'Create and manage pricing plans — define features, limits, and assign to companies.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-invoices"]',
//           popover: {
//               title: 'Invoices',
//               description: 'Track all invoices: view status, amounts, due dates, and manage payments across companies.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-admin"]',
//           popover: {
//               title: 'Admin Users',
//               description: 'Add or manage super admins — control who has full access to the system.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//           element: '[data-tour="sidebar-settings"]',
//           popover: {
//               title: 'Settings',
//               description: 'Configure the app: general info, email templates, payments, language, and security options.',
//               side: 'right',
//               align: 'start',
//           },
//       },
//       {
//         element: '[data-tour="navbar-toggle"]',
//         popover: {
//           title: "Sidebar Toggle",
//           description:
//             "Click to collapse or expand the sidebar — choose between full labels or compact icon view.",
//           side: "left",
//           align: "start",
//         },
//       },
//       {
//         popover: {
//           title: "All Set! 🎉",
//           description:
//             "You now know the main features of HRMS. Explore freely and manage everything with ease!",
//         },
//       },
//     ];
//   }
// };













// src/tour/tourSteps.js
// export const getMainTourSteps = (role, isMobile) => {
//     if (role !== 'super_admin') return [];

//     return [
//         {
//             element: '[data-tour="navbar-profile"]',
//             popover: {
//                 title: 'Your Profile',
//                 description: 'Click here to view your account details and log out securely.',
//                 side: 'bottom',
//                 align: 'start',
//             },
//         },
//         {
//             element: '[data-tour="navbar-notification"]',
//             popover: {
//                 title: 'Notifications',
//                 description: 'Check real-time // alerts and updates...',
//                 side: 'bottom',
//                 align: 'start',
//             },
//         },
//         {
//             element: isMobile ? '[data-tour="navbar-search-mobile"]' : '[data-tour="navbar-search"]',
//             popover: {
//                 title: 'Search',
//                 description: isMobile
//                     ? 'Tap the search icon to quickly find anything in the app.'
//                     : 'Search across employees, companies, invoices, and more — just start typing!',
//                 side: 'bottom',
//                 align: 'start',
//             },
//         },

//         // Sidebar Introduction Step
//         {
//             element: '.MuiDrawer-paper',
//             popover: {
//                 title: 'This is your Sidebar! 🧭',
//                 description: `
//             This is your main navigation area.<br><br>
//             From here you can access all sections of the application.<br><br>
//             <strong>Would you like to take a detailed tour of all sidebar sections?</strong>
//             <br><br>(Dashboard, Companies, Invoices, Settings, etc.)
//             `,
//                 side: 'right',
//                 align: 'start',
//             },
//         },

//         {
//             element: '[data-tour="navbar-toggle"]',
//             popover: {
//                 title: 'Sidebar Toggle',
//                 description: 'Click to collapse or expand the sidebar...',
//                 side: 'left',
//                 align: 'start',
//             },
//         },

//         {
//             popover: {
//                 title: 'All Set! 🎉',
//                 description: 'You now know the main features of HRMS. Explore freely!',
//             },
//         },
//     ];
// };

// export const getSidebarTourSteps = () => [
//     {
//         element: '[data-tour="sidebar-dashboard"]',
//         popover: {
//             title: 'Dashboard',
//             description: 'Your home view — see key stats, recent activity...',
//             side: 'right',
//             align: 'start',
//         },
//     },
//     {
//         element: '[data-tour="sidebar-companies"]',
//         popover: {
//             title: 'Companies',
//             description: 'Manage all client companies...',
//             side: 'right',
//             align: 'start',
//         },
//     },
//     {
//         element: '[data-tour="sidebar-subscriptionplans"]',
//         popover: {
//             title: 'Subscription Plans',
//             description: 'Create and manage pricing plans...',
//             side: 'right',
//             align: 'start',
//         },
//     },
//     {
//         element: '[data-tour="sidebar-invoices"]',
//         popover: {
//             title: 'Invoices',
//             description: 'Track all invoices...',
//             side: 'right',
//             align: 'start',
//         },
//     },
//     {
//         element: '[data-tour="sidebar-admin"]',
//         popover: {
//             title: 'Admin Users',
//             description: 'Add or manage super admins...',
//             side: 'right',
//             align: 'start',
//         },
//     },
//     {
//         element: '[data-tour="sidebar-settings"]',
//         popover: {
//             title: 'Settings',
//             description: 'Configure the app: general info, email templates...',
//             side: 'right',
//             align: 'start',
//         },
//     },

//     {
//         popover: {
//             title: 'Sidebar Tour Complete! ✓',
//             description: 'अब आप sidebar के सभी महत्वपूर्ण सेक्शन अच्छे से जान गए हैं।\n\nबाकी एप्लिकेशन को एक्सप्लोर करें!',
//         },
//     },
// ];


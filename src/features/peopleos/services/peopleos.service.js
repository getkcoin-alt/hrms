import {
  APPRAISALS,
  ASSIGNED_LEAVES,
  DOCUMENTS,
  EMPLOYEES,
  LEAVE_REQUESTS,
  PAYROLLS,
} from "../../../api/standaloneData";
import {
  AI_ACTIONS,
  GLOBAL_SEARCH_ITEMS,
  PERSONA_HOME,
  WORK_ITEMS,
} from "../data/peopleosMockData";
import { CAPABILITY_CATALOG, resolveCapabilityPath } from "../data/globalProductData";

const wait = (value, delay = 180) =>
  new Promise((resolve) => window.setTimeout(() => resolve(value), delay));

const copy = (value) => JSON.parse(JSON.stringify(value));

export const peopleOSService = {
  getToday(persona = "employee") {
    return wait({
      ...copy(PERSONA_HOME[persona] || PERSONA_HOME.employee),
      actions: copy(AI_ACTIONS[persona] || AI_ACTIONS.employee),
      tasks: copy(WORK_ITEMS.filter((item) => item.personas.includes(persona))),
    });
  },

  getWorkItems(persona = "employee") {
    return wait(copy(WORK_ITEMS.filter((item) => item.personas.includes(persona))));
  },

  search(query = "", persona = "employee") {
    const normalized = query.trim().toLowerCase();
    const peopleAndWork = GLOBAL_SEARCH_ITEMS.filter(
      (item) =>
        item.roles.includes(persona) &&
        (!normalized || `${item.title} ${item.subtitle} ${item.category}`.toLowerCase().includes(normalized)),
    );
    const capabilities = CAPABILITY_CATALOG.filter((item) =>
      item.roles.includes(persona) &&
      (!normalized || `${item.name} ${item.description} ${item.category} ${item.tags.join(" ")}`.toLowerCase().includes(normalized)),
    ).map((item) => ({
      id: item.id,
      title: item.name,
      subtitle: item.description,
      category: "App",
      path: resolveCapabilityPath(item, persona),
    }));
    const results = [...capabilities, ...peopleAndWork].slice(0, 12);
    return wait(copy(results), 80);
  },

  getEmployee360(id) {
    const employee = EMPLOYEES.find(
      (item) => item.userId === id || item.employeeId === id,
    ) || EMPLOYEES[1];
    const manager = EMPLOYEES.find((item) => item.userId === employee.reportingManagerId);
    const reportees = EMPLOYEES.filter((item) => item.reportingManagerId === employee.userId);
    const leave = ASSIGNED_LEAVES.find((item) => item.userId === employee.userId);
    const payroll = PAYROLLS.find((item) => item.userId === employee.userId);
    const appraisals = APPRAISALS.filter((item) => item.employeeUserId === employee.userId);
    const documents = DOCUMENTS.filter((item) => item.userId === employee.userId);
    const leaveRequests = LEAVE_REQUESTS.filter((item) => item.userId === employee.userId);

    return wait(copy({
      employee,
      manager,
      reportees,
      leave,
      payroll,
      appraisals,
      documents,
      leaveRequests,
      timeline: [
        { id: "tl-1", date: employee.joiningDate, title: "Joined Northstar", detail: `${employee.designation} · ${employee.department}` },
        { id: "tl-2", date: new Date(Date.now() - 74 * 86400000).toISOString(), title: "Quarterly goal completed", detail: "Improved delivery reliability to 96%" },
        { id: "tl-3", date: new Date(Date.now() - 21 * 86400000).toISOString(), title: "Recognition received", detail: "Customer-first collaboration award" },
        { id: "tl-4", date: new Date(Date.now() - 4 * 86400000).toISOString(), title: "Learning milestone", detail: "Completed advanced product analytics course" },
      ],
    }));
  },

  askAI(prompt, context = {}) {
    const normalized = prompt.toLowerCase();
    let answer = "I reviewed Northstar's mock people data. The most useful next step is to open My Work, where priorities, owners, and due dates are already organized for review.";
    if (normalized.includes("leave")) answer = "There are two pending leave requests. Rohan Kapoor's two-day request is the most urgent and has no team coverage conflict. I recommend reviewing it first.";
    if (normalized.includes("payroll") || normalized.includes("cost")) answer = "Payroll is 5.8% higher month over month, primarily because of two planned Engineering hires. Exception costs are flat, so no unusual payroll risk is visible.";
    if (normalized.includes("team") || normalized.includes("manager")) answer = "Engineering is at 80% availability this week. One leave overlaps the Atlas release, and three quarterly check-ins are due. I can prepare a manager action plan for review.";
    if (normalized.includes("hire") || normalized.includes("candidate")) answer = "Six roles are open with 60 candidates in pipeline. Senior Frontend Engineer has the highest volume; five profiles are ready for structured review.";
    if (context.employeeName) answer = `${context.employeeName}'s profile is active and complete. Recent performance is on track, leave usage is within policy, and the next recommended action is a career check-in.`;
    if (context.countryName && (normalized.includes("country") || normalized.includes("rule") || normalized.includes("compliance"))) answer = `${context.countryName} Country OS is active. I reviewed the local vocabulary and operating-readiness checks in this demo. The items marked Review should be validated by the local people and legal team before payroll or policy decisions are confirmed.`;
    return wait({ answer, sources: ["People directory", "My Work", context.countryName ? `${context.countryName} Country OS` : "Attendance", "Payroll"], generatedAt: new Date().toISOString() }, 500);
  },
};

export default peopleOSService;

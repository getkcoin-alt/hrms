export const DEMO_PERSONA_STORAGE_KEY = "hrmsDemoPersona";
export const DEFAULT_DEMO_PERSONA_KEY = "admin";

export const DEMO_PERSONAS = [
  {
    key: "admin",
    label: "Administrator",
    shortLabel: "Admin",
    accessRole: "admin",
    userId: "usr-1011",
    employeeId: "NS-1011",
    name: "Priya Sharma",
    firstName: "Priya",
    lastName: "Sharma",
    email: "priya.sharma@northstar.demo",
    designation: "People Operations Lead",
    department: "People & Culture",
    description: "Full company operations",
    color: "#6d5dfc",
  },
  {
    key: "hr",
    label: "HR Partner",
    shortLabel: "HR",
    accessRole: "admin",
    userId: "usr-1012",
    employeeId: "NS-1012",
    name: "Nikhil Jain",
    firstName: "Nikhil",
    lastName: "Jain",
    email: "nikhil.jain@northstar.demo",
    designation: "HR Business Partner",
    department: "People & Culture",
    description: "People and hiring workspace",
    color: "#0f9f8f",
  },
  {
    key: "manager",
    label: "People Manager",
    shortLabel: "Manager",
    accessRole: "employee",
    userId: "usr-1001",
    employeeId: "NS-1001",
    name: "Aarav Mehta",
    firstName: "Aarav",
    lastName: "Mehta",
    email: "aarav.mehta@northstar.demo",
    designation: "Engineering Manager",
    department: "Engineering",
    description: "Team and approval view",
    color: "#2563eb",
  },
  {
    key: "employee",
    label: "Employee",
    shortLabel: "Employee",
    accessRole: "employee",
    userId: "usr-1002",
    employeeId: "NS-1002",
    name: "Meera Iyer",
    firstName: "Meera",
    lastName: "Iyer",
    email: "meera.iyer@northstar.demo",
    designation: "Senior Software Engineer",
    department: "Engineering",
    description: "Personal self-service view",
    color: "#d97706",
  },
  {
    key: "super_admin",
    label: "Super Admin",
    shortLabel: "Super Admin",
    accessRole: "super_admin",
    userId: "super-admin-demo",
    employeeId: "SA-001",
    name: "Kavya Bansal",
    firstName: "Kavya",
    lastName: "Bansal",
    email: "kavya.bansal@northstar.demo",
    designation: "Platform Administrator",
    department: "Executive Office",
    description: "Companies and platform setup",
    color: "#7c3aed",
  },
];

export const getDemoPersona = (key) =>
  DEMO_PERSONAS.find((persona) => persona.key === key) ||
  DEMO_PERSONAS.find((persona) => persona.key === DEFAULT_DEMO_PERSONA_KEY);

export const getStoredDemoPersonaKey = () => {
  if (typeof window === "undefined") return DEFAULT_DEMO_PERSONA_KEY;
  return getDemoPersona(localStorage.getItem(DEMO_PERSONA_STORAGE_KEY)).key;
};

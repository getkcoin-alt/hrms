import { COUNTRY_OPERATING_MODELS } from "../features/peopleos/data/countryOperatingModels";
import {
  CAPABILITY_CATALOG,
  COMMUNITIES,
  COMMUNITY_POSTS,
  GLOBAL_SIGNALS,
  INTERNAL_OPPORTUNITIES,
} from "../features/peopleos/data/globalProductData";
import {
  AI_ACTIONS,
  PERSONA_HOME,
  WORKFLOW_TEMPLATES,
  WORK_ITEMS,
} from "../features/peopleos/data/peopleosMockData";

const COUNTRY_EXTRAS = {
  india: { code: "IN · SOUTH ASIA", holidays: ["Independence Day · 15 Aug", "Gandhi Jayanti · 02 Oct", "Diwali · 08 Nov"], documents: ["Appointment letter", "PAN declaration", "UAN nomination", "Full & final statement"], factor: 1, tax: 0.12, retirement: 0.06 },
  nigeria: { code: "NG · WEST AFRICA", holidays: ["Independence Day · 01 Oct", "Christmas Day · 25 Dec", "Boxing Day · 26 Dec"], documents: ["Employment contract", "NIN declaration", "RSA enrolment", "Exit clearance"], factor: 18.4, tax: 0.1, retirement: 0.08 },
  kenya: { code: "KE · EAST AFRICA", holidays: ["Madaraka Day · 01 Jun", "Mashujaa Day · 20 Oct", "Jamhuri Day · 12 Dec"], documents: ["Employment contract", "KRA PIN record", "NSSF registration", "Certificate of service"], factor: 1.58, tax: 0.11, retirement: 0.06 },
  south_africa: { code: "ZA · SOUTHERN AFRICA", holidays: ["Freedom Day · 27 Apr", "Heritage Day · 24 Sep", "Day of Reconciliation · 16 Dec"], documents: ["Employment contract", "Tax number record", "UIF declaration", "UI-19 exit pack"], factor: 0.22, tax: 0.13, retirement: 0.07 },
  uae: { code: "AE · MIDDLE EAST", holidays: ["Arafat Day · Local", "National Day · 02 Dec", "National Day · 03 Dec"], documents: ["MOHRE contract", "Emirates ID record", "Work permit", "End-of-service statement"], factor: 0.045, tax: 0.02, retirement: 0.07 },
  singapore: { code: "SG · SOUTHEAST ASIA", holidays: ["National Day · 09 Aug", "Deepavali · Local", "Christmas Day · 25 Dec"], documents: ["Key Employment Terms", "NRIC / FIN record", "CPF declaration", "Final salary statement"], factor: 0.016, tax: 0.08, retirement: 0.2 },
  china: { code: "CN · EAST ASIA", holidays: ["Labour Day · 01 May", "National Day · 01 Oct", "Mid-Autumn Festival · Local"], documents: ["劳动合同 / Labour contract", "居民身份证 / ID record", "社会保险 / Social insurance", "离职结算 / Exit statement"], factor: 0.088, tax: 0.1, retirement: 0.11 },
  united_kingdom: { code: "GB · EUROPE", holidays: ["Early May bank holiday", "Summer bank holiday", "Christmas Day · 25 Dec"], documents: ["Written statement", "NI record", "Pension enrolment", "P45 / final pay"], factor: 0.0095, tax: 0.12, retirement: 0.05 },
  united_states: { code: "US · NORTH AMERICA", holidays: ["Independence Day · 04 Jul", "Labor Day · 07 Sep", "Thanksgiving · 26 Nov"], documents: ["Offer letter", "I-9 / W-4 record", "Benefits election", "Separation statement"], factor: 0.012, tax: 0.14, retirement: 0.05 },
};

export const BLUEPRINT_COUNTRIES = COUNTRY_OPERATING_MODELS.map((country) => ({
  ...country,
  ...COUNTRY_EXTRAS[country.id],
}));

export const BLUEPRINT_CAPABILITIES = CAPABILITY_CATALOG.map((item) => {
  const routeByCategory = {
    People: "/people",
    Time: "/my-work",
    Talent: "/talent",
    Pay: "/payroll",
    Operations: item.id === "country-os" ? "/country-os" : item.id === "community" ? "/community" : "/workflows",
    Intelligence: item.id === "scriza-ai" ? "/scriza-ai" : item.id === "my-work" ? "/my-work" : "/apps",
    Platform: "/platform",
  };
  return { ...item, blueprintPath: routeByCategory[item.category] || "/dashboard" };
});

export const ROLE_OPTIONS = [
  { id: "super_admin", label: "Super Admin", person: "Kavya", scope: "Companies and platform setup" },
  { id: "admin", label: "Admin", person: "Priya", scope: "Full company operations" },
  { id: "hr", label: "HR", person: "Nikhil", scope: "People and hiring workspace" },
  { id: "manager", label: "Manager", person: "Aarav", scope: "Team and approval view" },
  { id: "employee", label: "Employee", person: "Meera", scope: "Personal self-service view" },
];

export const HOME_BY_ROLE = PERSONA_HOME;
export const WORK_BY_ROLE = WORK_ITEMS;
export const AI_BY_ROLE = AI_ACTIONS;
export const WORKFLOWS = WORKFLOW_TEMPLATES.map((workflow, index) => ({
  ...workflow,
  chain: [
    ["Create", "Validate", "Assign", "Prepare", "Human review", "Activate", "Notify", "Record"],
    ["Request", "Coverage", "Manager decision", "Record"],
    ["Open cycle", "Employee update", "Evidence", "Manager review", "Acknowledge", "Close"],
    ["Start", "Knowledge transfer", "Assets", "Final pay", "Human review", "Access removal", "Archive"],
  ][index],
  human: [[4], [2], [3, 4], [3, 4]][index],
}));

export { COMMUNITIES, COMMUNITY_POSTS, GLOBAL_SIGNALS, INTERNAL_OPPORTUNITIES };

export const PEOPLE = [
  { id: "usr-1001", name: "Aarav Mehta", title: "Engineering Manager", department: "Engineering", location: "Bengaluru", flag: "🇮🇳", manager: "Priya S.", tenure: "4y 2m", status: "Active" },
  { id: "usr-1002", name: "Meera Iyer", title: "Senior Frontend Engineer", department: "Engineering", location: "Bengaluru", flag: "🇮🇳", manager: "Aarav M.", tenure: "2y 8m", status: "Active" },
  { id: "usr-1003", name: "Zoya Ali", title: "Customer Success Director", department: "Customer Success", location: "Nairobi", flag: "🇰🇪", manager: "Priya S.", tenure: "3y 1m", status: "Active" },
  { id: "usr-1004", name: "Chinedu Okafor", title: "People Operations Lead", department: "People", location: "Lagos", flag: "🇳🇬", manager: "Nikhil J.", tenure: "1y 9m", status: "Active" },
  { id: "usr-1005", name: "Lin Wei", title: "Product Engineering Lead", department: "Engineering", location: "Shanghai", flag: "🇨🇳", manager: "Aarav M.", tenure: "2y 3m", status: "Active" },
  { id: "usr-1006", name: "Aisha Rahman", title: "Finance Partner", department: "Finance", location: "Dubai", flag: "🇦🇪", manager: "Priya S.", tenure: "1y 4m", status: "Active" },
  { id: "usr-1007", name: "Tara Bose", title: "Product Designer", department: "Product", location: "Singapore", flag: "🇸🇬", manager: "Aarav M.", tenure: "2y 1m", status: "Active" },
  { id: "usr-1008", name: "James Wilson", title: "Commercial Director", department: "Commercial", location: "London", flag: "🇬🇧", manager: "Priya S.", tenure: "3y 7m", status: "Active" },
];

export const PAYROLL_PEOPLE = PEOPLE.slice(0, 8).map((person, index) => ({
  ...person,
  code: `NS-${String(index + 101).padStart(4, "0")}`,
  base: [245000, 168000, 198000, 144000, 212000, 176000, 154000, 224000][index],
  flagged: index === 1 || index === 5,
  reason: index === 1 ? "Allowance correction differs from last cycle" : "New joiner proration needs confirmation",
}));

export const JOBS = [
  { role: "Senior Frontend Engineer", department: "Engineering", location: "Bengaluru", flag: "🇮🇳", applicants: 84, days: 19, stage: "Interview" },
  { role: "Customer Success Manager", department: "Customer Success", location: "Nairobi", flag: "🇰🇪", applicants: 46, days: 12, stage: "Screening" },
  { role: "Payroll Operations Lead", department: "People", location: "Lagos", flag: "🇳🇬", applicants: 33, days: 8, stage: "Shortlist" },
  { role: "Product Designer", department: "Product", location: "Singapore", flag: "🇸🇬", applicants: 52, days: 24, stage: "Offer" },
];

export const ORGANIZATIONS = [
  { name: "Northstar Labs", region: "Global", seats: "1,360", plan: "Enterprise", status: "Active" },
  { name: "Brightwave Africa", region: "Africa", seats: "824", plan: "Enterprise", status: "Active" },
  { name: "Mingdao Systems", region: "East Asia", seats: "2,410", plan: "Enterprise", status: "Needs approval" },
  { name: "Atlas Mobility", region: "Middle East", seats: "576", plan: "Scale", status: "Active" },
];

export const MENTORS = [
  { pair: "Meera Iyer ↔ Lin Wei", focus: "Technical leadership", cadence: "Fortnightly", sessions: 4 },
  { pair: "Zoya Ali ↔ Chinedu Okafor", focus: "Regional operations", cadence: "Monthly", sessions: 3 },
  { pair: "Tara Bose ↔ Aisha Rahman", focus: "Executive presence", cadence: "Monthly", sessions: 2 },
];

export const SKILL_DEMAND = [
  { label: "AI fluency", value: 91 },
  { label: "People leadership", value: 78 },
  { label: "Global payroll", value: 73 },
  { label: "Customer discovery", value: 68 },
];

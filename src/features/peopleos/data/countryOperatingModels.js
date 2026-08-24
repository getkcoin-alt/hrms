export const COUNTRY_WORKSPACE_STORAGE_KEY = "scriza-country-workspace-v1";
export const DEFAULT_COUNTRY_ID = "india";

const pack = (id, flag, country, region, currency, locale, timeZone, workforce, readiness, vocabulary, authorities, compliance, culturalCue) => ({
  id,
  flag,
  country,
  region,
  currency,
  locale,
  timeZone,
  workforce,
  readiness,
  vocabulary,
  authorities,
  compliance,
  culturalCue,
});

export const COUNTRY_OPERATING_MODELS = [
  pack(
    "india", "🇮🇳", "India", "South Asia", "INR", "en-IN", "Asia/Kolkata", 324, 96,
    { people: "Employees", timeOff: "Leave", payroll: "Payroll", incomeTax: "TDS", retirement: "EPF / EPS", identifier: "PAN / UAN", agreement: "Appointment letter", termination: "Full & final settlement" },
    ["EPFO", "ESIC", "Income Tax Department", "Ministry of Labour & Employment"],
    [
      { id: "in-epf", label: "EPF / EPS readiness", detail: "Contribution and UAN data checks", status: "Ready", due: "Monthly" },
      { id: "in-tds", label: "TDS payroll review", detail: "Tax declarations and payroll deductions", status: "Review", due: "This cycle" },
      { id: "in-posh", label: "Workplace policy register", detail: "Policy acknowledgement and committee records", status: "Ready", due: "Quarterly" },
    ],
    "Regional holidays and multilingual employee communication",
  ),
  pack(
    "nigeria", "🇳🇬", "Nigeria", "West Africa", "NGN", "en-NG", "Africa/Lagos", 186, 89,
    { people: "Employees", timeOff: "Leave", payroll: "Payroll", incomeTax: "PAYE", retirement: "Contributory Pension Scheme", identifier: "NIN / RSA PIN", agreement: "Contract of employment", termination: "Exit clearance" },
    ["Relevant State Internal Revenue Service", "National Pension Commission", "NSITF", "Federal Ministry of Labour"],
    [
      { id: "ng-paye", label: "PAYE employer file", detail: "State tax authority payroll register", status: "Review", due: "Monthly" },
      { id: "ng-cps", label: "CPS remittance", detail: "Employer and employee pension schedule", status: "Ready", due: "Monthly" },
      { id: "ng-nsitf", label: "Employee compensation register", detail: "Workforce and incident records", status: "Ready", due: "Quarterly" },
    ],
    "Mobile-first access, local payroll context, and state-aware administration",
  ),
  pack(
    "kenya", "🇰🇪", "Kenya", "East Africa", "KES", "en-KE", "Africa/Nairobi", 142, 93,
    { people: "Employees", timeOff: "Leave", payroll: "Payroll", incomeTax: "PAYE", retirement: "NSSF", identifier: "KRA PIN / NSSF No.", agreement: "Employment contract", termination: "Certificate of service" },
    ["Kenya Revenue Authority", "NSSF", "Social Health Authority", "Ministry of Labour"],
    [
      { id: "ke-paye", label: "PAYE return", detail: "Employment income and deduction review", status: "Ready", due: "Monthly" },
      { id: "ke-nssf", label: "NSSF schedule", detail: "Pensionable earnings and member records", status: "Review", due: "This cycle" },
      { id: "ke-shif", label: "Health contribution file", detail: "Employee identity and contribution readiness", status: "Ready", due: "Monthly" },
    ],
    "Mobile money-friendly employee experience and local public-holiday calendars",
  ),
  pack(
    "south_africa", "🇿🇦", "South Africa", "Southern Africa", "ZAR", "en-ZA", "Africa/Johannesburg", 118, 94,
    { people: "Employees", timeOff: "Leave", payroll: "Payroll", incomeTax: "PAYE", retirement: "Retirement fund", identifier: "SA ID / Tax No.", agreement: "Employment contract", termination: "UI-19 / exit pack" },
    ["SARS", "Department of Employment and Labour", "UIF", "Compensation Fund"],
    [
      { id: "za-emp201", label: "EMP201 readiness", detail: "PAYE, UIF, and SDL declaration inputs", status: "Ready", due: "Monthly" },
      { id: "za-ee", label: "Employment equity workspace", detail: "Workforce profile and plan evidence", status: "Review", due: "Quarterly" },
      { id: "za-coida", label: "Occupational incident register", detail: "Case, leave, and supporting records", status: "Ready", due: "Always on" },
    ],
    "Inclusive language, employment-equity visibility, and eleven-language readiness",
  ),
  pack(
    "uae", "🇦🇪", "United Arab Emirates", "Middle East", "AED", "en-AE", "Asia/Dubai", 96, 91,
    { people: "Employees", timeOff: "Annual leave", payroll: "Wages", incomeTax: "Payroll obligations", retirement: "End-of-service benefits", identifier: "Emirates ID / Work permit", agreement: "MOHRE employment contract", termination: "End-of-service settlement" },
    ["MOHRE", "Wages Protection System", "ICP", "GDRFA"],
    [
      { id: "ae-wps", label: "WPS payroll file", detail: "Contract wage and payment-date checks", status: "Review", due: "This cycle" },
      { id: "ae-permit", label: "Work-permit register", detail: "Permit and identity expiry monitoring", status: "Ready", due: "Always on" },
      { id: "ae-eos", label: "End-of-service provision", detail: "Modeled employee liability review", status: "Ready", due: "Monthly" },
    ],
    "Arabic/English communication and visa-linked workforce operations",
  ),
  pack(
    "singapore", "🇸🇬", "Singapore", "Southeast Asia", "SGD", "en-SG", "Asia/Singapore", 84, 97,
    { people: "Employees", timeOff: "Leave", payroll: "Payroll", incomeTax: "IR8A / AIS", retirement: "CPF", identifier: "NRIC / FIN", agreement: "Key Employment Terms", termination: "Final salary / IR21 review" },
    ["Ministry of Manpower", "CPF Board", "IRAS", "TAFEP"],
    [
      { id: "sg-cpf", label: "CPF submission", detail: "Citizenship, wages, and contribution inputs", status: "Ready", due: "Monthly" },
      { id: "sg-ket", label: "Key Employment Terms", detail: "Contract and employee acknowledgement", status: "Ready", due: "On change" },
      { id: "sg-leave", label: "Statutory leave register", detail: "Eligibility and leave evidence", status: "Review", due: "Quarterly" },
    ],
    "Fast self-service, precise payroll records, and multilingual workforce communication",
  ),
  pack(
    "china", "🇨🇳", "China", "East Asia", "CNY", "zh-CN", "Asia/Shanghai", 210, 87,
    { people: "员工 / Employees", timeOff: "休假 / Leave", payroll: "薪资 / Payroll", incomeTax: "个人所得税 / IIT", retirement: "社会保险 / Social insurance", identifier: "居民身份证 / ID", agreement: "劳动合同 / Labour contract", termination: "离职结算 / Exit settlement" },
    ["Local Human Resources and Social Security Bureau", "Tax Authority", "Housing Provident Fund Centre"],
    [
      { id: "cn-contract", label: "Written labour contracts", detail: "Term, role, workplace, hours, pay, and insurance fields", status: "Review", due: "On hire" },
      { id: "cn-social", label: "Social insurance register", detail: "Local enrolment and contribution inputs", status: "Ready", due: "Monthly" },
      { id: "cn-iit", label: "Individual income tax file", detail: "Payroll and employee deduction evidence", status: "Ready", due: "Monthly" },
    ],
    "Chinese-first vocabulary, local-bureau configuration, and regional rule variation",
  ),
  pack(
    "united_kingdom", "🇬🇧", "United Kingdom", "Europe", "GBP", "en-GB", "Europe/London", 74, 95,
    { people: "Employees / workers", timeOff: "Holiday", payroll: "Payroll", incomeTax: "PAYE", retirement: "Workplace pension", identifier: "National Insurance No.", agreement: "Written statement", termination: "P45 / final pay" },
    ["HMRC", "The Pensions Regulator", "ACAS", "Health and Safety Executive"],
    [
      { id: "uk-fps", label: "Full Payment Submission", detail: "Pay, deductions, and payday reporting inputs", status: "Ready", due: "Every payroll" },
      { id: "uk-ae", label: "Auto-enrolment review", detail: "Eligibility, opt-in, and pension evidence", status: "Review", due: "This cycle" },
      { id: "uk-docs", label: "Starter and leaver documents", detail: "Starter checklist, P45, and P60 readiness", status: "Ready", due: "On event" },
    ],
    "British employment vocabulary, holiday entitlement, and payroll-document workflows",
  ),
  pack(
    "united_states", "🇺🇸", "United States", "North America", "USD", "en-US", "America/New_York", 126, 88,
    { people: "Employees", timeOff: "PTO", payroll: "Payroll", incomeTax: "Federal / state withholding", retirement: "401(k) / benefits", identifier: "SSN / Employee ID", agreement: "Offer letter / employment agreement", termination: "Separation / final pay" },
    ["IRS", "Department of Labor", "EEOC", "State workforce agencies"],
    [
      { id: "us-tax", label: "Employment tax workspace", detail: "Federal withholding, FICA, and FUTA inputs", status: "Review", due: "Every payroll" },
      { id: "us-w2", label: "W-2 record readiness", detail: "Employee wage and tax statement fields", status: "Ready", due: "Annual" },
      { id: "us-eeo", label: "Equal employment records", detail: "Protected workflow and retention controls", status: "Ready", due: "Always on" },
    ],
    "Federal plus state configuration, benefits vocabulary, and accessible EEO workflows",
  ),
];

export const COUNTRY_BY_ID = new Map(COUNTRY_OPERATING_MODELS.map((item) => [item.id, item]));

export const getCountryWorkspace = (id) => COUNTRY_BY_ID.get(id) || COUNTRY_BY_ID.get(DEFAULT_COUNTRY_ID);

export const readStoredCountryId = () => {
  if (typeof window === "undefined") return DEFAULT_COUNTRY_ID;
  return getCountryWorkspace(localStorage.getItem(COUNTRY_WORKSPACE_STORAGE_KEY)).id;
};

export const GLOBAL_FOOTPRINT = [
  { countryId: "india", label: "India", headcount: 324, delta: "+18", health: 96 },
  { countryId: "china", label: "China", headcount: 210, delta: "+7", health: 87 },
  { countryId: "nigeria", label: "Nigeria", headcount: 186, delta: "+24", health: 89 },
  { countryId: "kenya", label: "Kenya", headcount: 142, delta: "+12", health: 93 },
  { countryId: "united_states", label: "United States", headcount: 126, delta: "+5", health: 88 },
  { countryId: "south_africa", label: "South Africa", headcount: 118, delta: "+9", health: 94 },
  { countryId: "uae", label: "UAE", headcount: 96, delta: "+14", health: 91 },
  { countryId: "singapore", label: "Singapore", headcount: 84, delta: "+6", health: 97 },
  { countryId: "united_kingdom", label: "United Kingdom", headcount: 74, delta: "+3", health: 95 },
];


import { Alert, Box, Button, Card, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, MenuItem, Stack, Step, StepLabel, Stepper, TextField, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import PersonAddAltRoundedIcon from "@mui/icons-material/PersonAddAltRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DEPARTMENTS, DESIGNATIONS, EMPLOYEES } from "../../../api/standaloneData";
import PageHeader from "../components/PageHeader";
import { SectionCard } from "../components/PeopleOSUI";

const steps = ["Basics", "Work", "Reporting", "Compensation", "Documents", "Access", "Onboarding", "Review"];
const DRAFT_KEY = "scriza-add-employee-draft-v1";
const initialForm = { firstName: "", lastName: "", workEmail: "", phoneNumber: "", dateOfBirth: "", gender: "", employeeId: `NS-${1025}`, joiningDate: "", departmentId: "", designationId: "", employmentType: "Full Time", workLocation: "Bengaluru", branch: "Bengaluru HQ", managerId: "", salary: "", payFrequency: "Monthly", probationMonths: "3", inviteToPortal: true, assignBuddy: true, buddyId: "usr-1002", requireNda: true, requireIdentity: true, equipment: "MacBook Pro", welcomeMessage: "Welcome to Northstar! We are excited to have you join the team." };

const readDraft = () => {
  try { return { ...initialForm, ...JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}") }; } catch { return initialForm; }
};

const Field = ({ label, name, form, setForm, ...props }) => <TextField fullWidth size="small" label={label} name={name} value={form[name]} onChange={(event) => setForm((previous) => ({ ...previous, [name]: event.target.value }))} {...props} />;

export default function AddEmployeeWizard() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [form, setForm] = useState(readDraft);
  const [saved, setSaved] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const designations = useMemo(() => DESIGNATIONS.filter((item) => !form.departmentId || item.departmentId === form.departmentId), [form.departmentId]);
  const selectedDepartment = DEPARTMENTS.find((item) => item.departmentId === form.departmentId);
  const selectedDesignation = DESIGNATIONS.find((item) => item.designationId === form.designationId);
  const selectedManager = EMPLOYEES.find((item) => item.userId === form.managerId);

  const validate = () => {
    if (activeStep === 0 && (!form.firstName || !form.lastName || !form.workEmail)) return "Add the employee's name and work email to continue.";
    if (activeStep === 1 && (!form.employeeId || !form.joiningDate || !form.departmentId || !form.designationId)) return "Employee ID, joining date, department, and designation are required.";
    if (activeStep === 2 && !form.managerId) return "Choose a reporting manager to continue.";
    if (activeStep === 3 && (!form.salary || Number(form.salary) <= 0)) return "Enter a valid monthly gross salary.";
    return "";
  };
  const next = () => { const message = validate(); if (message) { setError(message); return; } setError(""); setActiveStep((step) => Math.min(steps.length - 1, step + 1)); };
  const back = () => { setError(""); setActiveStep((step) => Math.max(0, step - 1)); };
  const saveDraft = () => { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)); setSaved(true); window.setTimeout(() => setSaved(false), 1800); };
  const submit = () => { localStorage.removeItem(DRAFT_KEY); setCompleted(true); };

  const stepContent = [
    <Box key="basics" display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(2, 1fr)" }} gap={2}>
      <Field required label="First name" name="firstName" form={form} setForm={setForm} /><Field required label="Last name" name="lastName" form={form} setForm={setForm} /><Field required type="email" label="Work email" name="workEmail" form={form} setForm={setForm} /><Field label="Phone number" name="phoneNumber" form={form} setForm={setForm} /><Field type="date" label="Date of birth" name="dateOfBirth" form={form} setForm={setForm} InputLabelProps={{ shrink: true }} /><Field select label="Gender" name="gender" form={form} setForm={setForm}><MenuItem value="Female">Female</MenuItem><MenuItem value="Male">Male</MenuItem><MenuItem value="Non-binary">Non-binary</MenuItem><MenuItem value="Prefer not to say">Prefer not to say</MenuItem></Field>
    </Box>,
    <Box key="work" display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(2, 1fr)" }} gap={2}>
      <Field required label="Employee ID" name="employeeId" form={form} setForm={setForm} /><Field required type="date" label="Joining date" name="joiningDate" form={form} setForm={setForm} InputLabelProps={{ shrink: true }} /><Field required select label="Department" name="departmentId" form={form} setForm={(updater) => setForm((previous) => ({ ...updater(previous), designationId: "" }))}>{DEPARTMENTS.map((item) => <MenuItem key={item.departmentId} value={item.departmentId}>{item.department}</MenuItem>)}</Field><Field required select label="Designation" name="designationId" form={form} setForm={setForm}>{designations.map((item) => <MenuItem key={item.designationId} value={item.designationId}>{item.designation}</MenuItem>)}</Field><Field select label="Employment type" name="employmentType" form={form} setForm={setForm}>{["Full Time", "Part Time", "Contract", "Intern"].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</Field><Field select label="Work location" name="workLocation" form={form} setForm={setForm}>{["Bengaluru", "Hybrid", "Remote", "Mumbai"].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</Field>
    </Box>,
    <Box key="reporting" display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(2, 1fr)" }} gap={2}>
      <Field required select label="Reporting manager" name="managerId" form={form} setForm={setForm}>{EMPLOYEES.filter((item) => !form.departmentId || item.departmentId === form.departmentId).map((item) => <MenuItem key={item.userId} value={item.userId}>{item.name} · {item.designation}</MenuItem>)}</Field><Field select label="Probation period" name="probationMonths" form={form} setForm={setForm}>{["0", "3", "6"].map((item) => <MenuItem key={item} value={item}>{item === "0" ? "No probation" : `${item} months`}</MenuItem>)}</Field><Box gridColumn={{ md: "1 / -1" }} sx={{ p: 2, borderRadius: 2.5, bgcolor: "action.hover" }}><Typography fontWeight={750}>Suggested reporting line</Typography><Typography variant="body2" color="text.secondary" mt={0.5}>{selectedManager ? `${selectedManager.name} currently leads ${selectedManager.department}. This keeps the new employee within the selected department hierarchy.` : "Select a manager to preview the reporting line."}</Typography></Box>
    </Box>,
    <Box key="compensation" display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(2, 1fr)" }} gap={2}>
      <Field required type="number" label="Monthly gross salary (₹)" name="salary" form={form} setForm={setForm} /><Field select label="Pay frequency" name="payFrequency" form={form} setForm={setForm}><MenuItem value="Monthly">Monthly</MenuItem><MenuItem value="Biweekly">Biweekly</MenuItem></Field><Box gridColumn={{ md: "1 / -1" }} sx={{ p: 2, borderRadius: 2.5, bgcolor: "primary.50", border: "1px solid", borderColor: "primary.100" }}><Stack direction="row" spacing={1}><AutoAwesomeRoundedIcon color="primary" /><Box><Typography fontWeight={750}>Compensation check</Typography><Typography variant="body2" color="text.secondary" mt={0.4}>{form.salary ? `₹${Number(form.salary).toLocaleString("en-IN")} per month is ready for authorized review. Final payroll components can be configured after onboarding.` : "Enter compensation to compare it with the selected role band."}</Typography></Box></Stack></Box>
    </Box>,
    <Stack key="documents" spacing={1.25}><Typography fontWeight={750}>Required documents</Typography><FormControlLabel control={<Checkbox checked={form.requireIdentity} onChange={(event) => setForm((previous) => ({ ...previous, requireIdentity: event.target.checked }))} />} label="Identity and address verification" /><FormControlLabel control={<Checkbox checked={form.requireNda} onChange={(event) => setForm((previous) => ({ ...previous, requireNda: event.target.checked }))} />} label="Employment NDA" /><Alert severity="info">Document requests will be included in the employee invitation. This demo does not upload real documents.</Alert></Stack>,
    <Stack key="access" spacing={1.5}><Typography fontWeight={750}>Account and workplace access</Typography><FormControlLabel control={<Checkbox checked={form.inviteToPortal} onChange={(event) => setForm((previous) => ({ ...previous, inviteToPortal: event.target.checked }))} />} label="Invite employee to the self-service portal" /><Field select label="Equipment request" name="equipment" form={form} setForm={setForm}><MenuItem value="MacBook Pro">MacBook Pro</MenuItem><MenuItem value="Windows Laptop">Windows laptop</MenuItem><MenuItem value="No equipment">No equipment required</MenuItem></Field><Alert severity="warning">Access is staged for review. No credentials or external services are provisioned by this frontend demo.</Alert></Stack>,
    <Stack key="onboarding" spacing={2}><FormControlLabel control={<Checkbox checked={form.assignBuddy} onChange={(event) => setForm((previous) => ({ ...previous, assignBuddy: event.target.checked }))} />} label="Assign an onboarding buddy" />{form.assignBuddy && <Field select label="Onboarding buddy" name="buddyId" form={form} setForm={setForm}>{EMPLOYEES.slice(0, 10).map((item) => <MenuItem key={item.userId} value={item.userId}>{item.name} · {item.department}</MenuItem>)}</Field>}<Field multiline minRows={4} label="Welcome message" name="welcomeMessage" form={form} setForm={setForm} /><Alert severity="success">The standard Northstar onboarding workflow includes eight checkpoints across People, IT, payroll, manager, and buddy tasks.</Alert></Stack>,
    <Box key="review"><Alert severity="info" icon={<AutoAwesomeRoundedIcon />} sx={{ mb: 2 }}>Scriza AI checked the draft for completeness. All required information is present. Please review before creating the employee.</Alert><Box display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(2, 1fr)" }} gap={1.5}>{[["Employee", `${form.firstName} ${form.lastName}`], ["Work email", form.workEmail], ["Employee ID", form.employeeId], ["Joining date", form.joiningDate ? new Date(form.joiningDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "—"], ["Role", selectedDesignation?.designation || "—"], ["Department", selectedDepartment?.department || "—"], ["Manager", selectedManager?.name || "—"], ["Monthly gross", form.salary ? `₹${Number(form.salary).toLocaleString("en-IN")}` : "—"], ["Portal invitation", form.inviteToPortal ? "Send on creation" : "Not requested"], ["Onboarding buddy", form.assignBuddy ? EMPLOYEES.find((item) => item.userId === form.buddyId)?.name : "Not assigned"]].map(([label, value]) => <Box key={label} p={1.5} border="1px solid" borderColor="divider" borderRadius={2}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography fontWeight={720} mt={0.3}>{value}</Typography></Box>)}</Box></Box>,
  ];

  return (
    <Box maxWidth={1200} mx="auto">
      <PageHeader eyebrow="People · Onboarding" title="Add employee" subtitle="A guided, reviewable flow from employee details to a ready-to-run onboarding plan." />
      <Card variant="outlined" sx={{ p: { xs: 1.5, md: 2.5 }, borderRadius: 3, mb: 2.5, overflowX: "auto" }}><Stepper activeStep={activeStep} alternativeLabel sx={{ minWidth: 760 }}>{steps.map((label) => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}</Stepper></Card>
      <SectionCard title={steps[activeStep]} subtitle={`Step ${activeStep + 1} of ${steps.length}`}>
        <Box p={{ xs: 2, md: 3 }} minHeight={300}>{error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}{stepContent[activeStep]}</Box>
        <Stack direction={{ xs: "column-reverse", sm: "row" }} justifyContent="space-between" spacing={1.5} p={2.5} borderTop="1px solid" borderColor="divider">
          <Stack direction="row" spacing={1}><Button startIcon={<ArrowBackRoundedIcon />} disabled={activeStep === 0} onClick={back} sx={{ textTransform: "none" }}>Back</Button><Button startIcon={<SaveOutlinedIcon />} onClick={saveDraft} sx={{ textTransform: "none" }}>{saved ? "Draft saved" : "Save draft"}</Button></Stack>
          {activeStep < steps.length - 1 ? <Button variant="contained" endIcon={<ArrowForwardRoundedIcon />} onClick={next} sx={{ textTransform: "none" }}>Continue</Button> : <Button variant="contained" startIcon={<PersonAddAltRoundedIcon />} onClick={submit} sx={{ textTransform: "none" }}>Create employee & invitation</Button>}
        </Stack>
      </SectionCard>
      <Dialog open={completed} maxWidth="xs" fullWidth><DialogTitle textAlign="center"><CheckCircleRoundedIcon color="success" sx={{ fontSize: 52 }} /><Typography variant="h5" fontWeight={800} mt={1}>Employee created</Typography></DialogTitle><DialogContent><Typography color="text.secondary" textAlign="center">{form.firstName} {form.lastName} has been added to the Northstar demo organization. The onboarding workflow and portal invitation are ready.</Typography><Stack direction="row" justifyContent="center" spacing={1} mt={2}><Chip label="8 onboarding tasks" color="primary" variant="outlined" /><Chip label="Invitation ready" color="success" variant="outlined" /></Stack></DialogContent><DialogActions sx={{ p: 2.5, justifyContent: "center" }}><Button variant="contained" onClick={() => navigate("/employees")}>Return to people directory</Button></DialogActions></Dialog>
    </Box>
  );
}


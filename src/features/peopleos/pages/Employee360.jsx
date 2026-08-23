import { Avatar, Box, Button, Chip, CircularProgress, Divider, List, ListItem, ListItemText, Stack, Tab, Tabs, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import WorkRoundedIcon from "@mui/icons-material/WorkRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import AccountTreeRoundedIcon from "@mui/icons-material/AccountTreeRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { MetricCard, SectionCard, StatusBadge } from "../components/PeopleOSUI";
import { peopleOSService } from "../services/peopleos.service";
import { usePeopleOS } from "../context/usePeopleOS";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);

export default function Employee360() {
  const { id } = useParams();
  const { openAI } = usePeopleOS();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState(0);
  useEffect(() => { let active = true; peopleOSService.getEmployee360(id).then((response) => active && setData(response)); return () => { active = false; }; }, [id]);
  if (!data) return <Box minHeight="55vh" display="grid" sx={{ placeItems: "center" }}><CircularProgress /></Box>;
  const { employee, manager, reportees, leave, payroll, appraisals, documents, leaveRequests, timeline } = data;
  const tenureMonths = Math.max(1, Math.floor((Date.now() - new Date(employee.joiningDate).getTime()) / (30.4 * 86400000)));

  return (
    <Box maxWidth={1400} mx="auto">
      <PageHeader eyebrow="Employee 360" title={employee.name} subtitle="A complete, role-aware view of the employee journey." aiPrompt={`Summarize ${employee.name}'s profile and recommend the next manager action`} action={<Button variant="contained" startIcon={<AutoAwesomeRoundedIcon />} onClick={() => openAI({ employeeName: employee.name, prompt: `Prepare a people summary for ${employee.name}` })} sx={{ textTransform: "none", borderRadius: 2.5 }}>Prepare AI brief</Button>} />
      <SectionCard>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5} p={2.75} alignItems={{ sm: "center" }}>
          <Avatar src={employee.image} alt={employee.name} sx={{ width: 82, height: 82, bgcolor: "primary.100", color: "primary.main", fontSize: 28 }}>{employee.firstName?.[0]}{employee.lastName?.[0]}</Avatar>
          <Box flex={1}><Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap><Typography variant="h5" fontWeight={800}>{employee.name}</Typography><StatusBadge value={employee.status} /></Stack><Typography color="text.secondary" mt={0.5}>{employee.designation} · {employee.department}</Typography><Stack direction="row" spacing={2} mt={1.5} flexWrap="wrap" useFlexGap color="text.secondary"><Stack direction="row" spacing={0.6}><EmailRoundedIcon fontSize="small" /><Typography variant="body2">{employee.email}</Typography></Stack><Stack direction="row" spacing={0.6}><BusinessRoundedIcon fontSize="small" /><Typography variant="body2">{employee.branch}</Typography></Stack><Stack direction="row" spacing={0.6}><AccountTreeRoundedIcon fontSize="small" /><Typography variant="body2">Reports to {manager?.name || employee.reportingManagerName}</Typography></Stack></Stack></Box>
          <Box textAlign={{ sm: "right" }}><Typography variant="caption" color="text.secondary">Employee ID</Typography><Typography fontWeight={750}>{employee.employeeId}</Typography><Typography variant="caption" color="text.secondary" mt={1} display="block">Employment</Typography><Typography fontWeight={750}>{employee.employmentType}</Typography></Box>
        </Stack>
      </SectionCard>

      <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={2} mt={2.5}>
        <MetricCard label="Tenure" value={`${Math.floor(tenureMonths / 12)}y ${tenureMonths % 12}m`} trend={`Joined ${new Date(employee.joiningDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`} tone="primary" icon={<WorkRoundedIcon />} />
        <MetricCard label="Leave balance" value={`${leave?.remaining || 0} days`} trend={`${leave?.used || 0} days used this year`} tone="success" icon={<CalendarMonthRoundedIcon />} />
        <MetricCard label="Latest net pay" value={money(payroll?.netSalary)} trend={`${payroll?.month} payroll processed`} tone="info" icon={<PaymentsRoundedIcon />} />
        <MetricCard label="Direct reports" value={String(reportees.length)} trend={reportees.length ? "Active team members" : "Individual contributor"} tone="warning" icon={<AccountTreeRoundedIcon />} />
      </Box>

      <SectionCard sx={{ mt: 2.5 }}>
        <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" scrollButtons="auto" sx={{ px: 2 }}><Tab label="Overview" /><Tab label={`Timeline (${timeline.length})`} /><Tab label={`Documents (${documents.length})`} /><Tab label="Compensation" /></Tabs><Divider />
        {tab === 0 && <Box display="grid" gridTemplateColumns={{ xs: "1fr", lg: "repeat(2, 1fr)" }} gap={3} p={2.75}><Box><Typography fontWeight={780} mb={1.5}>Current work profile</Typography>{[["Department", employee.department], ["Designation", employee.designation], ["Work location", employee.workLocation], ["Reporting manager", manager?.name || employee.reportingManagerName], ["Employment type", employee.employmentType]].map(([label, value]) => <Stack key={label} direction="row" justifyContent="space-between" py={1.1} borderBottom="1px solid" borderColor="divider"><Typography variant="body2" color="text.secondary">{label}</Typography><Typography variant="body2" fontWeight={700}>{value}</Typography></Stack>)}</Box><Box><Typography fontWeight={780} mb={1.5}>Recent people activity</Typography><List disablePadding>{leaveRequests.slice(0, 2).map((item) => <ListItem key={item.leaveRequestId} disableGutters><ListItemText primary={`${item.leaveType} · ${item.totalDays} days`} secondary={`Starts ${new Date(item.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`} /><StatusBadge value={item.status[0].toUpperCase() + item.status.slice(1)} /></ListItem>)}{appraisals.slice(0, 1).map((item) => <ListItem key={item.appraisalId} disableGutters><ListItemText primary="Performance review" secondary={item.notes} /><StatusBadge value={item.status} /></ListItem>)}</List></Box></Box>}
        {tab === 1 && <List sx={{ px: 2.75, py: 2 }}>{timeline.map((item, index) => <ListItem key={item.id} alignItems="flex-start" sx={{ pl: 3, borderLeft: "2px solid", borderColor: index === 0 ? "primary.main" : "divider", ml: 1, py: 1.5 }}><ListItemText primary={item.title} secondary={`${new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · ${item.detail}`} primaryTypographyProps={{ fontWeight: 750 }} /></ListItem>)}</List>}
        {tab === 2 && <List sx={{ px: 2.75 }}>{documents.map((item) => <ListItem key={item.documentId} divider><ListItemText primary={item.documentName} secondary={`Uploaded ${new Date(item.uploadDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`} /><StatusBadge value={item.status} /></ListItem>)}</List>}
        {tab === 3 && <Box p={2.75} maxWidth={620}>{[["Monthly gross pay", money(payroll?.grossSalary)], ["Total deductions", money(payroll?.totalDeductions)], ["Net pay", money(payroll?.netSalary)], ["Payment status", payroll?.status]].map(([label, value]) => <Stack key={label} direction="row" justifyContent="space-between" py={1.4} borderBottom="1px solid" borderColor="divider"><Typography color="text.secondary">{label}</Typography><Typography fontWeight={750}>{value}</Typography></Stack>)}<Typography variant="caption" color="text.secondary" display="block" mt={2}>Sensitive compensation data is shown only to authorized demo personas.</Typography></Box>}
      </SectionCard>
    </Box>
  );
}

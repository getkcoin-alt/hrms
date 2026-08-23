import { Box, Button, Card, Chip, Stack, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import WorkHistoryRoundedIcon from "@mui/icons-material/WorkHistoryRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import PageHeader from "../components/PageHeader";
import { SectionCard } from "../components/PeopleOSUI";
import { usePeopleOS } from "../context/usePeopleOS";

const starters = [
  { title: "Understand my organization", prompt: "Which teams need attention and why?", icon: GroupsRoundedIcon, description: "Headcount, manager load, availability, and people risk." },
  { title: "Explain workforce cost", prompt: "Explain this month's payroll and workforce cost changes", icon: PaymentsRoundedIcon, description: "Payroll movement, exceptions, and cost drivers." },
  { title: "Plan people operations", prompt: "What are the most important people operations tasks this week?", icon: WorkHistoryRoundedIcon, description: "Approvals, onboarding, policies, and upcoming deadlines." },
  { title: "Find performance signals", prompt: "Summarize performance signals and overdue check-ins", icon: InsightsRoundedIcon, description: "Goals, feedback, check-ins, and suggested follow-ups." },
];

export default function ScrizaAIWorkspace() {
  const { openAI } = usePeopleOS();
  return (
    <Box maxWidth={1280} mx="auto">
      <PageHeader eyebrow="People intelligence" title="Scriza AI" subtitle="Ask questions across your people data, understand why something changed, and review suggested actions before anything happens." />
      <Card sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, color: "common.white", background: "linear-gradient(135deg, #4732c8 0%, #725ee9 52%, #2563eb 115%)", boxShadow: "0 22px 60px rgba(71,50,200,.24)" }}>
        <Chip icon={<AutoAwesomeRoundedIcon />} label="AI-first, human-controlled" sx={{ bgcolor: "rgba(255,255,255,.15)", color: "white", fontWeight: 750, "& .MuiChip-icon": { color: "white" } }} />
        <Typography variant="h3" fontWeight={800} mt={2} maxWidth={750} sx={{ letterSpacing: "-.045em" }}>Turn people data into clear decisions.</Typography>
        <Typography mt={1.5} maxWidth={680} sx={{ color: "rgba(255,255,255,.8)", lineHeight: 1.7 }}>Scriza AI works in the context of your role and the page you are viewing. It explains its sources and never applies a people decision without review.</Typography>
        <Button variant="contained" size="large" startIcon={<AutoAwesomeRoundedIcon />} onClick={() => openAI({ prompt: "Give me an executive summary of Northstar's people operations" })} sx={{ mt: 3, bgcolor: "white", color: "primary.dark", textTransform: "none", fontWeight: 800, borderRadius: 2.5, "&:hover": { bgcolor: "grey.100" } }}>Start a conversation</Button>
      </Card>
      <Typography variant="h5" fontWeight={780} mt={4} mb={2}>Start with a business question</Typography>
      <Box display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(2, 1fr)" }} gap={2}>{starters.map((item) => { const Icon = item.icon; return <Card key={item.title} variant="outlined" onClick={() => openAI({ prompt: item.prompt, pageTitle: "Scriza AI" })} sx={{ p: 2.5, borderRadius: 3, cursor: "pointer", transition: "all .2s", "&:hover": { transform: "translateY(-2px)", borderColor: "primary.main", boxShadow: "0 10px 30px rgba(25,33,61,.08)" } }}><Stack direction="row" spacing={2}><Box sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: 2.5, bgcolor: "primary.50", color: "primary.main", display: "grid", placeItems: "center" }}><Icon /></Box><Box flex={1}><Typography fontWeight={760}>{item.title}</Typography><Typography variant="body2" color="text.secondary" mt={0.45}>{item.description}</Typography><Stack direction="row" alignItems="center" spacing={0.5} color="primary.main" mt={1.5}><Typography variant="body2" fontWeight={700}>Ask this question</Typography><ArrowForwardRoundedIcon fontSize="small" /></Stack></Box></Stack></Card>; })}</Box>
      <SectionCard title="Trust and control" subtitle="Built for sensitive people decisions" sx={{ mt: 3 }}><Box display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(3, 1fr)" }} gap={2} p={2.5}>{[["Clear context", "Every answer identifies the people-data areas it reviewed."], ["Human confirmation", "Recommendations stay suggestions until an authorized person confirms."], ["Role-aware access", "Each persona only sees results appropriate to their workspace."]].map(([title, body]) => <Box key={title}><Typography fontWeight={750}>{title}</Typography><Typography variant="body2" color="text.secondary" mt={0.5}>{body}</Typography></Box>)}</Box></SectionCard>
    </Box>
  );
}

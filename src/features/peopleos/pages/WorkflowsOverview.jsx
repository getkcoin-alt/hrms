import { Avatar, Box, Button, Card, Chip, LinearProgress, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import PersonAddAltRoundedIcon from "@mui/icons-material/PersonAddAltRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import ReviewsRoundedIcon from "@mui/icons-material/ReviewsRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import PageHeader from "../components/PageHeader";
import { WORKFLOW_TEMPLATES } from "../data/peopleosMockData";

const icons = { person: PersonAddAltRoundedIcon, calendar: CalendarMonthRoundedIcon, review: ReviewsRoundedIcon, exit: LogoutRoundedIcon };

export default function WorkflowsOverview() {
  return (
    <Box maxWidth={1400} mx="auto">
      <PageHeader eyebrow="People automation" title="Workflows" subtitle="Repeatable people processes with clear owners, checkpoints, and human approval." aiPrompt="Which active workflows need attention?" action={<Button variant="contained" startIcon={<AddRoundedIcon />} sx={{ textTransform: "none", borderRadius: 2.5 }}>Create workflow</Button>} />
      <Stack direction="row" spacing={1} mb={2.5} flexWrap="wrap" useFlexGap><Chip label="4 templates" color="primary" /><Chip label="14 active runs" variant="outlined" /><Chip label="96% on time" color="success" variant="outlined" /></Stack>
      <Box display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(2, 1fr)" }} gap={2.25}>{WORKFLOW_TEMPLATES.map((item) => { const Icon = icons[item.icon]; return (
        <Card key={item.id} variant="outlined" sx={{ p: 2.5, borderRadius: 3.5, boxShadow: "0 8px 30px rgba(25,33,61,.04)" }}>
          <Stack direction="row" alignItems="flex-start" spacing={2}><Avatar variant="rounded" sx={{ bgcolor: "primary.50", color: "primary.main", width: 48, height: 48 }}><Icon /></Avatar><Box flex={1}><Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}><Typography variant="h6" fontWeight={770}>{item.name}</Typography><Chip label={`${item.active} active`} size="small" color={item.active > 0 ? "success" : "default"} variant="outlined" /></Stack><Typography variant="body2" color="text.secondary" mt={0.6} sx={{ lineHeight: 1.6 }}>{item.description}</Typography></Box></Stack>
          <Box mt={2.5}><Stack direction="row" justifyContent="space-between" mb={0.75}><Typography variant="caption" color="text.secondary">{item.steps} automated checkpoints</Typography><Typography variant="caption" fontWeight={700}>{item.owner}</Typography></Stack><LinearProgress variant="determinate" value={item.active ? 72 + item.active : 0} sx={{ height: 6, borderRadius: 6 }} /></Box>
          <Stack direction="row" spacing={1} mt={2.25}><Button size="small" variant="contained" startIcon={<PlayArrowRoundedIcon />} sx={{ textTransform: "none" }}>Start workflow</Button><Button size="small" sx={{ textTransform: "none" }}>View runs</Button></Stack>
        </Card>
      ); })}</Box>
    </Box>
  );
}


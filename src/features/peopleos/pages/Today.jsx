import { Avatar, Box, Button, Chip, CircularProgress, Divider, List, ListItem, ListItemAvatar, ListItemText, Stack, Typography } from "@mui/material";
import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import WorkRoundedIcon from "@mui/icons-material/WorkRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CampaignRoundedIcon from "@mui/icons-material/CampaignRounded";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import PageHeader from "../components/PageHeader";
import AIActionCard from "../components/AIActionCard";
import { MetricCard, SectionCard, StatusBadge } from "../components/PeopleOSUI";
import { HOME_UPDATES } from "../data/peopleosMockData";
import { peopleOSService } from "../services/peopleos.service";
import { usePeopleOS } from "../context/usePeopleOS";

const metricIcons = [<GroupsRoundedIcon key="people" />, <CalendarMonthRoundedIcon key="calendar" />, <WorkRoundedIcon key="work" />, <AssignmentTurnedInRoundedIcon key="tasks" />];
const formatDue = (value) => {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return `Today, ${date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
};

export default function Today() {
  const navigate = useNavigate();
  const { demoPersona } = useAuth();
  const { workState } = usePeopleOS();
  const persona = demoPersona?.key || "employee";
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    setData(null);
    peopleOSService.getToday(persona).then((response) => active && setData(response));
    return () => { active = false; };
  }, [persona]);

  if (!data) return <Box minHeight="55vh" display="grid" sx={{ placeItems: "center" }}><CircularProgress /></Box>;

  const tasks = data.tasks.map((item) => ({ ...item, status: workState[item.id] || item.status })).filter((item) => item.status !== "Completed").slice(0, 4);

  return (
    <Box maxWidth={1500} mx="auto">
      <PageHeader eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} aiPrompt="Summarize my priorities for today" action={<Button variant="contained" onClick={() => navigate("/my-work")} startIcon={<AssignmentTurnedInRoundedIcon />} sx={{ borderRadius: 2.5, textTransform: "none", fontWeight: 750 }}>Open My Work</Button>} />

      <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" }} gap={2}>
        {data.metrics.map((item, index) => <MetricCard key={item.label} {...item} icon={metricIcons[index]} />)}
      </Box>

      <Box mt={3} display="grid" gridTemplateColumns={{ xs: "1fr", lg: "minmax(0, 1.35fr) minmax(320px, .65fr)" }} gap={2.5}>
        <SectionCard title="What needs your attention" subtitle="Prioritized across approvals, requests, and follow-ups" action={<Button endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate("/my-work")} sx={{ textTransform: "none" }}>View all</Button>}>
          {tasks.length ? <List disablePadding>{tasks.map((item, index) => (
            <Box key={item.id}><ListItem sx={{ px: 2.5, py: 1.55 }} secondaryAction={<StatusBadge value={item.priority} />}>
              <ListItemAvatar><Avatar variant="rounded" sx={{ bgcolor: "primary.50", color: "primary.main" }}><AssignmentTurnedInRoundedIcon /></Avatar></ListItemAvatar>
              <ListItemText primary={item.title} secondary={`${item.description} · ${formatDue(item.dueAt)}`} primaryTypographyProps={{ fontWeight: 720 }} secondaryTypographyProps={{ mt: 0.35 }} />
            </ListItem>{index < tasks.length - 1 && <Divider component="li" />}</Box>
          ))}</List> : <Box textAlign="center" py={5}><Typography fontWeight={700}>You are all caught up</Typography><Typography variant="body2" color="text.secondary">No outstanding work needs attention.</Typography></Box>}
        </SectionCard>

        <SectionCard title="Around Northstar" subtitle="The latest company updates">
          <List disablePadding>{HOME_UPDATES.announcements.slice(0, 2).map((item) => (
            <ListItem key={item.announcementId} alignItems="flex-start" sx={{ px: 2.5, py: 1.4 }}>
              <ListItemAvatar><Avatar sx={{ bgcolor: "secondary.50", color: "secondary.main", width: 36, height: 36 }}><CampaignRoundedIcon fontSize="small" /></Avatar></ListItemAvatar>
              <ListItemText primary={item.title} secondary={item.description} primaryTypographyProps={{ fontWeight: 700 }} secondaryTypographyProps={{ sx: { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" } }} />
            </ListItem>
          ))}</List>
          <Divider />
          <Stack direction="row" alignItems="center" spacing={1.5} px={2.5} py={1.6}><CalendarMonthRoundedIcon color="primary" /><Box flex={1}><Typography variant="body2" fontWeight={700}>{HOME_UPDATES.holidays[0].name}</Typography><Typography variant="caption" color="text.secondary">{new Date(HOME_UPDATES.holidays[0].date).toLocaleDateString("en-IN", { day: "numeric", month: "long" })} · Company holiday</Typography></Box><Chip label="Upcoming" size="small" /></Stack>
        </SectionCard>
      </Box>

      <Stack direction="row" alignItems="center" spacing={1} mt={4} mb={1.5}><Typography variant="h5" fontWeight={780}>Scriza AI recommendations</Typography><Chip label="Human review required" size="small" variant="outlined" /></Stack>
      <Typography color="text.secondary" mb={2}>Proactive insights from your people data. Nothing is changed without confirmation.</Typography>
      <Box display="grid" gridTemplateColumns={{ xs: "1fr", lg: "repeat(2, 1fr)" }} gap={2}>{data.actions.map((item) => <AIActionCard key={item.id} item={item} />)}</Box>
    </Box>
  );
}

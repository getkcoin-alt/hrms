import {
  Avatar,
  Box,
  Button,
  ButtonBase,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import HubRoundedIcon from "@mui/icons-material/HubRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import AIActionCard from "../components/AIActionCard";
import { StatusBadge } from "../components/PeopleOSUI";
import { usePeopleOS } from "../context/usePeopleOS";
import { CAPABILITY_CATALOG, COMMUNITY_POSTS, GLOBAL_SIGNALS, resolveCapabilityPath } from "../data/globalProductData";
import { GLOBAL_FOOTPRINT } from "../data/countryOperatingModels";
import { SCRIZA_TOKENS } from "../design/scrizaTokens";
import { peopleOSService } from "../services/peopleos.service";

const formatDue = (value, locale) => {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return `Today, ${date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}`;
  return date.toLocaleDateString(locale, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
};

function HeroMetric({ item }) {
  return (
    <Box sx={{ p: { xs: 1.6, md: 1.9 }, borderRadius: 3, bgcolor: "rgba(255,255,255,.075)", border: "1px solid rgba(255,255,255,.09)" }}>
      <Typography variant="caption" color="rgba(255,255,255,.55)" fontWeight={650}>{item.label}</Typography>
      <Typography variant="h5" color="white" fontWeight={850} mt={0.5}>{item.value}</Typography>
      <Typography variant="caption" color="rgba(255,255,255,.62)" display="block" mt={0.35}>{item.trend}</Typography>
    </Box>
  );
}

function PriorityItem({ item, locale, last }) {
  return (
    <>
      <ButtonBase sx={{ width: "100%", px: { xs: 2, md: 2.5 }, py: 1.55, textAlign: "left", display: "block" }}>
        <Stack direction="row" alignItems="center" spacing={1.4}>
          <Avatar variant="rounded" sx={{ width: 39, height: 39, bgcolor: "#F1EFFF", color: SCRIZA_TOKENS.purple, borderRadius: 2.5 }}><AssignmentTurnedInRoundedIcon fontSize="small" /></Avatar>
          <Box flex={1} minWidth={0}><Typography variant="body2" fontWeight={790} noWrap>{item.title}</Typography><Typography variant="caption" color="text.secondary" noWrap display="block">{item.description} · {formatDue(item.dueAt, locale)}</Typography></Box>
          <StatusBadge value={item.priority} />
        </Stack>
      </ButtonBase>
      {!last && <Divider />}
    </>
  );
}

function AppShortcut({ item, persona, onOpen }) {
  return (
    <ButtonBase onClick={() => onOpen(resolveCapabilityPath(item, persona))} sx={{ display: "block", textAlign: "left", p: 1.8, borderRadius: 3.3, bgcolor: "white", border: `1px solid ${SCRIZA_TOKENS.border}`, transition: "all .2s ease", "&:hover": { transform: "translateY(-2px)", boxShadow: SCRIZA_TOKENS.shadows.soft } }}>
      <Stack direction="row" justifyContent="space-between"><Avatar variant="rounded" sx={{ bgcolor: "#EEEAFE", color: SCRIZA_TOKENS.purple, borderRadius: 2.5 }}><AppsRoundedIcon fontSize="small" /></Avatar><ArrowForwardRoundedIcon sx={{ fontSize: 18, color: "text.disabled" }} /></Stack>
      <Typography variant="body2" fontWeight={800} mt={1.5}>{item.name}</Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.5 }}>{item.description}</Typography>
    </ButtonBase>
  );
}

const countryFlags = { India: "🇮🇳", China: "🇨🇳", Nigeria: "🇳🇬", Kenya: "🇰🇪", "United States": "🇺🇸", "South Africa": "🇿🇦" };

export default function Today() {
  const navigate = useNavigate();
  const { demoPersona } = useAuth();
  const { workState, country, openAI } = usePeopleOS();
  const persona = demoPersona?.key || "employee";
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    setData(null);
    peopleOSService.getToday(persona).then((response) => active && setData(response));
    return () => { active = false; };
  }, [persona]);

  const shortcuts = useMemo(() => {
    const preferred = ["people-directory", "attendance", "leave", "payroll", "my-pay", "performance", "community", "country-os", "scriza-ai"];
    return CAPABILITY_CATALOG.filter((item) => item.roles.includes(persona) && preferred.includes(item.id)).slice(0, 6);
  }, [persona]);

  if (!data) return <Box minHeight="55vh" display="grid" sx={{ placeItems: "center" }}><CircularProgress /></Box>;

  const tasks = data.tasks.map((item) => ({ ...item, status: workState[item.id] || item.status })).filter((item) => item.status !== "Completed").slice(0, 4);
  const globalHeadcount = GLOBAL_FOOTPRINT.reduce((sum, item) => sum + item.headcount, 0);
  const latestPost = COMMUNITY_POSTS[0];

  return (
    <Box maxWidth={1540} mx="auto">
      <Box sx={{ position: "relative", overflow: "hidden", p: { xs: 2.4, sm: 3.2, lg: 4.3 }, borderRadius: SCRIZA_TOKENS.radii.xl, background: SCRIZA_TOKENS.gradients.hero, boxShadow: SCRIZA_TOKENS.shadows.lift }}>
        <Box sx={{ position: "absolute", width: 440, height: 440, borderRadius: "50%", background: "rgba(109,93,252,.18)", right: -140, top: -250 }} />
        <Stack direction={{ xs: "column", lg: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", lg: "flex-end" }} gap={3} position="relative">
          <Box maxWidth={820}>
            <Stack direction="row" gap={1} flexWrap="wrap"><Chip label={`${country.flag} ${country.country} workspace`} sx={{ bgcolor: "rgba(255,255,255,.1)", color: "white", fontWeight: 750 }} /><Chip icon={<VerifiedRoundedIcon />} label={`${country.readiness}% country ready`} sx={{ bgcolor: "rgba(221,248,236,.12)", color: "#BFF4DF", "& .MuiChip-icon": { color: "#BFF4DF" }, fontWeight: 750 }} /></Stack>
            <Typography variant="overline" display="block" mt={2.5} color="rgba(255,255,255,.52)" fontWeight={800}>{data.eyebrow}</Typography>
            <Typography variant="h2" color="white" fontWeight={880} sx={{ fontSize: { xs: 36, sm: 48, lg: 60 }, letterSpacing: "-.06em", lineHeight: 1.02 }}>{data.title}</Typography>
            <Typography color="rgba(255,255,255,.66)" mt={1.5} maxWidth={680} sx={{ lineHeight: 1.65 }}>{data.subtitle} Scriza is already speaking the language of work in {country.country}.</Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} gap={1.2} width={{ xs: "100%", lg: "auto" }}>
            <Button onClick={() => openAI({ prompt: "Summarize my priorities and country operating risks" })} variant="contained" startIcon={<AutoAwesomeRoundedIcon />} sx={{ bgcolor: "white", color: SCRIZA_TOKENS.ink, borderRadius: 3, textTransform: "none", fontWeight: 820, px: 2.2, py: 1.25, "&:hover": { bgcolor: "rgba(255,255,255,.88)" } }}>Ask Scriza</Button>
            <Button onClick={() => navigate("/my-work")} variant="outlined" sx={{ borderColor: "rgba(255,255,255,.22)", color: "white", borderRadius: 3, textTransform: "none", fontWeight: 800, px: 2.2, "&:hover": { borderColor: "white", bgcolor: "rgba(255,255,255,.06)" } }}>Open My Work</Button>
          </Stack>
        </Stack>
        <Box mt={4} display="grid" gridTemplateColumns={{ xs: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={1} position="relative">{data.metrics.map((item) => <HeroMetric key={item.label} item={item} />)}</Box>
      </Box>

      <Box mt={2.5} display="grid" gridTemplateColumns={{ xs: "1fr", lg: "minmax(0, 1.35fr) minmax(340px, .65fr)" }} gap={2.5} alignItems="stretch">
        <Box sx={{ borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: "white", border: `1px solid ${SCRIZA_TOKENS.border}`, overflow: "hidden" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" p={2.4}>
            <Box><Typography variant="overline" color="text.secondary" fontWeight={800}>Your attention</Typography><Typography variant="h5" fontWeight={850}>Decisions, in the right order</Typography></Box>
            <Button endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate("/my-work")} sx={{ textTransform: "none", fontWeight: 800 }}>View all</Button>
          </Stack>
          <Divider />
          {tasks.length ? tasks.map((item, index) => <PriorityItem key={item.id} item={item} locale={country.locale} last={index === tasks.length - 1} />) : <Box textAlign="center" py={6}><Typography fontWeight={800}>Everything is clear.</Typography><Typography variant="body2" color="text.secondary">No outstanding work needs attention.</Typography></Box>}
        </Box>

        <Box sx={{ p: 2.7, borderRadius: SCRIZA_TOKENS.radii.lg, background: SCRIZA_TOKENS.gradients.aura, border: `1px solid ${SCRIZA_TOKENS.border}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start"><Avatar variant="rounded" sx={{ bgcolor: "white", color: SCRIZA_TOKENS.purple, borderRadius: 2.7 }}><PublicRoundedIcon /></Avatar><Chip label="Country OS" sx={{ bgcolor: "rgba(255,255,255,.76)", fontWeight: 800 }} /></Stack>
          <Typography variant="h5" fontWeight={860} mt={2.2}>{country.flag} {country.country} is operational.</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.8} sx={{ lineHeight: 1.6 }}>{country.vocabulary.incomeTax}, {country.vocabulary.retirement}, and {country.vocabulary.agreement.toLowerCase()} workflows are in your local pack.</Typography>
          <LinearProgress variant="determinate" value={country.readiness} sx={{ mt: 2.4, height: 8, borderRadius: 8, bgcolor: "rgba(255,255,255,.8)" }} />
          <Stack direction="row" justifyContent="space-between" mt={0.8}><Typography variant="caption" fontWeight={750}>{country.readiness}% ready</Typography><Typography variant="caption" color="text.secondary">{country.compliance.filter((item) => item.status === "Review").length} review due</Typography></Stack>
          <Button endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 1.3, px: 0, textTransform: "none", fontWeight: 820 }}>Open Country OS</Button>
        </Box>
      </Box>

      <Box mt={4}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "flex-end" }} gap={1.5}>
          <Box><Typography variant="overline" color="text.secondary" fontWeight={800}>Your Scriza</Typography><Typography variant="h4" fontWeight={870} sx={{ letterSpacing: "-.04em" }}>Everything you need. Nothing hidden.</Typography></Box>
          <Button onClick={() => navigate("/apps")} endIcon={<AppsRoundedIcon />} sx={{ textTransform: "none", fontWeight: 820 }}>See all apps</Button>
        </Stack>
        <Box mt={2} display="grid" gridTemplateColumns={{ xs: "repeat(2, 1fr)", md: "repeat(3, 1fr)", xl: "repeat(6, 1fr)" }} gap={1.4}>{shortcuts.map((item) => <AppShortcut key={item.id} item={item} persona={persona} onOpen={navigate} />)}</Box>
      </Box>

      <Box mt={3.5} display="grid" gridTemplateColumns={{ xs: "1fr", lg: "repeat(3, 1fr)" }} gap={2}>
        <Box sx={{ p: 2.6, borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: SCRIZA_TOKENS.ink, color: "white" }}>
          <GroupsRoundedIcon sx={{ color: "#BEB6FF" }} />
          <Typography variant="overline" display="block" color="rgba(255,255,255,.48)" mt={1.4}>One global company</Typography>
          <Typography variant="h4" fontWeight={870}>{globalHeadcount.toLocaleString()} people</Typography>
          <Typography variant="body2" color="rgba(255,255,255,.58)" mt={0.8}>Across {GLOBAL_FOOTPRINT.length} living country workspaces.</Typography>
          <Stack direction="row" mt={2}>{GLOBAL_FOOTPRINT.slice(0, 6).map((item) => <Avatar key={item.countryId} sx={{ width: 34, height: 34, ml: -0.4, bgcolor: "rgba(255,255,255,.12)", border: "2px solid #0D0E12", fontSize: 16 }}>{countryFlags[item.label]}</Avatar>)}</Stack>
        </Box>
        <Box sx={{ p: 2.6, borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: "white", border: `1px solid ${SCRIZA_TOKENS.border}` }}>
          <HubRoundedIcon sx={{ color: SCRIZA_TOKENS.purple }} />
          <Typography variant="overline" display="block" color="text.secondary" mt={1.4}>Belonging lives here</Typography>
          <Typography variant="h6" fontWeight={850}>{latestPost.title}</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.7} sx={{ lineHeight: 1.6 }}>{latestPost.body}</Typography>
          <Button onClick={() => navigate("/community")} endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 1, px: 0, textTransform: "none", fontWeight: 820 }}>Open community</Button>
        </Box>
        <Box sx={{ p: 2.6, borderRadius: SCRIZA_TOKENS.radii.lg, background: "linear-gradient(145deg,#FFF2CF,#FFE4E7)", border: `1px solid ${SCRIZA_TOKENS.border}` }}>
          <BoltRoundedIcon sx={{ color: "#9A5B04" }} />
          <Typography variant="overline" display="block" color="text.secondary" mt={1.4}>People signal</Typography>
          <Typography variant="h4" fontWeight={870}>{GLOBAL_SIGNALS[2].value}%</Typography>
          <Typography fontWeight={800}>Growth mobility</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.7}>Internal opportunity participation is up {GLOBAL_SIGNALS[2].delta} points.</Typography>
        </Box>
      </Box>

      <Stack direction="row" alignItems="center" spacing={1} mt={4.5} mb={1}><Typography variant="h5" fontWeight={860}>Scriza AI, thinking ahead</Typography><Chip label="Human review required" size="small" variant="outlined" /></Stack>
      <Typography color="text.secondary" mb={2}>Recommendations are prepared from mock people data. Scriza explains before anything changes.</Typography>
      <Box display="grid" gridTemplateColumns={{ xs: "1fr", lg: "repeat(2, 1fr)" }} gap={2}>{data.actions.map((item) => <AIActionCard key={item.id} item={item} />)}</Box>
    </Box>
  );
}

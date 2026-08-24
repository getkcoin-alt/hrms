import {
  Avatar,
  Box,
  Button,
  ButtonBase,
  Chip,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import GppGoodRoundedIcon from "@mui/icons-material/GppGoodRounded";
import LanguageRoundedIcon from "@mui/icons-material/LanguageRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import { usePeopleOS } from "../context/usePeopleOS";
import { COUNTRY_OPERATING_MODELS, GLOBAL_FOOTPRINT } from "../data/countryOperatingModels";
import { SCRIZA_TOKENS } from "../design/scrizaTokens";

const statusStyles = {
  Ready: { color: "#0A725D", bgcolor: "#DDF8EC" },
  Review: { color: "#9A5B04", bgcolor: "#FFF0D5" },
};

function CountryTile({ model, selected, onSelect }) {
  return (
    <ButtonBase
      onClick={() => onSelect(model.id)}
      sx={{
        display: "block",
        minWidth: 170,
        p: 1.8,
        borderRadius: 3.5,
        textAlign: "left",
        bgcolor: selected ? SCRIZA_TOKENS.ink : SCRIZA_TOKENS.paper,
        color: selected ? "white" : "text.primary",
        border: `1px solid ${selected ? SCRIZA_TOKENS.ink : SCRIZA_TOKENS.border}`,
      }}
    >
      <Typography fontSize={25}>{model.flag}</Typography>
      <Typography fontWeight={800} mt={1}>{model.country}</Typography>
      <Typography variant="caption" sx={{ color: selected ? "rgba(255,255,255,.6)" : "text.secondary" }}>{model.region}</Typography>
    </ButtonBase>
  );
}

function RuleCard({ item }) {
  const style = statusStyles[item.status] || statusStyles.Review;
  return (
    <Box sx={{ p: 2.2, borderRadius: 4, bgcolor: "white", border: `1px solid ${SCRIZA_TOKENS.border}` }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
        <Avatar variant="rounded" sx={{ bgcolor: style.bgcolor, color: style.color, borderRadius: 2.5 }}><GppGoodRoundedIcon fontSize="small" /></Avatar>
        <Chip label={item.status} size="small" sx={{ ...style, fontWeight: 800 }} />
      </Stack>
      <Typography fontWeight={820} mt={2}>{item.label}</Typography>
      <Typography variant="body2" color="text.secondary" mt={0.6}>{item.detail}</Typography>
      <Typography variant="caption" fontWeight={750} display="block" mt={1.7}>Cadence · {item.due}</Typography>
    </Box>
  );
}

export default function CountryOS() {
  const { country, setCountryId, openAI } = usePeopleOS();
  const footprint = GLOBAL_FOOTPRINT.find((item) => item.countryId === country.id);

  return (
    <Box maxWidth={1540} mx="auto">
      <Box sx={{ position: "relative", overflow: "hidden", p: { xs: 2.6, md: 4.2 }, borderRadius: SCRIZA_TOKENS.radii.xl, color: "white", background: SCRIZA_TOKENS.gradients.hero }}>
        <Box sx={{ position: "absolute", width: 360, height: 360, borderRadius: "50%", bgcolor: "rgba(109,93,252,.32)", filter: "blur(2px)", right: -120, top: -190 }} />
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "flex-end" }} gap={3} position="relative">
          <Box maxWidth={820}>
            <Chip icon={<PublicRoundedIcon />} label="Country OS · Live workspace" sx={{ bgcolor: "rgba(255,255,255,.12)", color: "white", "& .MuiChip-icon": { color: "white" }, fontWeight: 750 }} />
            <Typography component="div" fontSize={{ xs: 52, md: 70 }} mt={2}>{country.flag}</Typography>
            <Typography variant="h2" fontWeight={880} sx={{ fontSize: { xs: 36, md: 58 }, letterSpacing: "-.055em", lineHeight: 1.02 }}>{country.country}, built into Scriza.</Typography>
            <Typography color="rgba(255,255,255,.7)" mt={1.6} maxWidth={700} sx={{ lineHeight: 1.65 }}>The same global product, translated into local vocabulary, operating records, authority context, and workforce expectations.</Typography>
          </Box>
          <Button onClick={() => openAI({ prompt: `Explain the ${country.country} Country OS readiness` })} variant="contained" startIcon={<AutoAwesomeRoundedIcon />} sx={{ bgcolor: "white", color: SCRIZA_TOKENS.ink, borderRadius: 3, px: 2.2, py: 1.25, textTransform: "none", fontWeight: 800, "&:hover": { bgcolor: "rgba(255,255,255,.88)" } }}>Ask Country Copilot</Button>
        </Stack>
        <Box mt={4} display="grid" gridTemplateColumns={{ xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }} gap={1} position="relative">
          {[
            ["Readiness", `${country.readiness}%`],
            [country.vocabulary.people, country.workforce.toLocaleString(country.locale)],
            ["Currency", country.currency],
            ["Local time", new Intl.DateTimeFormat(country.locale, { hour: "numeric", minute: "2-digit", timeZone: country.timeZone }).format(new Date())],
          ].map(([label, value]) => <Box key={label} sx={{ p: 1.8, borderRadius: 3, bgcolor: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.1)" }}><Typography variant="caption" color="rgba(255,255,255,.55)">{label}</Typography><Typography fontWeight={820} mt={0.3}>{value}</Typography></Box>)}
        </Box>
      </Box>

      <Box mt={3} sx={{ overflowX: "auto", pb: 0.5 }}><Stack direction="row" spacing={1.2} sx={{ minWidth: "max-content" }}>{COUNTRY_OPERATING_MODELS.map((model) => <CountryTile key={model.id} model={model} selected={model.id === country.id} onSelect={setCountryId} />)}</Stack></Box>

      <Box mt={3} display="grid" gridTemplateColumns={{ xs: "1fr", lg: "minmax(0, 1.35fr) minmax(320px, .65fr)" }} gap={2.5}>
        <Box sx={{ p: { xs: 2.2, md: 3 }, borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: "#F7F7FA", border: `1px solid ${SCRIZA_TOKENS.border}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
            <Box><Typography variant="overline" color="text.secondary" fontWeight={800}>Operating readiness</Typography><Typography variant="h5" fontWeight={840}>Local controls, calmly organized</Typography></Box>
            <Chip icon={<VerifiedRoundedIcon />} label={`${country.readiness}% ready`} color="success" variant="outlined" sx={{ fontWeight: 800 }} />
          </Stack>
          <LinearProgress variant="determinate" value={country.readiness} sx={{ mt: 2.3, height: 7, borderRadius: 10 }} />
          <Box mt={2.5} display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(3, 1fr)" }} gap={1.5}>{country.compliance.map((item) => <RuleCard key={item.id} item={item} />)}</Box>
          <Typography variant="caption" color="text.secondary" mt={2} display="block">Country OS is an operational readiness layer, not legal advice. Organizations should validate configurations with qualified local experts.</Typography>
        </Box>

        <Box sx={{ p: 3, borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: "white", border: `1px solid ${SCRIZA_TOKENS.border}` }}>
          <LanguageRoundedIcon sx={{ color: SCRIZA_TOKENS.purple }} />
          <Typography variant="h5" fontWeight={840} mt={1.2}>It speaks local work.</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.7}>The UI and records adapt to the words employees already understand.</Typography>
          <Stack mt={2.2} divider={<Box sx={{ borderBottom: `1px solid ${SCRIZA_TOKENS.border}` }} />}>
            {Object.entries(country.vocabulary).map(([key, value]) => <Stack key={key} direction="row" justifyContent="space-between" alignItems="center" py={1.15} gap={2}><Typography variant="caption" color="text.secondary" textTransform="capitalize">{key.replace(/([A-Z])/g, " $1")}</Typography><Typography variant="body2" fontWeight={750} textAlign="right">{value}</Typography></Stack>)}
          </Stack>
        </Box>
      </Box>

      <Box mt={2.5} display="grid" gridTemplateColumns={{ xs: "1fr", md: "1fr 1fr" }} gap={2.5}>
        <Box sx={{ p: 3, borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: "white", border: `1px solid ${SCRIZA_TOKENS.border}` }}>
          <Typography variant="overline" fontWeight={800} color="text.secondary">Local context</Typography>
          <Typography variant="h6" fontWeight={820} mt={0.3}>{country.culturalCue}</Typography>
          <Stack direction="row" gap={0.8} flexWrap="wrap" mt={2}>{country.authorities.map((authority) => <Chip key={authority} label={authority} variant="outlined" />)}</Stack>
        </Box>
        <Box sx={{ p: 3, borderRadius: SCRIZA_TOKENS.radii.lg, background: SCRIZA_TOKENS.gradients.aura, border: `1px solid ${SCRIZA_TOKENS.border}` }}>
          <Typography variant="overline" fontWeight={800} color="text.secondary">Northstar footprint</Typography>
          <Typography variant="h5" fontWeight={840} mt={0.3}>{footprint?.headcount || country.workforce} people · {country.country}</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.8}>Headcount is {footprint?.delta || "+0"} this quarter, with country operating health at {footprint?.health || country.readiness}%.</Typography>
          <Button endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 1.5, px: 0, textTransform: "none", fontWeight: 800 }}>Explore local workforce</Button>
        </Box>
      </Box>
    </Box>
  );
}

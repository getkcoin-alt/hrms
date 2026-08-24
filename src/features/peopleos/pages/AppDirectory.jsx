import {
  Avatar,
  Box,
  ButtonBase,
  Chip,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import HubRoundedIcon from "@mui/icons-material/HubRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import SettingsSuggestRoundedIcon from "@mui/icons-material/SettingsSuggestRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import PageHeader from "../components/PageHeader";
import { CAPABILITY_CATALOG, resolveCapabilityPath } from "../data/globalProductData";
import { SCRIZA_TOKENS } from "../design/scrizaTokens";

const categoryIcons = {
  People: GroupsRoundedIcon,
  Time: ScheduleRoundedIcon,
  Talent: TrendingUpRoundedIcon,
  Pay: PaymentsRoundedIcon,
  Operations: HubRoundedIcon,
  Intelligence: InsightsRoundedIcon,
  Platform: SettingsSuggestRoundedIcon,
};

const categoryColors = {
  People: "#EEEAFE",
  Time: "#E5F0FF",
  Talent: "#DDF8EC",
  Pay: "#FFF0D5",
  Operations: "#FFE4E7",
  Intelligence: "#E7E7FF",
  Platform: "#ECEDEF",
};

function CapabilityCard({ item, persona, onOpen }) {
  const Icon = categoryIcons[item.category] || AppsRoundedIcon;
  return (
    <ButtonBase
      onClick={() => onOpen(resolveCapabilityPath(item, persona))}
      sx={{
        display: "block",
        width: "100%",
        height: "100%",
        p: 2.4,
        border: `1px solid ${SCRIZA_TOKENS.border}`,
        borderRadius: SCRIZA_TOKENS.radii.lg,
        bgcolor: SCRIZA_TOKENS.paper,
        textAlign: "left",
        transition: "transform .2s ease, box-shadow .2s ease, border-color .2s ease",
        "&:hover": { transform: "translateY(-3px)", boxShadow: SCRIZA_TOKENS.shadows.lift, borderColor: "rgba(109,93,252,.38)" },
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Avatar variant="rounded" sx={{ width: 46, height: 46, borderRadius: 3, bgcolor: categoryColors[item.category], color: SCRIZA_TOKENS.ink }}>
          <Icon fontSize="small" />
        </Avatar>
        <ArrowOutwardRoundedIcon sx={{ color: "text.disabled", fontSize: 20 }} />
      </Stack>
      <Typography fontWeight={820} mt={2.1}>{item.name}</Typography>
      <Typography variant="body2" color="text.secondary" mt={0.65} sx={{ lineHeight: 1.55 }}>{item.description}</Typography>
      <Chip label={item.category} size="small" sx={{ mt: 2, fontWeight: 700, bgcolor: categoryColors[item.category] }} />
    </ButtonBase>
  );
}

export default function AppDirectory() {
  const navigate = useNavigate();
  const { demoPersona } = useAuth();
  const persona = demoPersona?.key || "employee";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const visibleCapabilities = useMemo(() => CAPABILITY_CATALOG.filter((item) => item.roles.includes(persona)), [persona]);
  const categories = useMemo(() => ["All", ...new Set(visibleCapabilities.map((item) => item.category))], [visibleCapabilities]);
  const filteredCapabilities = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return visibleCapabilities.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesQuery = !normalized || `${item.name} ${item.description} ${item.category} ${item.tags.join(" ")}`.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [category, query, visibleCapabilities]);

  return (
    <Box maxWidth={1540} mx="auto">
      <PageHeader
        eyebrow="Scriza ecosystem"
        title="Everything your people need."
        subtitle="One calm place for every capability available to your role—nothing important is hidden."
        aiPrompt="Help me find the right Scriza app"
      />

      <Box sx={{ p: { xs: 2.25, md: 3 }, borderRadius: SCRIZA_TOKENS.radii.xl, background: SCRIZA_TOKENS.gradients.aura, border: `1px solid ${SCRIZA_TOKENS.border}` }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", md: "center" }} gap={2}>
          <Box>
            <Stack direction="row" alignItems="center" spacing={1}><AutoAwesomeRoundedIcon sx={{ color: SCRIZA_TOKENS.purple }} /><Typography fontWeight={820}>{visibleCapabilities.length} capabilities ready for you</Typography></Stack>
            <Typography variant="body2" color="text.secondary" mt={0.6}>Search by outcome, not by software terminology.</Typography>
          </Box>
          <TextField
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search payroll, leave, growth…"
            sx={{ minWidth: { md: 360 }, "& .MuiOutlinedInput-root": { bgcolor: "white", borderRadius: 3 } }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon /></InputAdornment> }}
          />
        </Stack>
        <Stack direction="row" gap={1} flexWrap="wrap" mt={2.5}>
          {categories.map((item) => <Chip key={item} label={item} onClick={() => setCategory(item)} color={category === item ? "primary" : "default"} variant={category === item ? "filled" : "outlined"} sx={{ fontWeight: 720, bgcolor: category === item ? undefined : "rgba(255,255,255,.72)" }} />)}
        </Stack>
      </Box>

      <Box mt={3} display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" }} gap={2}>
        {filteredCapabilities.map((item) => <CapabilityCard key={item.id} item={item} persona={persona} onOpen={navigate} />)}
      </Box>
      {!filteredCapabilities.length && <Box py={10} textAlign="center"><AppsRoundedIcon sx={{ fontSize: 42, color: "text.disabled" }} /><Typography fontWeight={800} mt={1}>No matching capability</Typography><Typography variant="body2" color="text.secondary">Try a different word or category.</Typography></Box>}
    </Box>
  );
}

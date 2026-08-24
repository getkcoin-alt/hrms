import { Avatar, Box, Chip, Dialog, DialogContent, InputAdornment, List, ListItemAvatar, ListItemButton, ListItemText, Stack, TextField, Typography } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import PersonAddAltRoundedIcon from "@mui/icons-material/PersonAddAltRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import Diversity3RoundedIcon from "@mui/icons-material/Diversity3Rounded";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { peopleOSService } from "../services/peopleos.service";
import { usePeopleOS } from "../context/usePeopleOS";

const quickActions = [
  { title: "Go to Home", subtitle: "Your role-based daily brief", path: "/dashboard", icon: HomeRoundedIcon, roles: ["admin", "hr", "manager", "employee", "super_admin"] },
  { title: "Open My Work", subtitle: "Tasks, approvals, and requests", path: "/my-work", icon: AssignmentTurnedInRoundedIcon, roles: ["admin", "hr", "manager", "employee", "super_admin"] },
  { title: "Open All Apps", subtitle: "Every capability available to your role", path: "/apps", icon: AppsRoundedIcon, roles: ["admin", "hr", "manager", "employee", "super_admin"] },
  { title: "Open Country OS", subtitle: "Local language, rules, and operating readiness", path: "/country-os", icon: PublicRoundedIcon, roles: ["admin", "hr", "manager", "employee", "super_admin"] },
  { title: "Open Community", subtitle: "Recognition, communities, and growth", path: "/community", icon: Diversity3RoundedIcon, roles: ["admin", "hr", "manager", "employee", "super_admin"] },
  { title: "Ask Scriza AI", subtitle: "Explore people data in plain language", path: "/scriza-ai", icon: AutoAwesomeRoundedIcon, roles: ["admin", "hr", "manager", "employee", "super_admin"] },
  { title: "Add employee", subtitle: "Start guided onboarding", path: "/employees/add", icon: PersonAddAltRoundedIcon, roles: ["admin", "hr"] },
];

export default function CommandPalette() {
  const navigate = useNavigate();
  const { demoPersona } = useAuth();
  const { commandOpen, setCommandOpen } = usePeopleOS();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const persona = demoPersona?.key || "employee";
  const visibleActions = useMemo(() => quickActions.filter((item) => item.roles.includes(persona)), [persona]);

  useEffect(() => {
    if (!commandOpen) return undefined;
    let active = true;
    const timeout = window.setTimeout(() => {
      peopleOSService.search(query, persona).then((items) => active && setResults(items));
    }, 120);
    return () => { active = false; window.clearTimeout(timeout); };
  }, [query, persona, commandOpen]);

  const go = (path) => {
    setCommandOpen(false);
    setQuery("");
    navigate(path);
  };

  return (
    <Dialog open={commandOpen} onClose={() => setCommandOpen(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3, position: "absolute", top: 56, m: 0, overflow: "hidden" } }}>
      <DialogContent sx={{ p: 0 }}>
        <TextField autoFocus fullWidth value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people, apps, payroll, growth…" variant="standard" InputProps={{ disableUnderline: true, startAdornment: <InputAdornment position="start"><SearchRoundedIcon color="action" /></InputAdornment>, endAdornment: <Chip label="ESC" size="small" variant="outlined" /> }} sx={{ px: 2.5, py: 2, "& input": { fontSize: 17 } }} />
        <Box borderTop="1px solid" borderColor="divider" maxHeight="min(520px, 70vh)" overflow="auto">
          {!query && (
            <>
              <Typography variant="overline" color="text.secondary" fontWeight={800} px={2.5} pt={2} display="block">Quick actions</Typography>
              <List disablePadding>{visibleActions.map((item) => { const Icon = item.icon; return (
                <ListItemButton key={item.title} onClick={() => go(item.path)} sx={{ px: 2.5, py: 1.15 }}>
                  <ListItemAvatar><Avatar variant="rounded" sx={{ bgcolor: "primary.50", color: "primary.main", width: 38, height: 38 }}><Icon fontSize="small" /></Avatar></ListItemAvatar>
                  <ListItemText primary={item.title} secondary={item.subtitle} primaryTypographyProps={{ fontWeight: 700 }} />
                  <ArrowForwardRoundedIcon color="disabled" />
                </ListItemButton>
              ); })}</List>
            </>
          )}
          {query && (
            <>
              <Stack direction="row" justifyContent="space-between" px={2.5} pt={2}><Typography variant="overline" color="text.secondary" fontWeight={800}>Results</Typography><Typography variant="caption" color="text.secondary">{results.length} found</Typography></Stack>
              <List disablePadding>{results.map((item) => (
                <ListItemButton key={`${item.category}-${item.id}`} onClick={() => go(item.path)} sx={{ px: 2.5, py: 1.15 }}>
                  <ListItemText primary={item.title} secondary={item.subtitle} primaryTypographyProps={{ fontWeight: 700 }} />
                  <Chip label={item.category} size="small" variant="outlined" />
                </ListItemButton>
              ))}</List>
              {!results.length && <Box textAlign="center" py={6}><SearchRoundedIcon color="disabled" sx={{ fontSize: 36 }} /><Typography fontWeight={700} mt={1}>No matching result</Typography><Typography variant="body2" color="text.secondary">Try a person, app, country, job, or request.</Typography></Box>}
            </>
          )}
        </Box>
        <Stack direction="row" spacing={2} px={2.5} py={1.25} bgcolor="action.hover" color="text.secondary"><Typography variant="caption">↵ Open</Typography><Typography variant="caption">⌘ K Search anywhere</Typography></Stack>
      </DialogContent>
    </Dialog>
  );
}

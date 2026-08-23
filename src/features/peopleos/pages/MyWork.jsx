import { Box, Button, Checkbox, Chip, Divider, FormControl, InputAdornment, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import PageHeader from "../components/PageHeader";
import { SectionCard, StatusBadge } from "../components/PeopleOSUI";
import { peopleOSService } from "../services/peopleos.service";
import { usePeopleOS } from "../context/usePeopleOS";

const formatDue = (value) => {
  const date = new Date(value);
  const today = new Date();
  const prefix = date.toDateString() === today.toDateString() ? "Today" : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return `${prefix} · ${date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`;
};

export default function MyWork() {
  const navigate = useNavigate();
  const { demoPersona } = useAuth();
  const { workState, updateWorkItem, openAI } = usePeopleOS();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Open");
  const [type, setType] = useState("All");
  const [selected, setSelected] = useState([]);
  const persona = demoPersona?.key || "employee";

  useEffect(() => { peopleOSService.getWorkItems(persona).then(setItems); }, [persona]);

  const merged = useMemo(() => items.map((item) => ({ ...item, status: workState[item.id] || item.status })), [items, workState]);
  const types = useMemo(() => ["All", ...new Set(items.map((item) => item.type))], [items]);
  const filtered = useMemo(() => merged.filter((item) => {
    const matchesQuery = `${item.title} ${item.employee} ${item.department}`.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = status === "All" || (status === "Open" ? item.status !== "Completed" : item.status === status);
    return matchesQuery && matchesStatus && (type === "All" || item.type === type);
  }), [merged, query, status, type]);

  const completeSelected = () => {
    selected.forEach((id) => updateWorkItem(id, "Completed"));
    setSelected([]);
  };

  return (
    <Box maxWidth={1400} mx="auto">
      <PageHeader eyebrow="Unified work inbox" title="My Work" subtitle="Tasks, approvals, requests, and follow-ups in one prioritized place." aiPrompt="Summarize my open work and tell me what to do first" />
      <Box sx={{ p: 2, mb: 2.5, borderRadius: 3, bgcolor: "primary.50", border: "1px solid", borderColor: "primary.100" }}>
        <Stack direction={{ xs: "column", md: "row" }} alignItems={{ xs: "flex-start", md: "center" }} spacing={1.5}>
          <AutoAwesomeRoundedIcon color="primary" />
          <Box flex={1}><Typography fontWeight={750}>AI priority summary</Typography><Typography variant="body2" color="text.secondary">{merged.filter((item) => item.status !== "Completed" && item.priority === "High").length} high-priority items need attention. The earliest decision is due today.</Typography></Box>
          <Button onClick={() => openAI({ prompt: "Create a prioritized action plan for my open work" })} sx={{ textTransform: "none" }}>Create action plan</Button>
        </Stack>
      </Box>

      <SectionCard>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} p={2} alignItems={{ md: "center" }}>
          <TextField size="small" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search work" InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon /></InputAdornment> }} sx={{ minWidth: { md: 280 } }} />
          <FormControl size="small"><Select value={status} onChange={(event) => setStatus(event.target.value)} sx={{ minWidth: 130 }}>{["Open", "All", "Pending", "In progress", "Completed"].map((item) => <MenuItem value={item} key={item}>{item}</MenuItem>)}</Select></FormControl>
          <FormControl size="small"><Select value={type} onChange={(event) => setType(event.target.value)} sx={{ minWidth: 140 }}>{types.map((item) => <MenuItem value={item} key={item}>{item}</MenuItem>)}</Select></FormControl>
          <Box flex={1} />
          {selected.length > 0 && <Button variant="contained" startIcon={<DoneAllRoundedIcon />} onClick={completeSelected} sx={{ textTransform: "none" }}>Complete {selected.length}</Button>}
        </Stack>
        <Divider />
        <Stack>
          {filtered.map((item) => {
            const checked = selected.includes(item.id);
            return <Box key={item.id}><Stack direction="row" alignItems="center" spacing={1.5} px={{ xs: 1.5, md: 2.25 }} py={1.65} sx={{ opacity: item.status === "Completed" ? 0.58 : 1, "&:hover": { bgcolor: "action.hover" } }}>
              <Checkbox checked={checked} onChange={(event) => setSelected((previous) => event.target.checked ? [...previous, item.id] : previous.filter((id) => id !== item.id))} inputProps={{ "aria-label": `Select ${item.title}` }} />
              <Box flex={1} minWidth={0}><Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap><Typography fontWeight={740}>{item.title}</Typography><StatusBadge value={item.priority} /><Chip label={item.type} size="small" variant="outlined" /></Stack><Typography variant="body2" color="text.secondary" mt={0.5}>{item.description}</Typography><Typography variant="caption" color={new Date(item.dueAt) < new Date() && item.status !== "Completed" ? "error.main" : "text.secondary"}>{formatDue(item.dueAt)} · {item.department}</Typography></Box>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ display: { xs: "none", sm: "flex" } }}><StatusBadge value={item.status} />{item.status !== "Completed" && <Button size="small" onClick={() => updateWorkItem(item.id, "Completed")} sx={{ textTransform: "none" }}>Complete</Button>}<Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate(item.path)} sx={{ textTransform: "none" }}>Open</Button></Stack>
            </Stack><Divider /></Box>;
          })}
          {!filtered.length && <Box textAlign="center" py={7}><DoneAllRoundedIcon color="success" sx={{ fontSize: 42 }} /><Typography variant="h6" fontWeight={750} mt={1}>No work matches these filters</Typography><Typography color="text.secondary">Try another filter, or enjoy the clear queue.</Typography></Box>}
        </Stack>
      </SectionCard>
    </Box>
  );
}

import { Avatar, Box, Button, Chip, CircularProgress, Drawer, IconButton, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { useEffect, useState } from "react";
import { peopleOSService } from "../services/peopleos.service";
import { usePeopleOS } from "../context/usePeopleOS";

const suggestions = ["Summarize my priorities", "Which people need attention?", "Explain payroll changes", "Show pending leave decisions"];

export default function ScrizaAIDrawer() {
  const { aiOpen, setAiOpen, aiContext, country } = usePeopleOS();
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (aiOpen && aiContext?.prompt) setPrompt(aiContext.prompt);
  }, [aiOpen, aiContext]);

  const ask = async (value = prompt) => {
    const clean = value.trim();
    if (!clean || loading) return;
    setMessages((previous) => [...previous, { role: "user", text: clean }]);
    setPrompt("");
    setLoading(true);
    const response = await peopleOSService.askAI(clean, { ...aiContext, countryName: country.country, countryVocabulary: country.vocabulary });
    setMessages((previous) => [...previous, { role: "assistant", text: response.answer, sources: response.sources }]);
    setLoading(false);
  };

  return (
    <Drawer anchor="right" open={aiOpen} onClose={() => setAiOpen(false)} PaperProps={{ sx: { width: { xs: "100%", sm: 440 }, p: 0 } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" px={2.5} py={2} borderBottom="1px solid" borderColor="divider">
        <Stack direction="row" alignItems="center" spacing={1.25}><Avatar sx={{ bgcolor: "primary.main", width: 38, height: 38 }}><AutoAwesomeRoundedIcon fontSize="small" /></Avatar><Box><Typography fontWeight={800}>Scriza AI</Typography><Typography variant="caption" color="text.secondary">{country.flag} {country.country} context · human review</Typography></Box></Stack>
        <IconButton aria-label="Close Scriza AI" onClick={() => setAiOpen(false)}><CloseRoundedIcon /></IconButton>
      </Stack>
      <Box flex={1} overflow="auto" p={2.5} sx={{ minHeight: 0 }}>
        {!messages.length && (
          <>
            <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: "primary.50", border: "1px solid", borderColor: "primary.100" }}><Typography variant="h6" fontWeight={780}>How can I help?</Typography><Typography variant="body2" color="text.secondary" mt={0.75}>Ask about your people, work, attendance, leave, payroll, or hiring. I will explain the data and always ask before an action is confirmed.</Typography></Box>
            <Stack spacing={1} mt={2}>{suggestions.map((item) => <Button key={item} variant="outlined" onClick={() => ask(item)} sx={{ justifyContent: "flex-start", textTransform: "none", borderRadius: 2.5, py: 1.15 }}>{item}</Button>)}</Stack>
          </>
        )}
        <Stack spacing={2}>{messages.map((message, index) => (
          <Box key={`${message.role}-${index}`} alignSelf={message.role === "user" ? "flex-end" : "flex-start"} sx={{ maxWidth: "90%", p: 1.6, borderRadius: 2.5, bgcolor: message.role === "user" ? "primary.main" : "action.hover", color: message.role === "user" ? "primary.contrastText" : "text.primary" }}>
            <Typography variant="body2" sx={{ lineHeight: 1.6 }}>{message.text}</Typography>
            {message.sources && <Stack direction="row" gap={0.5} flexWrap="wrap" mt={1.5}>{message.sources.map((source) => <Chip key={source} label={source} size="small" variant="outlined" />)}</Stack>}
          </Box>
        ))}{loading && <Stack direction="row" alignItems="center" spacing={1} color="text.secondary"><CircularProgress size={16} /><Typography variant="body2">Reviewing Northstar people data…</Typography></Stack>}</Stack>
      </Box>
      <Box p={2} borderTop="1px solid" borderColor="divider"><TextField fullWidth multiline maxRows={4} value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); ask(); } }} placeholder="Ask Scriza AI…" InputProps={{ endAdornment: <InputAdornment position="end"><IconButton color="primary" onClick={() => ask()} disabled={!prompt.trim() || loading} aria-label="Send question"><SendRoundedIcon /></IconButton></InputAdornment> }} /><Typography variant="caption" color="text.secondary" display="block" mt={1}>AI output may be imperfect. Review recommendations before acting.</Typography></Box>
    </Drawer>
  );
}

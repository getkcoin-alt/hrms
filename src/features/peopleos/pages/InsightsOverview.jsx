import { Box, Button, Card, Chip, Stack, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import PageHeader from "../components/PageHeader";
import { INSIGHT_QUESTIONS } from "../data/peopleosMockData";
import { usePeopleOS } from "../context/usePeopleOS";

export default function InsightsOverview() {
  const { openAI } = usePeopleOS();
  return (
    <Box maxWidth={1400} mx="auto">
      <PageHeader eyebrow="Decision intelligence" title="People Insights" subtitle="Start with a business question, understand what changed, and turn insight into a reviewed action." aiPrompt="Give me an executive summary of Northstar's workforce health" />
      <Box display="grid" gridTemplateColumns={{ xs: "1fr", md: "repeat(2, 1fr)" }} gap={2.25}>
        {INSIGHT_QUESTIONS.map((item) => (
          <Card key={item.id} variant="outlined" sx={{ p: 2.75, borderRadius: 3.5, borderColor: "divider", boxShadow: "0 8px 30px rgba(25,33,61,.04)" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
              <Box><Typography variant="overline" color="text.secondary" fontWeight={800}>Business question</Typography><Typography variant="h6" fontWeight={780} mt={0.35}>{item.question}</Typography></Box>
              <Box sx={{ width: 42, height: 42, flexShrink: 0, borderRadius: 2.5, display: "grid", placeItems: "center", bgcolor: `${item.tone}.50`, color: `${item.tone}.dark` }}><TrendingUpRoundedIcon /></Box>
            </Stack>
            <Stack direction="row" alignItems="baseline" spacing={1.25} mt={2.5}><Typography variant="h3" fontWeight={820} sx={{ letterSpacing: "-.05em" }}>{item.metric}</Typography><Typography variant="body2" color="text.secondary">{item.label}</Typography></Stack>
            <Chip label={item.trend} size="small" color={item.tone === "primary" ? "primary" : item.tone} variant="outlined" sx={{ mt: 1, fontWeight: 700 }} />
            <Typography color="text.secondary" mt={2} sx={{ lineHeight: 1.65 }}>{item.answer}</Typography>
            <Button endIcon={<ArrowForwardRoundedIcon />} onClick={() => openAI({ prompt: `${item.question} Explain the drivers and suggest reviewed actions.` })} sx={{ mt: 1.5, px: 0, textTransform: "none", fontWeight: 700 }}>Explore with Scriza AI</Button>
          </Card>
        ))}
      </Box>
      <Card sx={{ mt: 3, p: 3, borderRadius: 3.5, bgcolor: "primary.main", color: "primary.contrastText" }}>
        <Stack direction={{ xs: "column", md: "row" }} alignItems={{ md: "center" }} spacing={2}>
          <AutoAwesomeRoundedIcon sx={{ fontSize: 34 }} />
          <Box flex={1}><Typography variant="h6" fontWeight={780}>Need a different answer?</Typography><Typography sx={{ opacity: 0.78 }}>Ask Scriza AI a plain-language business question. It will connect relevant data and show its sources.</Typography></Box>
          <Button variant="contained" onClick={() => openAI({ prompt: "What should Northstar's leadership team know about its people this week?" })} sx={{ bgcolor: "white", color: "primary.dark", textTransform: "none", fontWeight: 750, "&:hover": { bgcolor: "grey.100" } }}>Ask a question</Button>
        </Stack>
      </Card>
    </Box>
  );
}

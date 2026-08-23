import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { usePeopleOS } from "../context/usePeopleOS";

export default function PageHeader({ eyebrow, title, subtitle, action, aiPrompt }) {
  const { openAI } = usePeopleOS();
  return (
    <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2} mb={3}>
      <Box>
        {eyebrow && <Typography variant="overline" color="primary.main" fontWeight={800} letterSpacing={1.2}>{eyebrow}</Typography>}
        <Typography variant="h4" component="h1" fontWeight={750} sx={{ letterSpacing: "-0.035em" }}>{title}</Typography>
        {subtitle && <Typography color="text.secondary" mt={0.6} maxWidth={720}>{subtitle}</Typography>}
      </Box>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {action}
        {aiPrompt && (
          <Button variant="outlined" startIcon={<AutoAwesomeRoundedIcon />} onClick={() => openAI({ prompt: aiPrompt, pageTitle: title })} sx={{ borderRadius: 2.5, textTransform: "none", fontWeight: 700 }}>
            Ask Scriza AI
          </Button>
        )}
      </Stack>
    </Stack>
  );
}

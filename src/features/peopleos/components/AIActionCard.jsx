import { Box, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Stack, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AIActionCard({ item }) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const confirm = () => {
    setAccepted(true);
    setConfirmOpen(false);
  };

  return (
    <>
      <Card variant="outlined" sx={{ p: 2.25, borderRadius: 3, height: "100%", borderColor: accepted ? "success.light" : "primary.100", background: accepted ? "rgba(46, 125, 50, 0.035)" : "linear-gradient(145deg, rgba(109, 93, 252, 0.07), rgba(255,255,255,0.96))" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
          <Chip icon={accepted ? <CheckCircleRoundedIcon /> : <AutoAwesomeRoundedIcon />} label={accepted ? "Action confirmed" : "AI recommendation"} size="small" color={accepted ? "success" : "primary"} sx={{ fontWeight: 750 }} />
          <Typography variant="caption" color="text.secondary">{item.confidence}% confidence</Typography>
        </Stack>
        <Typography variant="h6" fontWeight={760}>{item.title}</Typography>
        <Typography variant="body2" color="text.secondary" mt={0.75} sx={{ lineHeight: 1.6 }}>{item.insight}</Typography>
        <Box mt={2} mb={2}>
          <Stack direction="row" justifyContent="space-between" mb={0.6}>
            <Typography variant="caption" fontWeight={700}>Potential impact</Typography>
            <Typography variant="caption" color="primary.main" fontWeight={750}>{item.impact}</Typography>
          </Stack>
          <LinearProgress variant="determinate" value={item.confidence} sx={{ height: 5, borderRadius: 5 }} />
        </Box>
        <Stack direction="row" spacing={1}>
          <Button size="small" variant="contained" disabled={accepted} onClick={() => setConfirmOpen(true)} sx={{ textTransform: "none", borderRadius: 2, fontWeight: 700 }}>{accepted ? "Confirmed" : "Review action"}</Button>
          <Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate(item.path)} sx={{ textTransform: "none", borderRadius: 2 }}>Open details</Button>
        </Stack>
      </Card>
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={750}>Confirm this action?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">Scriza AI prepared this recommendation, but it will only be marked ready after your review. No records are changed automatically.</Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setConfirmOpen(false)}>Not now</Button>
          <Button variant="contained" onClick={confirm}>Confirm recommendation</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}


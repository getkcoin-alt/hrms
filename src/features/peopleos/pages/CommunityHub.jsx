import {
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import NorthEastRoundedIcon from "@mui/icons-material/NorthEastRounded";
import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { COMMUNITIES, COMMUNITY_POSTS, GLOBAL_SIGNALS, INTERNAL_OPPORTUNITIES } from "../data/globalProductData";
import { SCRIZA_TOKENS } from "../design/scrizaTokens";

function CommunityPost({ post, liked, onLike }) {
  return (
    <Box sx={{ p: { xs: 2.2, md: 2.7 }, borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: "white", border: `1px solid ${SCRIZA_TOKENS.border}` }}>
      <Stack direction="row" spacing={1.3} alignItems="center">
        <Avatar sx={{ bgcolor: "#EEEAFE", color: SCRIZA_TOKENS.ink }}>{post.author.split(" ").map((part) => part[0]).join("").slice(0, 2)}</Avatar>
        <Box flex={1}><Typography fontWeight={800}>{post.author} <Box component="span" ml={0.5}>{post.flag}</Box></Typography><Typography variant="caption" color="text.secondary">{post.authorRole} · {post.time}</Typography></Box>
        <Chip label={post.type} size="small" variant="outlined" sx={{ textTransform: "capitalize" }} />
      </Stack>
      <Typography variant="h6" fontWeight={840} mt={2.1}>{post.title}</Typography>
      <Typography color="text.secondary" mt={0.8} sx={{ lineHeight: 1.65 }}>{post.body}</Typography>
      <Stack direction="row" gap={0.8} flexWrap="wrap" mt={1.8}>{post.tags.map((tag) => <Chip key={tag} label={tag} size="small" sx={{ bgcolor: "#F4F2FF", color: SCRIZA_TOKENS.purple, fontWeight: 700 }} />)}</Stack>
      <Stack direction="row" alignItems="center" spacing={2} mt={2}>
        <Stack direction="row" alignItems="center"><IconButton size="small" onClick={onLike} aria-label={liked ? "Remove appreciation" : "Show appreciation"} color={liked ? "error" : "default"}>{liked ? <FavoriteRoundedIcon fontSize="small" /> : <FavoriteBorderRoundedIcon fontSize="small" />}</IconButton><Typography variant="body2" fontWeight={700}>{post.reactions + (liked ? 1 : 0)}</Typography></Stack>
        <Stack direction="row" alignItems="center" spacing={0.7}><ForumRoundedIcon fontSize="small" color="action" /><Typography variant="body2" fontWeight={700}>{post.comments}</Typography></Stack>
      </Stack>
    </Box>
  );
}

export default function CommunityHub() {
  const [liked, setLiked] = useState({});
  const [joined, setJoined] = useState({ "community-2": true });

  return (
    <Box maxWidth={1500} mx="auto">
      <PageHeader eyebrow="Belonging & growth" title="A company people want to belong to." subtitle="Recognition, communities, mentoring, and internal opportunity—inside the place where work already happens." aiPrompt="Show me how our culture is growing" />

      <Box sx={{ p: { xs: 2.4, md: 3.4 }, borderRadius: SCRIZA_TOKENS.radii.xl, background: SCRIZA_TOKENS.gradients.aura, border: `1px solid ${SCRIZA_TOKENS.border}` }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2}>
          <Box maxWidth={700}><Chip icon={<AutoAwesomeRoundedIcon />} label="Northstar culture pulse" sx={{ bgcolor: "white", fontWeight: 800 }} /><Typography variant="h4" fontWeight={870} mt={1.7} sx={{ letterSpacing: "-.04em" }}>Growth is a company habit, not an annual form.</Typography><Typography color="text.secondary" mt={1}>See recognition, mobility, connection, and manager health together.</Typography></Box>
          <Button variant="contained" sx={{ alignSelf: { md: "flex-start" }, textTransform: "none", borderRadius: 3, fontWeight: 800 }}>Recognize someone</Button>
        </Stack>
        <Box display="grid" gridTemplateColumns={{ xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }} gap={1.2} mt={3}>
          {GLOBAL_SIGNALS.map((signal) => <Box key={signal.id} sx={{ p: 1.8, borderRadius: 3.2, bgcolor: "rgba(255,255,255,.8)" }}><Stack direction="row" alignItems="center" spacing={0.8}><Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: signal.color }} /><Typography variant="caption" color="text.secondary">{signal.label}</Typography></Stack><Stack direction="row" alignItems="baseline" spacing={1} mt={0.7}><Typography variant="h5" fontWeight={850}>{signal.value}</Typography><Typography variant="caption" color="success.main" fontWeight={800}>{signal.delta}</Typography></Stack></Box>)}
        </Box>
      </Box>

      <Box mt={3} display="grid" gridTemplateColumns={{ xs: "1fr", lg: "minmax(0, 1.25fr) minmax(330px, .75fr)" }} gap={2.5} alignItems="start">
        <Stack spacing={2}>{COMMUNITY_POSTS.map((post) => <CommunityPost key={post.id} post={post} liked={Boolean(liked[post.id])} onLike={() => setLiked((current) => ({ ...current, [post.id]: !current[post.id] }))} />)}</Stack>
        <Stack spacing={2.5}>
          <Box sx={{ p: 2.5, borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: "white", border: `1px solid ${SCRIZA_TOKENS.border}` }}>
            <Stack direction="row" alignItems="center" spacing={1}><GroupsRoundedIcon sx={{ color: SCRIZA_TOKENS.purple }} /><Typography variant="h6" fontWeight={830}>Communities for you</Typography></Stack>
            <Stack spacing={1.2} mt={2}>{COMMUNITIES.map((community) => <Box key={community.id} sx={{ p: 1.6, borderRadius: 3, bgcolor: community.color }}><Stack direction="row" alignItems="center" spacing={1.2}><Typography fontSize={26}>{community.emoji}</Typography><Box flex={1}><Typography variant="body2" fontWeight={800}>{community.name}</Typography><Typography variant="caption" color="text.secondary">{community.members} members · {community.activity}</Typography></Box><Button size="small" onClick={() => setJoined((current) => ({ ...current, [community.id]: !current[community.id] }))} sx={{ minWidth: 0, textTransform: "none", fontWeight: 800 }}>{joined[community.id] ? "Joined" : "Join"}</Button></Stack></Box>)}</Stack>
          </Box>

          <Box sx={{ p: 2.5, borderRadius: SCRIZA_TOKENS.radii.lg, bgcolor: SCRIZA_TOKENS.ink, color: "white" }}>
            <Typography variant="overline" color="rgba(255,255,255,.5)" fontWeight={800}>Grow without leaving</Typography>
            <Typography variant="h6" fontWeight={830}>Internal opportunities</Typography>
            <Stack spacing={1.1} mt={2}>{INTERNAL_OPPORTUNITIES.map((opportunity) => <Box key={opportunity.id} sx={{ p: 1.6, borderRadius: 3, bgcolor: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.08)" }}><Stack direction="row" justifyContent="space-between" gap={1}><Box><Typography variant="body2" fontWeight={800}>{opportunity.title}</Typography><Typography variant="caption" color="rgba(255,255,255,.55)">{opportunity.type} · {opportunity.owner}</Typography></Box><NorthEastRoundedIcon fontSize="small" /></Stack><Stack direction="row" gap={0.7} mt={1.2}>{opportunity.skills.map((skill) => <Chip key={skill} label={skill} size="small" sx={{ bgcolor: "rgba(255,255,255,.1)", color: "white" }} />)}</Stack></Box>)}</Stack>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}

import { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Collapse,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { useAuth } from "../../hooks/useAuth";
import { STANDALONE_MODE } from "../../config/runtime";
import { DEMO_PERSONAS } from "../../config/demoPersonas";

export default function DemoRoleSwitcher({ onSwitch }) {
  const [expanded, setExpanded] = useState(false);
  const { demoPersona, switchDemoPersona } = useAuth();

  if (!STANDALONE_MODE) return null;

  const handleSwitch = (personaKey) => {
    if (personaKey === demoPersona.key) {
      setExpanded(false);
      return;
    }

    onSwitch?.();
    switchDemoPersona(personaKey);
  };

  return (
    <Box
      sx={{
        p: 1.25,
        borderBottom: "1px solid var(--color-border-strong)",
        backgroundColor: "var(--color-indigo-100)",
      }}
    >
      <Button
        fullWidth
        variant="outlined"
        onClick={() => setExpanded((current) => !current)}
        endIcon={<SwapHorizRoundedIcon />}
        aria-expanded={expanded}
        aria-controls="demo-role-options"
        sx={{
          justifyContent: "space-between",
          textTransform: "none",
          borderColor: "var(--color-primary)",
          color: "var(--color-primary)",
          backgroundColor: "var(--color-surface)",
          px: 1.25,
          py: 0.75,
        }}
      >
        <Box sx={{ textAlign: "left", minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Switch demo panel
          </Typography>
          <Typography variant="body2" fontWeight={700} noWrap>
            Viewing as {demoPersona.shortLabel}
          </Typography>
        </Box>
      </Button>

      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <List id="demo-role-options" disablePadding sx={{ mt: 1 }}>
          {DEMO_PERSONAS.map((persona) => {
            const selected = persona.key === demoPersona.key;

            return (
              <ListItemButton
                key={persona.key}
                selected={selected}
                onClick={() => handleSwitch(persona.key)}
                sx={{
                  borderRadius: 1.5,
                  px: 1,
                  py: 0.75,
                  mb: 0.4,
                  "&.Mui-selected": {
                    backgroundColor: "var(--color-surface)",
                  },
                }}
              >
                <ListItemAvatar sx={{ minWidth: 38 }}>
                  <Avatar
                    sx={{
                      width: 30,
                      height: 30,
                      bgcolor: persona.color,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {persona.firstName[0]}
                    {persona.lastName[0]}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={persona.shortLabel}
                  secondary={persona.description}
                  primaryTypographyProps={{ fontSize: 13, fontWeight: 700 }}
                  secondaryTypographyProps={{ fontSize: 11, noWrap: true }}
                />
                {selected ? (
                  <CheckRoundedIcon color="primary" sx={{ fontSize: 18 }} />
                ) : null}
              </ListItemButton>
            );
          })}
        </List>
      </Collapse>
    </Box>
  );
}

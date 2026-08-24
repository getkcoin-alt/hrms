import { Box, Button, Chip, Divider, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Typography } from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import { useState } from "react";
import { COUNTRY_OPERATING_MODELS } from "../data/countryOperatingModels";
import { usePeopleOS } from "../context/usePeopleOS";

export default function GlobalCountrySwitcher() {
  const { country, setCountryId } = usePeopleOS();
  const [anchor, setAnchor] = useState(null);
  const open = Boolean(anchor);

  const selectCountry = (countryId) => {
    setCountryId(countryId);
    setAnchor(null);
  };

  return (
    <>
      <Button
        aria-label={`Operating market: ${country.country}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(event) => setAnchor(event.currentTarget)}
        endIcon={<ExpandMoreRoundedIcon sx={{ display: { xs: "none", lg: "block" } }} />}
        sx={{
          minWidth: { xs: 44, lg: 154 },
          height: 42,
          px: { xs: 1, lg: 1.5 },
          color: "text.primary",
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 999,
          textTransform: "none",
          boxShadow: "0 4px 14px rgba(20,20,36,.05)",
        }}
      >
        <Typography component="span" fontSize={20} lineHeight={1}>{country.flag}</Typography>
        <Box component="span" ml={1} textAlign="left" sx={{ display: { xs: "none", lg: "block" } }}>
          <Typography component="span" variant="caption" color="text.secondary" display="block" lineHeight={1}>Operating market</Typography>
          <Typography component="span" variant="body2" fontWeight={750} display="block" lineHeight={1.35}>{country.country}</Typography>
        </Box>
      </Button>
      <Menu
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        MenuListProps={{ "aria-label": "Choose operating market", sx: { py: 0.75 } }}
        PaperProps={{ sx: { width: { xs: 310, sm: 360 }, mt: 1, borderRadius: 3, boxShadow: "0 22px 65px rgba(20,20,36,.18)", border: "1px solid", borderColor: "divider" } }}
      >
        <Box px={2} py={1.25}>
          <Stack direction="row" alignItems="center" spacing={1}><PublicRoundedIcon color="primary" /><Box><Typography fontWeight={800}>Country OS</Typography><Typography variant="caption" color="text.secondary">Local vocabulary and rule pack</Typography></Box></Stack>
        </Box>
        <Divider />
        {COUNTRY_OPERATING_MODELS.map((item) => (
          <MenuItem key={item.id} selected={item.id === country.id} onClick={() => selectCountry(item.id)} sx={{ py: 1.05, px: 1.5, mx: 0.75, my: 0.25, borderRadius: 2 }}>
            <ListItemIcon sx={{ minWidth: 40 }}><Typography fontSize={21}>{item.flag}</Typography></ListItemIcon>
            <ListItemText primary={item.country} secondary={`${item.region} · ${item.currency}`} primaryTypographyProps={{ fontWeight: 720 }} />
            {item.id === country.id ? <CheckRoundedIcon color="primary" fontSize="small" /> : <Chip label={`${item.readiness}%`} size="small" variant="outlined" />}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}


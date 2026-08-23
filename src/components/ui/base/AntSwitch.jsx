import { Switch } from "@mui/material";
import { styled } from "@mui/material/styles";

const AntSwitch = styled(Switch)(() => ({
  width: 53,
  height: 28,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 2,
    "&.Mui-checked": {
      transform: "translateX(25px)",
      color: "var(--color-surface)",
      "& + .MuiSwitch-track": {
        backgroundColor: "var(--color-primary)",
        opacity: 1,
      },
    },
  },
  "& .MuiSwitch-thumb": {
    width: 24,
    height: 24,
    borderRadius: 15,
  },
  "& .MuiSwitch-track": {
    borderRadius: 14,
    backgroundColor: "var(--color-black-alpha-25)",
    opacity: 1,
  },
}));

export default AntSwitch;

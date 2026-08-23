// src/components/buttons/ButtonBase.jsx
import { Button, styled } from "@mui/material";

export const StyledButton = styled(Button)(({ theme, radius = 5 }) => ({
    borderRadius: `${radius}px`,
    width: 'fit-content',
    height: 'fit-content',
    textTransform: 'none',
    fontWeight: 500,
    backgroundColor: {theme},
}));

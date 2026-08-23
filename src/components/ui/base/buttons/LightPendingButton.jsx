// src/components/buttons/LightPendingButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-amber-50-alt3)',
    color: 'var(--color-amber-400-alt4)',
    border: 'none',
    borderRadius: '30px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-amber-100)' },
});

export const LightPendingButton = ({ children = 'Pending', ...props }) => <Styled {...props}>{children}</Styled>;

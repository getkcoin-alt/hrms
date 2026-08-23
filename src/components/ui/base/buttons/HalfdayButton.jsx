// src/components/buttons/HalfdayButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-orange-300-alt6)',
    color: 'var(--color-black)',
    border: '1px solid var(--color-orange-300-alt6)',
    borderRadius: 0,
    padding: '6px 12px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-orange-400)' },
});

export const HalfdayButton = ({ children = 'Half Day', ...props }) => <Styled {...props}>{children}</Styled>;

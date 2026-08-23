// src/components/buttons/DeclineButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-red-300-alt2)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-blue-50-alt5)',
    borderRadius: '5px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-red-400-alt2)' },
});

export const DeclineButton = ({ children = 'Decline', ...props }) => <Styled {...props}>{children}</Styled>;

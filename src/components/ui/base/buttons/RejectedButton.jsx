// src/components/buttons/RejectedButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-red-400-alt4)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-blue-50-alt5)',
    borderRadius: '5px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-red-500-alt4)' },
    '&:disabled': { backgroundColor: 'var(--color-neutral-100-alt2)',color: 'var(--color-neutral-400-alt3)', },
});

export const RejectedButton = ({ children = 'Rejected', ...props }) => <Styled {...props}>{children}</Styled>;

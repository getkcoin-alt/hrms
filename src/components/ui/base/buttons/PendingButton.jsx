// src/components/buttons/PendingButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-orange-300-alt3)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-blue-50-alt5)',
    borderRadius: '5px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-orange-400-alt2)' },
});

export const PendingButton = ({ children = 'Pending', ...props }) => <Styled {...props}>{children}</Styled>;

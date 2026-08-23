// src/components/buttons/AbsentButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-red-600-alt4)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-red-600-alt4)',
    borderRadius: 0,
    padding: '6px 12px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-red-600-alt3)' },
});

export const AbsentButton = ({ children = 'Absent', ...props }) => <Styled {...props}>{children}</Styled>;

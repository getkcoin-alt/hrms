// src/components/buttons/PresentButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-green-400)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-green-400)',
    borderRadius: 0,
    padding: '6px 12px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-green-500-alt3)' },
});

export const PresentButton = ({ children = 'Present', ...props }) => <Styled {...props}>{children}</Styled>;

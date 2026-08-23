// src/components/buttons/SaveButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-primary)',
    borderRadius: 0,
    padding: '6px 12px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-primary)' },
});

export const SaveButton = ({ children = 'Save', ...props }) => <Styled {...props}>{children}</Styled>;

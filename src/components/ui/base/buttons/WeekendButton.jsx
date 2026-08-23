// src/components/buttons/WeekendButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-orange-200-alt2)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-orange-200-alt2)',
    borderRadius: 0,
    padding: '6px 12px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-orange-300)' },
});

export const WeekendButton = ({ children = 'Weekend', ...props }) => <Styled {...props}>{children}</Styled>;

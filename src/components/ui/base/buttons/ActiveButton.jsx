// src/components/buttons/ActiveButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-blue-50-alt5)',
    borderRadius: '18px',
    padding: '0px 15px',
    fontWeight: 500,
    textTransform: 'none',
    width: 'fit-content',
    height: 'fit-content',
    '&:hover': { backgroundColor: 'var(--color-indigo-500-alt3)' },
});

export const ActiveButton = ({ children, ...props }) => <Styled {...props}>{children}</Styled>;

// src/components/buttons/LightApproveButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-teal-alpha-15)',
    color: 'var(--color-teal-600-alt2)',
    border: 'none',
    borderRadius: '30px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-teal-alpha-10)' },
});

export const LightApproveButton = ({ children = 'Approve', ...props }) => <Styled {...props}>{children}</Styled>;

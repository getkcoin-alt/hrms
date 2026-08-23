// src/components/buttons/LightBlueButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-blue-50-alt6)',
    color: 'var(--color-black)',
    border: 'none',
    borderRadius: '30px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-teal-alpha-10)' },
});

export const LightBlueButton = ({ children = 'Approve', ...props }) => <Styled {...props}>{children}</Styled>;

// src/components/buttons/PurpleOutline.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-blue-50-alt8)',
    color: 'var(--color-primary)',
    border: '1px solid var(--color-primary)',
    borderRadius: '8.5px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { border: '1px solid var(--color-primary)', backgroundColor: 'var(--color-blue-50-alt8)', },
});

export const PurpleOutline = ({ children = 'View All', ...props }) => <Styled {...props}>{children}</Styled>;

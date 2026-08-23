// src/components/buttons/TextButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'transparent',
    color: 'var(--color-cyan-500)',
    border: 'none !important',
    borderRadius: '8.5px',
    padding: '0px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'transparent !important' },
    '&:focus': { backgroundColor: 'transparent !important' },
    '.css-1pcjne4-MuiButtonBase-root-MuiButton-root': { backgroundColor: 'transparent !important' }
});

export const TextButton = ({ children = 'View All', ...props }) => <Styled {...props}>{children}</Styled>;

// src/components/buttons/DeActiveButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-red-50-alt3)',
    color: 'var(--color-red-600-alt4)',
    border: '1px solid var(--color-blue-50-alt5)',
    borderRadius: '18px',
    padding: '0px 15px',
    fontWeight: 500,
    textTransform: 'none',
    width: 'fit-content',
    height: 'fit-content',
    '&:hover': { backgroundColor: 'var(--color-red-100-alt2)' },
});

export const DeActiveButton = ({ children, ...props }) => <Styled {...props}>{children}</Styled>;

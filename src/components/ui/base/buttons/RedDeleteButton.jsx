// src/components/buttons/RedDeleteButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-red-600-alt4)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-red-600-alt4)',
    borderRadius: '0px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    width: '100%',
    '&:hover': { backgroundColor: 'var(--color-red-600-alt3)' },
});

export const RedDeleteButton = ({ children = 'Delete', ...props }) => <Styled {...props}>{children}</Styled>;

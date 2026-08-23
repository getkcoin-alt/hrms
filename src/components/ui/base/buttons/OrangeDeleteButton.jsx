// src/components/buttons/OrangeDeleteButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-orange-500-alt2)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-blue-50-alt5)',
    borderRadius: '5px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-orange-500)' },
});

export const OrangeDeleteButton = ({ children = 'Delete', ...props }) => <Styled {...props}>{children}</Styled>;

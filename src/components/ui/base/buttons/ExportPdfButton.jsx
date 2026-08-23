// src/components/buttons/ExportPdfButton.jsx
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-black)',
    border: '1px solid var(--color-blue-100-alt2)',
    borderRadius: '5px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-surface-muted)' },
});

export const ExportPdfButton = ({ children = 'Export to PDF', ...props }) => <Styled {...props}>{children}</Styled>;

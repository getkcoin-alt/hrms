// src/components/buttons/PrimaryButton.jsx   (Add New Company, Filter, Update, ThreeDot, etc.)
import { Button, styled } from "@mui/material";

const Styled = styled(Button)({
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-surface)',
    border: '1px solid var(--color-blue-50-alt5)',
    borderRadius: '5px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    alignItems: 'center',
    opacity: 1, // enabled case

    '&:hover': { 
        backgroundColor: 'var(--color-indigo-500-alt3)' 
    },

    '&:disabled': { 
        backgroundColor: 'var(--color-indigo-300-alt4)',
        color: 'var(--color-surface)',
        cursor: 'not-allowed',
        opacity: 0.4, // disabled case (adjust as needed)
    },
});

export const PrimaryButton = ({ children, ...props }) => <Styled {...props}>{children}</Styled>;

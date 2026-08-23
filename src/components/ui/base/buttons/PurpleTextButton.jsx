// src/components/buttons/PurpleTextButton.jsx
import { Button, styled } from "@mui/material";
import { Link } from 'react-router-dom'; // ✅ Added

const Styled = styled(Button)({
    backgroundColor: 'transparent',
    color: 'var(--color-indigo-300-alt2)',
    border: 'none !important',
    textDecoration: 'underline',
    borderRadius: '8.5px',
    padding: '0px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { 
        backgroundColor: 'transparent !important',
        textDecoration: 'underline',
        color: 'var(--color-primary)' // Slightly darker on hover
    },
    '&:focus': { 
        backgroundColor: 'transparent !important',
        textDecoration: 'underline' 
    },
    '.css-1pcnje4-MuiButtonBase-root-MuiButton-root': { 
        backgroundColor: 'transparent !important',
        textDecoration: 'underline'
    }
});

export const PurpleTextButton = ({ 
    children = 'View All', 
    to, 
    href, 
    component = to ? Link : undefined, // ✅ Auto Link if `to` prop
    replace = false, // ✅ Optional replace history
    ...props 
}) => (
    <Styled 
        component={component} 
        to={to} 
        href={href}
        replace={replace}
        {...props}
    >
        {children}
    </Styled>
);

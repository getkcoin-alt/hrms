// src/components/buttons/ViewAllButton.jsx
import { Button, styled } from "@mui/material";
import { Link } from 'react-router-dom';

const Styled = styled(Button)({
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-black)',
    border: '1px solid var(--color-blue-50-alt5)',
    borderRadius: '8.5px',
    padding: '5px 16px',
    fontWeight: 500,
    textTransform: 'none',
    '&:hover': { backgroundColor: 'var(--color-neutral-50-alt6)' },
});

export const ViewAllButton = ({ 
    children = 'View All', 
    to, 
    href, 
    component = to ? Link : undefined,
    replace = false,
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


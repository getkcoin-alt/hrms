// src/components/buttons/LightOrangeButton.jsx
import { Button, styled } from "@mui/material";
import { Link } from 'react-router-dom'; // ✅ Import karo

const Styled = styled(Button)({
  backgroundColor: 'var(--color-orange-300-alt6)',
  color: 'var(--color-surface)',
  border: 'none',
  borderRadius: '30px',
  padding: '5px 16px',
  fontWeight: 500,
  textTransform: 'none',
  '&:hover': {
    backgroundColor: 'var(--color-orange-300-alt6)',
    boxShadow: '0px 5px 10px var(--color-neutral-alpha-10)',
  },
});

export const LightOrangeButton = ({
  children = 'Approve',
  to,               // ← internal route (react-router)
  href,             // ← external link (a tag)
  component = to ? Link : undefined, // ← agar to diya to Link use karo
  replace = false,  // ← optional: replace history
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
// src/components/buttons/EditDropdownButton.jsx
import { Button, Box, styled } from "@mui/material";
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';

const Styled = styled(Button)({
    justifyContent: 'space-between',
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-black)',
    textTransform: 'none',
    padding: '5px 16px',
    border: 'none',
    fontWeight: 500,
});

export const EditDropdownButton = ({ children = 'Edit', ...props }) => (
    <Styled endIcon={<EditOutlinedIcon fontSize="small" />} {...props}>
        <Box sx={{ textAlign: 'left', flexGrow: 1 }}>{children}</Box>
    </Styled>
);

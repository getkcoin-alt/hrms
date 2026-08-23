// src/components/buttons/DeleteDropdownButton.jsx
import { Button, Box, styled } from "@mui/material";
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

const Styled = styled(Button)({
    justifyContent: 'space-between',
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-red-600-alt4)',
    textTransform: 'none',
    padding: '5px 16px',
    border: 'none',
    fontWeight: 500,
});

export const DeleteDropdownButton = ({ children = 'Delete', ...props }) => (
    <Styled endIcon={<DeleteOutlineIcon fontSize="small" />} {...props}>
        <Box sx={{ textAlign: 'left', flexGrow: 1 }}>{children}</Box>
    </Styled>
);

// src/components/buttons/DeleteIconButton.jsx
import { IconButton } from "@mui/material";
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

export const DeleteIconButton = (props) => (
    <IconButton sx={{ color: 'var(--color-red-600-alt4)' }} {...props}>
        <DeleteOutlineIcon />
    </IconButton>
);

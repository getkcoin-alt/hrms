import { IconBtn } from '../base/CustomButton'; import MoreVertIcon from '@mui/icons-material/MoreVert'; import { Menu, MenuItem } from "@mui/material";
import { useState } from 'react';

export default function ActionMenu({ onEdit, onDelete }) {
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    return (
        <>
            <IconBtn onClick={(e) => setAnchorEl(e.currentTarget)}>
                <MoreVertIcon />
            </IconBtn>
            <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
                <MenuItem onClick={() => { onEdit(); setAnchorEl(null); }}>
                    Edit
                </MenuItem>
                <MenuItem onClick={() => { onDelete(); setAnchorEl(null); }} sx={{ color: 'error.main' }}>
                    Delete
                </MenuItem>
            </Menu>
        </>
    );
}

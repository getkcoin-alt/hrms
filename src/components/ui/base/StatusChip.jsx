import { Chip } from "@mui/material";

export default function StatusChip({ status }) {
    const isActive = status === 'Active';
    return (
        <Chip
            label={status}
            size="small"
            color={isActive ? 'primary' : 'error'}
            sx={{
                fontWeight: 500,
                width: 70,
                fontSize: '0.75rem',
            }}
        />
    );
}

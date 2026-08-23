// src/components/ui/CustomButton.jsx
import { Button, IconButton } from "@mui/material";

export const PurpleButton = (props) => (
    <Button
        variant="contained"
        color="primary"
        size={props.size || "medium"}
        startIcon={props.startIcon}
        {...props}
        sx={{ ...props.sx, fontWeight: 600 }}
    />
);

export const GreyButton = (props) => (
    <Button
        variant="outlined"
        size={props.size || "medium"}
        {...props}
        sx={{
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-secondary)',
            '&:hover': { borderColor: 'var(--color-neutral-200-alt7)', bgcolor: 'var(--color-neutral-50-alt6)' },
            ...props.sx,
        }}
    />
);

export const OrangeButton = (props) => (
    <Button
        variant="contained"
        color="secondary"
        size={props.size || "medium"}
        {...props}
        sx={{ fontWeight: 600, ...props.sx }}
    />
);

export const IconBtn = (props) => (
    <IconButton
        size={props.size || "small"}
        {...props}
        sx={{
            borderRadius: 2,
            color: 'var(--color-primary)',
            '&:hover': { bgcolor: 'var(--color-violet-alpha-8)' },
            ...props.sx,
        }}
    />
);

import { Card, CardContent, Typography, Box } from "@mui/material";

export default function DashboardCard({ title, value, icon, color, onClick }) {
    return (
        <Card
            onClick={onClick}
            sx={{
                background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
                color: 'var(--color-surface)',
                borderRadius: 2,
                cursor: 'pointer',
                '&:hover': { transform: 'translateY(-4px)', transition: '0.3s' },
            }}
        >
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>{title}</Typography>
                    <Typography variant="h4" fontWeight="bold">{value}</Typography>
                </Box>
                <Box sx={{ fontSize: 40 }}>{icon}</Box>
            </CardContent>
            <Box sx={{ px: 2, pb: 1, textAlign: 'right' }}>
                <Typography variant="caption">View More →</Typography>
            </Box>
        </Card>
    );
}

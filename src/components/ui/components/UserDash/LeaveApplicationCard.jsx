import { Card, CardContent, Typography, Stack, Box, Avatar } from "@mui/material";
import { PurpleTextButton } from '../../base/buttons';

export default function LeaveApplicationCard({ count = 0, list = [] }) {
  // Agar real list pass hui to use karo, warna dummy for now
  const leaveApps = list.length > 0
    ? list.slice(0, 2) // sirf 2 dikhane hain
    : count > 0
      ? Array(Math.min(count, 2)).fill().map((_, i) => ({
        id: i,
        name: `Employee ${i + 1}`,
        designation: 'Employee',
        status: i === 0 ? 'Pending' : 'Approved'
      }))
      : [];

  return (
    <Card sx={{ borderRadius: 1, boxShadow: 1, height: '100%' }}>
      <CardContent sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)">
            Leave Application
            {count > 0 && (
              <Box component="span" sx={{ ml: 1.5, color: 'var(--color-cyan-600-alt3)', fontWeight: 'bold' }}>
                ({count})
              </Box>
            )}
          </Typography>
          <PurpleTextButton to="/leave-management" />
        </Box>

        <Stack spacing={2.5} sx={{
          flexGrow: 1,
          justifyContent: leaveApps.length === 0 ? "center" : "flex-start",
          alignItems: leaveApps.length === 0 ? "center" : "stretch",
        }}>
          {leaveApps.length > 0 ? (
            leaveApps.map((app, i) => (
              <Box
                key={app.id || i}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                sx={{
                  pb: 1.5,
                  borderBottom: i < leaveApps.length - 1 ? '1px solid var(--color-surface-soft)' : 'none'
                }}
              >
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar
                    src={app.image}
                    alt={app.name}
                    sx={{ width: 38, height: 38, bgcolor: 'var(--color-primary)' }}
                  >
                    {app.name?.[0]?.toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" fontWeight="bold" color="var(--color-neutral-800-alt2)">
                      {app.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {app.designation || app.role || 'Employee'}
                    </Typography>
                  </Box>
                </Box>
                <Typography
                  sx={{
                    textTransform: 'capitalize'
                  }}
                  variant="body2"
                  fontWeight="bold"
                  px={2}
                  py={1}
                  borderRadius={3}
                  color={app.status.toUpperCase() === 'PENDING' ? 'var(--color-amber-600)' : app.status.toUpperCase() === 'APPROVED' ? 'var(--color-green-700-alt2)' : 'var(--color-red-600)'}
                  bgcolor={app.status.toUpperCase() === 'PENDING' ? 'var(--color-amber-100-alt2)' : app.status.toUpperCase() === 'APPROVED' ? 'var(--color-green-100)' : 'var(--color-red-100)'}
                >
                  {app.status || 'Pending'}
                </Typography>
              </Box>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
              No Pending Leave Applications
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
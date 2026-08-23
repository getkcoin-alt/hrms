// components/ui/components/UserDash/LatestMembersCard.jsx
import { Card, CardContent, Typography, Stack, Box, Avatar, Divider } from "@mui/material";
import { PurpleTextButton } from '../../base/buttons';
import { formatDateDMY, formatDateReadable } from "../../../../utils/dateFormat";

export default function LatestMembersCard({ members = [] }) {
  // Agar API se data nahi aa raha to sample data (remove later)
  const displayMembers = members.length > 0
    ? members
    : [
      {
        name: "Mr. Max Poll",
        designation: "UI/UX Designer",
        joinedAt: "2024-07-03T00:00:00.000Z",
        image: null
      },
      {
        name: "Mr. Jeck",
        designation: "Sr. Software Engineer",
        joinedAt: "2024-07-03T00:00:00.000Z",
        image: null
      },
      {
        name: "Mr. Leo",
        designation: "Flutter Developer",
        joinedAt: "2024-07-03T00:00:00.000Z",
        image: null
      },
    ];

  return (
    <Card sx={{
      borderRadius: 1,
      boxShadow: 1,
      height: '100%',
      overflow: 'hidden'
    }}>
      <CardContent sx={{ pb: 2 }}>
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2
        }}>
          <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)">
            Latest Members
          </Typography>
          {/* <PurpleTextButton to="/employees" /> adjust route as needed */}
        </Box>

        <Stack spacing={2}>
          {displayMembers.slice(0, 4).map((member, index) => ( // max 5 dikhayenge
            <Box key={index}>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                sx={{ py: 1.2 }}
              >
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar
                    src={member.image}
                    alt={member.name}
                    sx={{
                      width: 38,
                      height: 38,
                      bgcolor: 'var(--color-primary)',
                      fontWeight: 'bold'
                    }}
                  >
                    {member.name?.split(' ').map(n => n[0]).join('').slice(0, 1).toUpperCase()}
                  </Avatar>

                  <Box>
                    <Typography variant="body" fontWeight="600" color="var(--color-neutral-800-alt2)">
                      {member.name}
                    </Typography>
                    <Typography variant="body2" color="primary.main" fontWeight={500}>
                      {member.designation}
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="body2" color="text.secondary">
                  {member.joinedAt
                    ? formatDateReadable(member.joinedAt, "-")
                    : "-"}
                </Typography>
              </Box>

              {index < displayMembers.length - 1 && (
                <Divider sx={{ borderColor: 'var(--color-surface-soft)' }} />
              )}
            </Box>
          ))}
        </Stack>

        {displayMembers.length === 0 && (
          <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
            No new members yet
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

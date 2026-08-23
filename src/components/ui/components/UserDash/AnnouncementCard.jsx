import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  Divider,
  Avatar,
} from "@mui/material";
import { PurpleTextButton } from "../../base/buttons";
import { formatDateDMY, formatDateReadable } from "../../../../utils/dateFormat";

export default function AnnouncementCard({ data = [] }) {
  // console.log(data)
  return (
    <Card sx={{ borderRadius: 1, boxShadow: 1, height: "100%" }}>
      <CardContent sx={{ pb: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
          mb={2}
        >
          <Typography
            variant="h6"
            fontWeight="bold"
            color="var(--color-neutral-800-alt2)"
          >
            Announcements
          </Typography>
          <PurpleTextButton to="/announcement" />
        </Box>

        <Stack spacing={2.5}>
          {data.length > 0 ? (
            data.slice(0, 2).map((item, index) => (
              <Box key={item.announcementId || index}>
                {/* Title + Publisher Avatar + Name */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 0.8,
                  }}
                >
                  <Avatar
                    src={item.publishedBy?.image} // ← fixed: now uses actual value (null = no image, shows initial)
                    alt={item.publishedBy?.name}
                    sx={{
                      width: 32,
                      height: 32,
                      bgcolor: "var(--color-primary)",
                    }}
                  >
                    {item.publishedBy?.name?.[0]?.toUpperCase() || "?"}
                  </Avatar>

                  <Box>
                    <Typography
                      variant="subtitle1"
                      fontWeight="bold"
                      color="var(--color-neutral-800-alt2)"
                    >
                      {item.title || "Announcement"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      by {item.publishedBy?.name || "Admin"}
                    </Typography>
                  </Box>
                </Box>

                {/* Date */}
                <Typography
                  variant="body2"
                  color="var(--color-primary)"
                  sx={{ mb: 1 }}
                >
                  {item.date
                    ? formatDateReadable(item.date)
                    : "Date not available"}
                </Typography>

                {/* Description (agar dikhana chahte ho) */}
                {item.description && (
                  <>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1.5 }}
                      display='flex'
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={700}
                      >
                        Description: &nbsp;
                      </Typography>
                      {item.description.length > 35
                        ? item.description.substring(0, 35) + "..."
                        : item.description}
                    </Typography>
                  </>
                )}

                {index < data.slice(0, 2).length - 1 && (
                  <Divider sx={{ my: 2 }} />
                )}
              </Box>
            ))
          ) : (
            <Box sx={{ py: 4, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                No Announcements Found
              </Typography>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

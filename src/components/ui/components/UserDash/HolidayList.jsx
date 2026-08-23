import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  Divider,
  Tooltip,
} from "@mui/material";
import { PurpleTextButton } from "../../base/buttons";
import { LightBlueButton } from "../../base/buttons/LightBlueButton";
import { format } from "date-fns";
import { formatDateReadable } from "../../../../utils/dateFormat";

const MAX_HOLIDAY_NAME_LENGTH = 24;

const getTruncatedHolidayName = (name = "") => {
  if (name.length <= MAX_HOLIDAY_NAME_LENGTH) return name;
  return `${name.slice(0, MAX_HOLIDAY_NAME_LENGTH)}...`;
};

export default function HolidayList({ data = [] }) {
  return (
    <Card sx={{ borderRadius: 1, boxShadow: 1, height: "100%" }}>
      <CardContent>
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
            Upcoming Holidays
          </Typography>
          <PurpleTextButton to="/holiday" />
        </Box>

        <Stack spacing={3} pt={2}>
          <Box sx={{ height: "200px" }}>
            {data.length > 0 ? (
              data.slice(0, 3).map((holiday, i) => {
                const holidayName = holiday?.holidayName || "-";
                const isLongName =
                  holidayName !== "-" &&
                  holidayName.length > MAX_HOLIDAY_NAME_LENGTH;
                const displayName = getTruncatedHolidayName(holidayName);

                return (
                  <Box key={i}>
                    <Box
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      {isLongName ? (
                        <Tooltip title={holidayName} arrow>
                          <Typography sx={{ cursor: "pointer" }}>
                            {displayName}
                          </Typography>
                        </Tooltip>
                      ) : (
                        <Typography>{displayName}</Typography>
                      )}

                      <LightBlueButton>
                        {holiday?.date ? formatDateReadable(holiday.date, "-") : "-"}
                      </LightBlueButton>
                    </Box>

                    {i < Math.min(data.length, 3) - 1 && <Divider sx={{ my: 2 }} />}
                  </Box>
                );
              })
            ) : (
              <Box
                display="flex"
                justifyContent="center"
                height={100}
                alignItems="center"
              >
                <Typography>No Upcoming holidays found</Typography>
              </Box>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
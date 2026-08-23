import { Card, CardContent, Typography, Stack, Box } from "@mui/material";
import Employee1 from "/assets/images/dummy-user.png";
import { useState } from "react";
import { PurpleTextButton } from "../../base/buttons";
import BirthdaysDialog from "../dialog/BirthdaysDialog";
import Lottie from "lottie-react";
// import confettiAnimation from "../../../../../public/assets/lottie/confetti.json"



export default function UpcomingBirthdays({ data = [] }) {
  const [open, setOpen] = useState(false);
  const isTodayBirthday = (date) => {
    if (!date) return false;

    const today = new Date();
    const dob = new Date(date);

    return (
      today.getDate() === dob.getDate() &&
      today.getMonth() === dob.getMonth()
    );
  };

  return (
    <Card sx={{ borderRadius: 1, boxShadow: 1, height: "100%" }}>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }} mb={2}>
          <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)">
            Upcoming Birthdays
          </Typography>
          <PurpleTextButton onClick={() => setOpen(true)} />
        </Box>
        <Stack spacing={3} pt={2}>
          {data.length > 0 ? (
            data.slice(0, 4).map((b, i) => (
              <Box
                key={i}
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <Box display="flex" alignItems="center" gap={2}>
                  <img
                    src={b.image ? b.image : Employee1}
                    alt="avatar"
                    style={{
                      width: 32,
                      height: 32,
                      border: "1px solid var(--color-indigo-500)",
                      borderRadius: "50%",
                      objectFit: "contain",
                    }}
                    onError={(e) => (e.target.src = Employee1)}
                  />
                  <Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography fontWeight="bold">{b.name}</Typography>

                      {isTodayBirthday(b.birthday) && (
                        <Box sx={{ width: 40, height: 40 }}>
                          <Stack>
                            {/* <Lottie animationData={confettiAnimation} loop={true} /> */}
                          </Stack>
                        </Box>
                      )}
                    </Box>
                    <Typography variant="body2" color="var(--color-blue-300-alt3)">
                      {b.designation}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="primary">
                  {b.birthday || "-"}
                </Typography>
              </Box>
            ))
          ) : (
            <Box display="flex" justifyContent="center" height={100} alignItems='center'>
              <Typography>No Upcoming Birthday found</Typography>
            </Box>
          )}
        </Stack>
      </CardContent>
      <BirthdaysDialog open={open} onClose={() => setOpen(false)} />
    </Card>
  );
}

import { Card, CardContent, Typography, Stack, Box, Divider } from "@mui/material";
import { format } from "date-fns";
import { PurpleTextButton } from "../../base/buttons";
import { LightBlueButton } from "../../base/buttons/LightBlueButton";

const formatDate = (dateValue) => {
  const parsedDate = new Date(dateValue);
  return Number.isNaN(parsedDate.getTime()) ? "-" : format(parsedDate, "dd-MM-yyyy");
};

export default function UpcomingAppraisals({ data = [] }) {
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
          <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)">
            Upcoming Appraisals
          </Typography>
          <PurpleTextButton to="/appraisals" />
        </Box>

        <Stack spacing={3} pt={2}>
          <Box sx={{ height: "200px" }}>
            {data.length > 0 ? (
              data.slice(0, 3).map((appraisal, index) => (
                <Box key={appraisal.appraisalId || `${appraisal.employeeUserId || "emp"}-${index}`}>
                  <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
                    <Typography noWrap>
                      {appraisal.employeeName || appraisal.name || "Employee"}
                    </Typography>
                    <LightBlueButton>{formatDate(appraisal.appraisalDate || appraisal.date)}</LightBlueButton>
                  </Box>

                  {typeof appraisal.appraisalPercentage === "number" && (
                    <Typography variant="body2" color="text.secondary" mt={1}>
                      Appraisal: {appraisal.appraisalPercentage}%
                    </Typography>
                  )}

                  {index < data.slice(0, 3).length - 1 && <Divider sx={{ my: 2 }} />}
                </Box>
              ))
            ) : (
              <Box display="flex" justifyContent="center" height="100%" alignItems="center">
                <Typography>No Upcoming appraisals found</Typography>
              </Box>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

import { Box, Grid, Typography } from "@mui/material";

// Components
import WelcomeCard from "../../components/ui/components/UserDash/WelcomeCard";
import AttendanceCard from "../../components/ui/components/UserDash/AttendanceCard";
import LeaveApplicationCard from "../../components/ui/components/UserDash/LeaveApplicationCard";
import AnnouncementCard from "../../components/ui/components/UserDash/AnnouncementCard";
import UpcomingBirthdays from "../../components/ui/components/UserDash/UpcomingBirthdays";
import HolidayList from "../../components/ui/components/UserDash/HolidayList";
import DepartmentSection from "../../components/ui/components/UserDash/DepartmentSection";
import TotalEmployeeCard from "../../components/ui/components/UserDash/TotalEmployeeCard";
import { userdashboardService } from "../../api/services/dashboard.service";
import LatestMembersCard from "../../components/ui/components/UserDash/LatestMembersCard";
import CardShimmer from "../../components/common/shimmer/CardShimmer";
import useSmartFetch from "../../hooks/useSmartFetch";

export default function Dashboard() {
  const {
    data: dashboardData,
    loading,
    refreshing,
    error,
  } = useSmartFetch("user-dashboard", () => userdashboardService.getDashboard(), {
    select: (response) => response?.data || {},
    showBackgroundError: true,
  });

  if (loading) {
    return (
      <Box>
        <Grid container spacing={2} pb={3}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 8 }}>
            <Grid container spacing={2} height="100%">
              <Grid size={{ xs: 12, md: 6 }} height="100%">
                <CardShimmer height={120} lines={2} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }} height="100%">
                <CardShimmer height={120} lines={2} />
              </Grid>
            </Grid>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  if (error || !dashboardData) {
    return (
      <Box sx={{ textAlign: "center", py: 10, color: "error.main" }}>
        <Typography variant="h6">
          {error || "No dashboard data available"}
        </Typography>
        {refreshing && (
          <Typography variant="body2" sx={{ mt: 1 }} color="text.secondary">
            Refreshing in the background...
          </Typography>
        )}
      </Box>
    );
  }

  // Destructure actual API fields
  const {
    welcome = {},
    departments = [],
    attendance = { summary: { present: 0, halfday: 0, absent: 0 } },
    announcements = [],
    upcomingBirthdays = [],
    upcomingHolidays = [],
    leaveApplicationList = [],
  } = dashboardData;

  const totalDepartments = departments.length;
  const attendanceStats = attendance.summary || {
    present: 0,
    halfday: 0,
    absent: 0,
  };

  return (
    <Box>
      <Grid container spacing={2} pb={3}>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 4 }}>
          {/* <WelcomeCard
            name={welcome.name}
            designation={welcome.designation}
            image={welcome.image}
          />{" "} */}
          <WelcomeCard welcome={welcome} />
          {/* ← Pass props; update WelcomeCard if needed */}
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <DepartmentSection
            total={totalDepartments}
            departments={departments}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <TotalEmployeeCard leaveStats={dashboardData?.leaveStats || {}} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 4 }}>
          <AttendanceCard
            stats={attendanceStats}
            dateWise={dashboardData?.attendance?.dateWise || []}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 8 }}>
          <Grid container spacing={2} height="100%">
            <Grid size={{ xs: 12, md: 6 }} height="100%">
              <LatestMembersCard
                members={dashboardData?.latestMemberList || []}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }} height="100%">
              <LeaveApplicationCard
                count={leaveApplicationList.length}
                list={leaveApplicationList}
              />
            </Grid>
          </Grid>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <AnnouncementCard data={announcements} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <UpcomingBirthdays data={upcomingBirthdays} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <HolidayList data={upcomingHolidays} />
        </Grid>
      </Grid>
    </Box>
  );
}

import { Box, Grid, Typography } from "@mui/material";
import adminDashboardService from '../../api/services/adminDashboard.service';

// Components
import WelcomeCard from '../../components/ui/components/AdminDash/WelcomeCard';
import AttendanceCard from '../../components/ui/components/AdminDash/AttendanceCard';
import DailyAttendanceChart from '../../components/ui/components/AdminDash/DailyAttendanceChart';
import LeaveApplicationCard from '../../components/ui/components/AdminDash/LeaveApplicationCard';
import AnnouncementCard from '../../components/ui/components/AdminDash/AnnouncementCard';
import UpcomingBirthdays from '../../components/ui/components/AdminDash/UpcomingBirthdays';
import HolidayList from '../../components/ui/components/AdminDash/HolidayList';
import UpcomingAppraisals from '../../components/ui/components/AdminDash/UpcomingAppraisals';
import DepartmentSection from '../../components/ui/components/AdminDash/DepartmentSection';
import TotalEmployeeCard from '../../components/ui/components/AdminDash/TotalEmployeeCard';
import CardShimmer from "../../components/common/shimmer/CardShimmer";
import useSmartFetch from "../../hooks/useSmartFetch";

export default function Dashboard() {
  const {
    data: dashboardData,
    loading,
    refreshing,
    error,
  } = useSmartFetch("admin-dashboard", () => adminDashboardService.getDashboard(), {
    showBackgroundError: true,
  });

  if (loading && !dashboardData) {
    return (
      <Box>
        <Grid container spacing={2} pb={3}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg:4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 6, lg:4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 6, lg:4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 8 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <CardShimmer height={120} lines={2} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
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
          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  if (error || !dashboardData) {
    return (
      <Box sx={{ textAlign: 'center', py: 3, color: 'error.main' }}>
        <Typography variant="h6">
          {error || "No dashboard data available"}
        </Typography>
        {refreshing ? (
          <Typography variant="body2" sx={{ mt: 1 }} color="text.secondary">
            Refreshing in the background...
          </Typography>
        ) : ''}
      </Box>
    );
  }

  // Safe destructuring with good defaults
  const {
    totalEmployees = 0,
    totalDepartments = 0,
    attendanceStats = { present: 0, halfday: 0, absent: 0 },
    charts = { departmentAttendance: { xAxis: [], yAxis: [] } },
    leaveApplication = 0,
    leaveApplicationList = [],
    announcements = [],
    upcomingBirthdays = [],
    upcomingHolidays = [],
    upcomingAppraisals = [],
    appraisalList = [],
    appraisals = [],
    employees = [],
    departments = [],
  } = dashboardData;

  const upcomingAppraisalsData =
    upcomingAppraisals || appraisalList || appraisals || [];

  // Filter out null/undefined departments
  const validDepartments = departments.filter(Boolean); // removes null, undefined, empty string

  return (
    <Box>
      <Grid container spacing={2} pb={3}>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 4 }}>
          <WelcomeCard />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <DepartmentSection total={totalDepartments} departments={validDepartments} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <TotalEmployeeCard total={totalEmployees} employees={employees} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 4 }}>
          <AttendanceCard stats={attendanceStats} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 8 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <DailyAttendanceChart 
                data={charts?.departmentAttendance || { xAxis: [], yAxis: [] }} 
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <LeaveApplicationCard 
                count={leaveApplication} 
                // Bonus: list bhi pass kar sakte ho agar card mein list dikhani ho
                list={leaveApplicationList} 
              />
            </Grid>
          </Grid>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <AnnouncementCard data={announcements || []} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <UpcomingBirthdays data={upcomingBirthdays || []} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <HolidayList data={upcomingHolidays || []} />
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
          <UpcomingAppraisals data={upcomingAppraisalsData} />
        </Grid>

      </Grid>
    </Box>
  );
}

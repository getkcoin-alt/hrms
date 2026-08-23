// src/pages/Dashboard.jsx (or jo bhi file hai)
import { Box, Grid, Typography, Card, CardContent, Select, MenuItem } from "@mui/material";
import StatCardHorizontal from "../../components/ui/components/Dashboard/StatCardHorizontal";
import CompaniesRegisterLineChart from "../../components/charts/CompaniesRegisterLineChart";
import EarningLineChart from "../../components/charts/EarningLineChart";
import GlobalTable from "../../components/common/GlobalTable";
import {
  ActiveButton,
  DeActiveButton,
  ViewAllButton,
} from "../../components/ui/base/buttons";
import { useState } from "react";
import dashboardService from "../../api/services/dashboard.service";
import { companyService } from "../../api";
import planService from "../../api/services/plan.service";
import CardShimmer from "../../components/common/shimmer/CardShimmer";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import useSmartFetch from "../../hooks/useSmartFetch";
import { formatDateDMY } from "../../utils/dateFormat";

export default function Dashboard() {
  // For chart filters (optional future use)
  // const [activeFilter, setActiveFilter] = useState("month");
  const [earningMonthFilter, setEarningMonthFilter] = useState(new Date().getMonth() + 1);
  const [earningYearFilter, setEarningYearFilter] = useState(new Date().getFullYear());
  const {
    data: dashboardData,
    loading,
  } = useSmartFetch(
    `superadmin-dashboard:${earningMonthFilter}:${earningYearFilter}`,
    () => dashboardService.getDashboard(earningMonthFilter, earningYearFilter),
    { select: (response) => response, showBackgroundError: true },
  );

  const {
    data: companyResult,
  } = useSmartFetch(
    "superadmin-dashboard-companies",
    () => companyService.getCompanies({ page: 1, limit: 5 }),
    { select: (response) => response, showBackgroundError: true },
  );

  const {
    data: plansResult,
  } = useSmartFetch(
    "superadmin-dashboard-plans",
    () => planService.getPlans({ page: 1, limit: 5 }),
    { select: (response) => response, showBackgroundError: true },
  );

  const companyData = (companyResult?.data.slice(0,5) || []).map((item) => ({
    id: item.companyId || "",
    companyName: item.companyName || "",
    login: 0,
    plan: item.plan
      ? `${item.plan}${item.planType ? ` ( ${item.planType} )` : ""}`
      : "",
    createdAt: item.createdAt
      ? formatDateDMY(item.createdAt, "")
      : "",
    status: item.status || "",
    country: item.country || "",
    phoneNumber: item.phoneNumber || "",
    currency: item.currency || "",
    adminId: item.userId || "",
    employeeCount: item.employeeCount ?? 0,
    subscription: item.subscription || "",
    price: item.price ?? "",
  }));

  const plansData = (plansResult?.plans.slice(0,5) || []).map((item) => ({
    ...item,
    planName: item.plan,
    planId: item.planId,
    originalFeatures: item.features || [],
  }));

  const counts = dashboardData?.counts ?? {};
  const charts = dashboardData?.charts ?? {};

  const columns = [
    { id: "id", label: "Company Id" },
    { id: "companyName", label: "Company Name" },

    {
      id: "plan",
      label: "Plan",
      renderCell: (row) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            justifyContent: "space-between",
          }}
        >
          {row.plan || "-"}
        </Box>
      ),
    },

    { id: "createdAt", label: "Created At" },

    // {
    //   id: "status",
    //   label: "Status",
    //   sortable: true,
    //   renderCell: (row) =>
    //     row.status === "Active" ? (
    //       <ActiveButton sx={{ cursor: "text" }}>Active</ActiveButton>
    //     ) : (
    //       <DeActiveButton sx={{ cursor: "text" }}>Deactivate</DeActiveButton>
    //     ),
    // },
  ];

  const plansColumns = [
    {
      id: "planName",
      label: "Plan Name",
    },
    {
      id: "userLimit",
      label: "User Limit",
      render: (row) => row.userLimit || "—",
    },
    {
      id: "pricePerMonth",
      label: "Price (Per Month)",
      renderCell: (row) => (row.pricePerMonth ? `₹${row.pricePerMonth}` : "—"),
    },
    {
      id: "pricePerYear",
      label: "Price (Per Year)",
      renderCell: (row) => (row.pricePerYear ? `₹${row.pricePerYear}` : "—"),
    },
  ];

  if (loading && !dashboardData?.counts) {
    return (
      <Box>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 12, md: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 4 }}>
            <CardShimmer height={120} lines={2} />
          </Grid>
        </Grid>
        <Grid container spacing={2} mt={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <CardShimmer  height={120} lines={2} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <CardShimmer  height={120} lines={2} />
          </Grid>
        </Grid>
        <Box mt={3}>
          <TableShimmer rows={5} columns={5} />
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <Grid container spacing={2}>
        {/* Stat Cards - Dynamic */}
        <Grid size={{ xs: 12, sm: 12, md: 4 }}>
          <StatCardHorizontal
            title="Total Companies"
            // count={String(counts?.totalCompanies)}
            count={`${(counts?.totalCompanies ?? '0.00')}`}
            icon="/assets/icons/TotalCompanies.svg"
            linkTo="/companies"
            color="var(--color-cyan-600)"
            gradient="false"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4 }}>
          <StatCardHorizontal
            title="Weekly Active Companies"
            // count={String(counts?.weeklyActiveCompanies)}
            count={`${(counts?.weeklyActiveCompanies ?? '0.00')}`}
            icon="/assets/icons/ActiveCompanies.svg"
            linkTo="/companies"
            color="var(--color-indigo-400-alt2)"
            gradient="false"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4 }}>
          <StatCardHorizontal
            title="Total Income"
            // count={`₹${counts?.totalIncome.toLocaleString()}`}
            count={`₹${(counts?.totalIncome ?? '0.00')}`}
            icon="/assets/icons/TotalIncome.svg"
            linkTo="/invoices"
            color="var(--color-orange-400)"
            gradient="false"
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} mt={3}>
        {/* Weekly Active Companies Chart */}
        {/* <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 1, height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography variant="h6" fontWeight="bold">
                  Weekly Active Companies
                </Typography>
                <Select
                  size="small"
                  value={activeFilter}
                  onChange={(e) => setActiveFilter(e.target.value)}
                >
                  <MenuItem value="day">Day</MenuItem>
                  <MenuItem value="week">Week</MenuItem>
                  <MenuItem value="month">Month</MenuItem>
                </Select>
              </Box>
              <WeeklyActiveBarChart
                labels={charts.activeCompanies.xAxis}
                data={charts.activeCompanies.yAxis}
              />
            </CardContent>
          </Card>
        </Grid> */}

        {/* Companies Registered Chart */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 1, height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography variant="h6" fontWeight="bold">
                  Companies Registered
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Registered this month
                </Typography>
              </Box>
              <CompaniesRegisterLineChart
                labels={charts?.registeredCompanies?.xAxis}
                data={charts?.registeredCompanies?.yAxis}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Earnings Chart */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 1, height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography variant="h6" fontWeight="bold">
                  Earnings
                </Typography>
                <Box display='flex' gap={2}>
                  <Select
                    size="small"
                    value={earningMonthFilter}
                    onChange={(e) => setEarningMonthFilter(e.target.value)}
                  >
                    <MenuItem value={1}>January</MenuItem>
                    <MenuItem value={2}>February</MenuItem>
                    <MenuItem value={3}>March</MenuItem>
                    <MenuItem value={4}>April</MenuItem>
                    <MenuItem value={5}>May</MenuItem>
                    <MenuItem value={6}>June</MenuItem>
                    <MenuItem value={7}>July</MenuItem>
                    <MenuItem value={8}>August</MenuItem>
                    <MenuItem value={9}>September</MenuItem>
                    <MenuItem value={10}>October</MenuItem>
                    <MenuItem value={11}>November</MenuItem>
                    <MenuItem value={12}>December</MenuItem>
                  </Select>
                  <Select
                    size="small"
                    value={earningYearFilter}
                    onChange={(e) => setEarningYearFilter(e.target.value)}
                  >
                    <MenuItem value={2026}>2026</MenuItem>
                    <MenuItem value={2025}>2025</MenuItem>
                    <MenuItem value={2024}>2024</MenuItem>
                    <MenuItem value={2023}>2023</MenuItem>
                    <MenuItem value={2022}>2022</MenuItem>
                    <MenuItem value={2021}>2021</MenuItem>
                    <MenuItem value={2020}>2020</MenuItem>
                    <MenuItem value={2019}>2019</MenuItem>
                    <MenuItem value={2018}>2018</MenuItem>
                    <MenuItem value={2017}>2017</MenuItem>
                  </Select>
                </Box>
              </Box>
              <EarningLineChart
                labels={charts?.earnings?.xAxis}
                data={charts?.earnings?.yAxis}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Contact Requests Table - Real Data */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 1, height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography variant="h6" fontWeight="bold">
                  Companies
                </Typography>
                <ViewAllButton to="/companies" />
              </Box>
              <GlobalTable
                columns={columns}
                data={companyData}
                pagination={false}
                showSearch={false}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 1, height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography variant="h6" fontWeight="bold">
                  Subscription Plans
                </Typography>
                <ViewAllButton to="/subscription-plans" />
              </Box>
              <GlobalTable
                columns={plansColumns}
                data={plansData}
                pagination={false}
                showSearch={false}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

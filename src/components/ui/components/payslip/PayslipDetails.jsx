import React from "react";
import { Box, Typography, Grid, Paper, Divider } from "@mui/material";

export default function
  PayslipDetails({ payslip }) {
  if (!payslip) return null;

  const {
    company,
    employee,
    payroll,
    earnings = [],
    deductions = [],
    totalEarnings = 0,
    totalDeductions = 0,
    netSalary = 0,
  } = payslip;

  const salaryMonth = payroll
    ? `${new Date(0, payroll.month - 1).toLocaleString("default", {
      month: "long",
    })}, ${payroll.year}`
    : "—";

  const otherEarnings = earnings?.filter(
    (item) => !item.description?.toLowerCase().includes("basic"),
  );

  return (
    <Box>
      {/* Payslip Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Box />
        <Typography variant="h6" fontWeight={700}>
          PAYSLIP FOR THE MONTH OF {salaryMonth.toUpperCase()}
        </Typography>

        <Box textAlign={{ xs: "left", md: "right" }}>
          <Typography variant="h6" color="primary" fontWeight={600}>
            PAYSLIP #{payroll?.payrollId || "—"}
          </Typography>
          <Typography variant="body2">Salary Month: {salaryMonth}</Typography>
        </Box>
      </Box>

      {/* Company & Employee Info */}
      <Box my={3}>
        <Grid container spacing={4} alignItems="flex-start">
          <Grid size={{ xs: 12, md: 2 }}>
            <Box sx={{
              width: 80,
              bgcolor: "var(--color-indigo-50-alt4)",
              p: 2,
              borderBottom: "1px solid var(--color-border)",
            }}>
              {company?.logo ? (
                <img
                  src={`${company.logo}`}
                  alt="Company Logo"
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              ) : (
                <img
                  src="/assets/icons/scriza.svg"
                  alt="Company Logo"
                  style={{ width: "100%", height: "100%" }}
                />
              )}
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Typography variant="h6" fontWeight={600}>
              {company?.name || "Company Name"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {company?.address || "Company Address"}
            </Typography>
          </Grid>

          <Grid
            size={{ xs: 12, md: 5 }}
            sx={{ textAlign: { xs: "left", md: "right" } }}
          >
            <Typography variant="h6" fontWeight={600}>
              {employee?.name || "Employee Name"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {employee?.designation || "—"}
              <br />
              Employee ID: {employee?.employeeId || "—"}
              <br />
            </Typography>
          </Grid>
        </Grid>
      </Box>

      {/* Earnings & Deductions */}
      <Grid container spacing={3}>
        {/* Earnings */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" fontWeight={600} mb={1.5}>
            Earnings
          </Typography>

          <Paper variant="outlined" sx={{ overflow: "hidden" }}>
            <Box
              sx={{
                bgcolor: "var(--color-indigo-50-alt4)",
                p: 2,
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <Grid container>
                <Grid size={{ xs: 8 }}>
                  <Typography fontWeight={600}>Description</Typography>
                </Grid>
                <Grid size={{ xs: 4 }} sx={{ textAlign: "right" }}>
                  <Typography fontWeight={600}>Amount</Typography>
                </Grid>
              </Grid>
            </Box>

            {otherEarnings.map((item, index) => (
              <Box
                key={index}
                sx={{
                  p: 2,
                  bgcolor: index % 2 === 0 ? "var(--color-neutral-50-alt6)" : "var(--color-surface)",
                  borderBottom: "1px solid var(--color-border)",
                }}
              >
                <Grid container>
                  <Grid size={{ xs: 8 }}>{item.name || "Allowance"}</Grid>
                  <Grid size={{ xs: 4 }} sx={{ textAlign: "right" }}>
                    ₹ {Number(item.amount || 0).toLocaleString("en-IN")}
                  </Grid>
                </Grid>
              </Box>
            ))}

            <Box sx={{ p: 2, bgcolor: "var(--color-indigo-50-alt4)" }}>
              <Grid container>
                <Grid size={{ xs: 8 }}>
                  <Typography fontWeight={700}>Total Earnings</Typography>
                </Grid>
                <Grid size={{ xs: 4 }} sx={{ textAlign: "right" }}>
                  <Typography fontWeight={700}>
                    ₹ {Number(totalEarnings).toLocaleString("en-IN")}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        {/* Deductions */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="h6" fontWeight={600} mb={1.5}>
            Deductions
          </Typography>

          <Paper variant="outlined" sx={{ overflow: "hidden" }}>
            <Box
              sx={{
                bgcolor: "var(--color-indigo-50-alt4)",
                p: 2,
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <Grid container>
                <Grid size={{ xs: 8 }}>
                  <Typography fontWeight={600}>Description</Typography>
                </Grid>
                <Grid size={{ xs: 4 }} sx={{ textAlign: "right" }}>
                  <Typography fontWeight={600}>Amount</Typography>
                </Grid>
              </Grid>
            </Box>

            {deductions.length > 0 ? (
              deductions.map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 2,
                    bgcolor: index % 2 === 0 ? "var(--color-neutral-50-alt6)" : "var(--color-surface)",
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <Grid container>
                    <Grid size={{ xs: 8 }}>
                      {item.description || "Deduction"}
                    </Grid>
                    <Grid size={{ xs: 4 }} sx={{ textAlign: "right" }}>
                      ₹ {Number(item.amount || 0).toLocaleString("en-IN")}
                    </Grid>
                  </Grid>
                </Box>
              ))
            ) : (
              <Box
                sx={{
                  p: 2,
                  bgcolor: "var(--color-neutral-50-alt6)",
                  borderBottom: "1px solid var(--color-border)",
                }}
              >
                <Grid container>
                  <Grid size={{ xs: 8 }}>No Deductions</Grid>
                  <Grid size={{ xs: 4 }} sx={{ textAlign: "right" }}>
                    ₹ 0
                  </Grid>
                </Grid>
              </Box>
            )}

            <Box sx={{ p: 2, bgcolor: "var(--color-indigo-50-alt4)" }}>
              <Grid container>
                <Grid size={{ xs: 8 }}>
                  <Typography fontWeight={700}>Total Deductions</Typography>
                </Grid>
                <Grid size={{ xs: 4 }} sx={{ textAlign: "right" }}>
                  <Typography fontWeight={700} color="error.main">
                    ₹ {Number(totalDeductions).toLocaleString("en-IN")}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Net Salary */}
      <Box my={4}>
        <Typography variant="h5" fontWeight={700}>
          Net Salary: ₹{Number(netSalary).toLocaleString("en-IN")}{" "}
          <Typography component="span" variant="body1" color="text.secondary">
            ({numberToWords(netSalary)} Only.)
          </Typography>
        </Typography>
      </Box>

      <Divider sx={{ my: 4 }} />
    </Box>
  );
}

function numberToWords(num) {
  num = Math.round(Number(num));
  if (!num) return "Zero";

  const belowTwenty = [
    "", "One", "Two", "Three", "Four", "Five", "Six",
    "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
    "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen"
  ];

  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty",
    "Sixty", "Seventy", "Eighty", "Ninety"
  ];

  const getWords = (n) => {
    if (n < 20) return belowTwenty[n];
    if (n < 100)
      return tens[Math.floor(n / 10)] + (n % 10 ? " " + belowTwenty[n % 10] : "");
    if (n < 1000)
      return (
        belowTwenty[Math.floor(n / 100)] +
        " Hundred" +
        (n % 100 ? " " + getWords(n % 100) : "")
      );
    return "";
  };

  let result = "";

  if (num >= 10000000) {
    result += getWords(Math.floor(num / 10000000)) + " Crore ";
    num %= 10000000;
  }

  if (num >= 100000) {
    result += getWords(Math.floor(num / 100000)) + " Lakh ";
    num %= 100000;
  }

  if (num >= 1000) {
    result += getWords(Math.floor(num / 1000)) + " Thousand ";
    num %= 1000;
  }

  if (num > 0) {
    result += getWords(num);
  }

  return result.trim();
}
import { useContext, useEffect, useRef } from "react"; import { Card, CardContent, Typography, Box } from "@mui/material";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { ThemeContext } from "../../../../theme/ThemeContext.jsx";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function AttendanceCard({ stats = null }) {
  const { themeKey } = useContext(ThemeContext);
  const chartInstanceRef = useRef(null);

  const present = stats?.present || 0;
  const halfday = stats?.halfday || 0;
  const absent = stats?.absent || 0;
  const total = present + halfday + absent;

  const chartData = {
    labels: ["Present", "Absent", "Half Day"],
    datasets: [
      {
        data: [present, absent, halfday],
        backgroundColor: ["#36a57f", "#da5553", "#f5c542"],
      },
    ],
  };

  const options = {
    cutout: "40%",
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    animation: false,
  };

  useEffect(() => {
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <Card sx={{ borderRadius: 1, boxShadow: 1, height: "100%" }}>
      <CardContent>
        <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)">
          Today's Attendances{" "}
          {total > 0 && (
            <Box
              component="span"
              sx={{ ml: 2, color: "var(--color-cyan-600-alt3)", fontWeight: "bold" }}
            >
              {total}
            </Box>
          )}
        </Typography>

        <Box
          sx={{
            height: "200px",
            mt: 3,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Doughnut key={themeKey} data={chartData} options={options} />
        </Box>

        <Box sx={{ display: "flex", gap: 2, mt: 5, flexWrap: "wrap", justifyContent: 'space-evenly' }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: "#189368",
              }}
            />
            <Typography variant="caption" sx={{ fontSize: "0.8rem" }}>
              Present
            </Typography>
            <Typography variant="caption" fontWeight="bold" color="#189368">
              {present}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: "#be3c3a",
              }}
            />
            <Typography variant="caption" sx={{ fontSize: "0.8rem" }}>
              Absent
            </Typography>
            <Typography variant="caption" fontWeight="bold" color="#be3c3a">
              {absent}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: "#f5c542",
              }}
            />
            <Typography variant="caption" sx={{ fontSize: "0.8rem" }}>
              Half Day
            </Typography>
            <Typography variant="caption" fontWeight="bold" color="#f5c542">
              {halfday}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

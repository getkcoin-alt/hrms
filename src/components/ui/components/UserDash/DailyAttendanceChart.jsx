import { useEffect, useRef } from 'react'; import { Card, CardContent, Typography, Box } from "@mui/material";
import { useContext } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { getThemeColors } from '../../../../utils/chartUtils';
import { ThemeContext } from '../../../../theme/ThemeContext.jsx';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function DailyAttendanceChart({ data = {} }) {
  const { themeKey } = useContext(ThemeContext);
  const colors = getThemeColors(themeKey);
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const departments = (data.xAxis || []).slice(0, 5); // Max 5 depts
  const attendance = (data.yAxis || []).slice(0, 5);

  // ✅ Safe data validation
  const hasValidData = departments.length > 0 && attendance.length > 0 && 
    departments.length === attendance.length;

  const chartData = {
    labels: hasValidData ? departments : ['No Data'],
    datasets: [{
      label: 'Attendance',
      data: hasValidData ? attendance.map(v => Number(v) || 0) : [0],
      backgroundColor: (context) => {
        try {
          const value = context.parsed?.y || 0;
          return value >= 70
            ? colors['color-indigo-300']
            : colors['color-blue-200-alt3'];
        } catch {
          return colors['color-blue-200-alt3'];
        }
      },
      borderRadius: { topLeft: 12, topRight: 12 },
      borderSkipped: false,
      barThickness: 20,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: colors['color-neutral-600-alt3'], font: { size: 10 } },
      },
      y: { display: true, min: 0, max: 100, ticks: { stepSize: 20 } }
    },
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
    <Card sx={{ borderRadius: 1, boxShadow: 1, height: '100%', overflow: 'hidden' }}>
      <CardContent sx={{ pb: 4 }}>
        <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)" sx={{ fontSize: '1.1rem' }}>
          Daily Attendance (Department Wise)
        </Typography>
        <Box sx={{ mt: 3, height: hasValidData ? '280px' : '200px' }}>
          {hasValidData ? (
              <div ref={chartRef} style={{ height: '100%', position: 'relative' }}>
              <Bar key={themeKey} data={chartData} options={options} />
              </div>
          ) : (
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'text.secondary', textAlign: 'center', gap: 0.75, px: 2 }}>
              <Typography variant="body2" fontWeight={600}>No attendance marked for today</Typography>
              <Typography variant="caption">Attendance will appear once marked.</Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

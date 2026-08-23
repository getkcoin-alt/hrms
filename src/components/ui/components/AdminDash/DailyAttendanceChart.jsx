// import { useEffect, useRef, useContext } from 'react';
// import { Card, CardContent, Typography, Box } from "@mui/material";
// import { Pie } from 'react-chartjs-2';
// import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
// import { generateThemeSliceColors, getThemeColors } from '../../../../utils/chartUtils';
// import { ThemeContext } from '../../../../theme/ThemeContext.jsx';

// ChartJS.register(ArcElement, Tooltip, Legend);

// export default function DailyAttendanceChart({ data = {} }) {
//   const { themeKey } = useContext(ThemeContext);
//   const colors = getThemeColors(themeKey);
//   const chartRef = useRef(null);
//   const chartInstanceRef = useRef(null);

//   const departments = Array.isArray(data.xAxis) ? data.xAxis : [];
//   const attendance = Array.isArray(data.yAxis) ? data.yAxis : [];
//   const count = Math.min(departments.length, attendance.length);
//   const labels = departments.slice(0, count);
//   const values = attendance.slice(0, count);

//   const hasValidData =
//     labels.length > 0 && values.length > 0 && labels.length === values.length;

//   const parsedData = values.map((v) => {
//     const num = Number(v);
//     return Number.isFinite(num) ? num : 0;
//   });

//   const hasNonZeroData = parsedData.some((v) => v > 0);
//   const sliceColors = generateThemeSliceColors(labels.length, colors);

//   const chartData = {
//     labels: hasValidData ? labels : ['No Data'],
//     datasets: [
//       {
//         label: 'Attendance',
//         data: hasValidData ? parsedData : [1],
//         backgroundColor: hasValidData
//           ? sliceColors
//           : [colors['color-blue-200-alt3']],
//         borderWidth: 1,
//       },
//     ],
//   };

//   const options = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         display: false,
//         position: 'bottom',
//       },
//     },
//     animation: false,
//   };

//   useEffect(() => {
//     return () => {
//       if (chartInstanceRef.current) {
//         chartInstanceRef.current.destroy();
//         chartInstanceRef.current = null;
//       }
//     };
//   }, []);

//   return (
//     <Card sx={{ borderRadius: 1, boxShadow: 1, height: '100%', overflow: 'hidden' }}>
//       <CardContent sx={{ pb: 4 }}>
//         <Typography
//           variant="h6"
//           fontWeight="bold"
//           color="var(--color-neutral-800-alt2)"
//           sx={{ fontSize: '1.1rem' }}
//         >
//           Daily Attendance (Department Wise)
//         </Typography>

//         <Box sx={{ mt: 3, height: hasValidData ? '280px' : '200px' }}>
//           {hasValidData && hasNonZeroData ? (
//             <div ref={chartRef} style={{ height: '100%', position: 'relative' }}>
//               <Pie key={themeKey} data={chartData} options={options} />
//             </div>
//           ) : (
//             <Box
//               sx={{
//                 height: '100%',
//                 display: 'flex',
//                 flexDirection: 'column',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 color: 'text.secondary',
//                 textAlign: 'center',
//                 gap: 0.75,
//                 px: 2,
//               }}
//             >
//               <Typography variant="body2" fontWeight={600}>No attendance marked for today</Typography>
//               <Typography variant="caption">Attendance will appear once marked.</Typography>
//             </Box>
//           )}
//         </Box>
//       </CardContent>
//     </Card>
//   );
// }







import { useEffect, useRef, useContext } from 'react';
import { Card, CardContent, Typography, Box } from "@mui/material";
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { generateThemeSliceColors, getThemeColors } from '../../../../utils/chartUtils';
import { ThemeContext } from '../../../../theme/ThemeContext.jsx';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function DailyAttendanceChart({ data = {} }) {
  const { themeKey } = useContext(ThemeContext);
  const colors = getThemeColors(themeKey);
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const departments = Array.isArray(data.xAxis) ? data.xAxis : [];
  const attendance = Array.isArray(data.yAxis) ? data.yAxis : [];
  const count = Math.min(departments.length, attendance.length);
  const labels = departments.slice(0, count);
  const values = attendance.slice(0, count);

  const hasValidData =
    labels.length > 0 && values.length > 0 && labels.length === values.length;

  const parsedData = values.map((v) => {
    const num = Number(v);
    return Number.isFinite(num) ? num : 0;
  });

  const hasNonZeroData = parsedData.some((v) => v > 0);
  const sliceColors = generateThemeSliceColors(labels.length, colors);

  const chartData = {
    labels: hasValidData ? labels : ['No Data'],
    datasets: [
      {
        label: 'Attendance',
        data: hasValidData ? parsedData : [1],
        backgroundColor: hasValidData
          ? sliceColors
          : [colors['color-blue-200-alt3']],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
        position: 'bottom',
      },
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
        <Typography
          variant="h6"
          fontWeight="bold"
          color="var(--color-neutral-800-alt2)"
          sx={{ fontSize: '1.1rem' }}
        >
          Daily Attendance (Department Wise)
        </Typography>

        <Box sx={{ mt: 3, height: '280px' }}>
          {hasValidData && hasNonZeroData ? (
            <div ref={chartRef} style={{ height: '100%', position: 'relative' }}>
              <Pie key={themeKey} data={chartData} options={options} />
            </div>
          ) : (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center', // vertical center
                alignItems: 'center',     // horizontal center
                textAlign: 'center',
                color: 'text.secondary',
                px: 2,
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                No attendance marked for today
              </Typography>

              <Typography variant="caption">
                Attendance will appear once marked.
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}












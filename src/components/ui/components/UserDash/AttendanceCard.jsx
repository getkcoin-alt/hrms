import { useEffect, useState } from "react"; import { Card, CardContent, Typography, Box, IconButton } from "@mui/material";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { format } from "date-fns";
import { Tooltip } from "@mui/material";
// Styled classes (MUI sx ke through bhi kar sakte ho, lekin yeh zyada clean hai)
const calendarStyles = {
  width: "100%",
  border: 'none !important',

  ".react-calendar": {
    width: "100%",
    border: 'none !important',
    fontFamily: "inherit",
  },
  ".react-calendar__navigation": {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.7rem",
  },
  ".react-calendar__navigation__label": {
    fontSize: "1.1rem",
    fontWeight: "bold",
    color: "var(--color-neutral-800-alt2)",
    cursor: "pointer",
    "&:hover": { color: "var(--color-primary)" },
  },
  ".react-calendar__month-view__weekdays__weekday abbr": {
    textDecoration: "none",
    fontWeight: 500,
    color: "var(--color-text-secondary)",
  },
  ".react-calendar__tile": {
    height: "40px", // adjust as needed
    padding: "6px",
    border: "1px solid var(--color-surface-soft)",
    borderRadius: 0,
    background: "var(--color-surface)",
    color: 'var(--color-black) !important',
    "&:hover": {
      color: 'var(--color-surface) !important',
      backgroundColor: "var(--color-indigo-500-alt5)",
    },
  },
  ".react-calendar__tile--now": {
    background: "var(--color-blue-50-alt4)",
    fontWeight: 600,
    color: "var(--color-black)",
    "&:hover": {
      backgroundColor: "var(--color-blue-50-alt4)",
      fontWeight: 600,
      color: "var(--color-black) !important",
    },
  },
  ".status-dot-container": {
    display: "flex !important",
    justifyContent: "center !important",
    alignItems: "center !important",
  },
  ".status-dot": {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    display: "block",
  },
  ".present": { backgroundColor: "#36a57f" },
  ".absent": { backgroundColor: "#dc3545" },
  ".holiday": { backgroundColor: "#ffc107" },
  ".halfday": { backgroundColor: "#e7902c" },
  ".upcoming": { backgroundColor: "#bcbcbc" },
  ".leave": { backgroundColor: "#3CAEA3" }, // 🟢 teal (recommended)
};

export default function AttendanceCard({ dateWise = [] }) {
  const [currentDate, setCurrentDate] = useState(new Date()); // default current month

  // API se dateWise data (example format: "2026-02-01")
  const attendanceData = dateWise || [];

  const getStatusForDate = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentDateOnly = new Date(date);
    currentDateOnly.setHours(0, 0, 0, 0);
    const formatted = format(date, "yyyy-MM-dd");
    const record = attendanceData.find((entry) => entry.date === formatted);
    if (currentDateOnly > today) {
      return "upcoming";
    }
    return record ? record.status : null; // 'present', 'absent', 'holiday' etc.
  };

  // Month navigation
  const prevMonth = () => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() - 1);
      return newDate;
    });
  };

  const nextMonth = () => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + 1);
      return newDate;
    });
  };

  const monthName = format(currentDate, "MMMM yyyy");

  useEffect(() => {
    const tiles = document.querySelectorAll(".react-calendar__tile");

    tiles.forEach((tile) => {
      const date = tile.querySelector("abbr")?.getAttribute("aria-label");

      if (!date) return;

      const parsedDate = new Date(date);
      const status = getStatusForDate(parsedDate);

      if (!status) return;

      const statusLabelMap = {
        present: "Present",
        absent: "Absent",
        holiday: "Holiday",
        halfday: "Half Day",
        upcoming: "Upcoming",
        // ✅ ADD THIS
        leave: "Leave",
      };

      tile.title = `${statusLabelMap[status]}`;
    });
  }, [attendanceData, currentDate]);

  // Legend
  const Legend = () => (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        gap: 3,
        mt: 2,
        flexWrap: "wrap",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box sx={{ ...calendarStyles[".status-dot"], bgcolor: "#36a57f" }} />
        <Typography variant="caption">Present</Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box sx={{ ...calendarStyles[".status-dot"], bgcolor: "#ffc107" }} />
        <Typography variant="caption">Holiday</Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box sx={{ ...calendarStyles[".status-dot"], bgcolor: "#e7902c" }} />
        <Typography variant="caption">Half Day</Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box sx={{ ...calendarStyles[".status-dot"], bgcolor: "#dc3545" }} />
        <Typography variant="caption">Absent</Typography>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box sx={{ ...calendarStyles[".status-dot"], bgcolor: "#8b5cf6" }} />
        <Typography variant="caption">Leave</Typography>
      </Box>
    </Box>
  );

  return (
    <Card sx={{ borderRadius: 1, boxShadow: 1, height: "100%", width: "100%" }}>
      <CardContent>
        <Box sx={calendarStyles[".react-calendar__navigation"]}>
          <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)" gutterBottom>
            Attendance
          </Typography>

          <IconButton onClick={prevMonth} size="small">
            <ChevronLeftIcon />
          </IconButton>

          <Typography
            variant="subtitle1"
            fontWeight="bold"
            sx={{ cursor: "not-allowed" }}
          // Yahan future mein month dropdown ya modal khol sakte ho
          >
            {monthName}
          </Typography>

          <IconButton onClick={nextMonth} size="small">
            <ChevronRightIcon />
          </IconButton>
        </Box>



        {/* Calendar */}
        <Box sx={{ "& .react-calendar": { ...calendarStyles } }}>
          <Calendar
            activeStartDate={currentDate}
            value={currentDate}
            showNavigation={false}
            tileContent={({ date, view }) => {
              if (view !== "month") return null;

              const status = getStatusForDate(date);
              if (!status) return null;

              return (
                <Box className="status-dot-container">
                  <Box
                    className={`status-dot ${status}`}
                    sx={calendarStyles[".status-dot"]}
                  />
                </Box>
              );
            }}
            // tileContent={({ date, view }) =>
            //   view === "month" && (
            //     <Box className="status-dot-container">
            //       {(() => {
            //         const status = getStatusForDate(date);
            //         if (!status) return null;
            //         return (
            //           <Box
            //             className={`status-dot ${status}`}
            //             sx={calendarStyles[".status-dot"]}
            //           />
            //         );
            //       })()}
            //     </Box>
            //   )
            // }
            tileClassName={({ view }) =>
              view === "month" ? "custom-tile" : null
            }
            formatShortWeekday={(locale, date) => format(date, "EEE")[0]} // S M T W T F S
          />
        </Box>

        <Legend />

        {/* Optional: Summary numbers bhi dikha sakte ho */}
        {/* <Box sx={{ mt: 2, textAlign: "center" }}>
          <Typography variant="caption" color="text.secondary">
            Present: {stats?.present || 0} | Absent: {stats?.absent || 0} |
            Halfday: {stats?.halfday || 0}
          </Typography>
        </Box> */}
      </CardContent>
    </Card>
  );
}

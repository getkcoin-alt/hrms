import { Box, Typography, Avatar } from "@mui/material";
import { PurpleTextButton } from "../../base/buttons";

export default function TotalEmployeeCard({ leaveStats = {} }) {
  const { totalLeaves = 0, byType = [] } = leaveStats;
  const visibleTypes = (Array.isArray(byType) ? byType : []).filter(Boolean);

  return (
    <Box
      sx={{
        bgcolor: "var(--color-surface)",
        borderRadius: 2,
        p: 3,
        boxShadow: "0 4px 20px var(--color-black-alpha-8)",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h6" fontWeight="bold" color="var(--color-neutral-800-alt2)">
          Total Leave{" "}
          <Box component="span" sx={{ color: "var(--color-primary)", fontWeight: "bold" }}>
            {totalLeaves}
          </Box>
        </Typography>

        <PurpleTextButton to="/leave-management" />
      </Box>

      {/* Leave Types - Dynamic */}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            md: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          },
          alignContent: "start",
          flexGrow: 1,
        }}
      >
        {visibleTypes.length > 0 ? (
          visibleTypes.map((leave, index) => (
            <Box
              key={leave.leaveTypeId || leave.leaveTypeName || index}
              sx={{
                textAlign: "center",
                border: "1px solid var(--color-neutral-100-alt4)",
                boxShadow: "0 4px 12px var(--color-indigo-alpha-10)",
                borderRadius: 2,
                p: 2,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                "&:hover": {
                  border: "1px solid var(--color-indigo-500-alt2)",
                  transform: "translateY(-2px)",
                  transition: "all 0.2s ease",
                },
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: leave.remaining > 0 ? "var(--color-primary)" : "var(--color-red-400-alt6)",
                  mx: "auto",
                  mb: 1.5,
                  fontSize: "0.9rem",
                  fontWeight: "bold",
                }}
              >
                {leave.remaining}
              </Avatar>

              <Typography variant="body2" fontWeight={600} color="var(--color-neutral-800-alt2)" noWrap>
                {leave.leaveTypeName}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                {leave.used}/{leave.total}
              </Typography>
            </Box>
          ))
        ) : (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ py: 4, textAlign: "center", width: "100%", gridColumn: "1 / -1", }}

          >
            No leave types available
          </Typography>
        )}
      </Box>
    </Box>
  );
}

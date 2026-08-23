import { Box, Typography, Avatar, Tooltip } from "@mui/material";
import { PurpleTextButton } from "../../base/buttons";

export default function DepartmentSection({ total = 0, departments = [] }) {
  const visibleDepartments = (Array.isArray(departments) ? departments : [])
    .filter(Boolean)
    .slice(0, 3);

  return (
    <Box
      sx={{
        bgcolor: "var(--color-surface)",
        borderRadius: 2,
        py: 3,
        boxShadow: "0 4px 12px var(--color-black-alpha-8)",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Typography
          variant="h6"
          fontWeight="bold"
          color="var(--color-neutral-800-alt2)"
        >
          Department{" "}
          <Box
            component="span"
            sx={{ color: "var(--color-cyan-600-alt3)", fontWeight: "bold" }}
          >
            {total}
          </Box>
        </Typography>
        <PurpleTextButton to="/departments" />
      </Box>

      {/* Departments List */}
      <Box
        sx={{
          px: 2,
          pb: 2,
          pt: 1,
          display: "grid",
          gap: 2,
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            sm: "repeat(3, minmax(0, 1fr))",
            md: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          },
          alignContent: "start",
        }}
      >
        {visibleDepartments.map((dept, index) => (
          <Tooltip
            key={dept.departmentId || index}
            title={dept.department}
            arrow
            placement="bottom"
            slotProps={{
              tooltip: {
                sx: {
                  bgcolor: "var(--color-neutral-800-alt2)", // 👈 background change
                  color: "#fff", // text color (optional)
                  fontSize: "12px",
                },
              },
              arrow: {
                sx: {
                  color: "var(--color-neutral-800-alt2)", // 👈 arrow ka color bhi same karo
                },
              },
            }}
          >
            <Box
              sx={{
                textAlign: "center",
                border: "1px solid var(--color-neutral-100-alt4)",
                boxShadow: "0 4px 12px var(--color-indigo-alpha-10)",
                borderRadius: 1,
                p: 2,
                cursor: "pointer",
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
                  width: { xs: 40, sm: 44 },
                  height: { xs: 40, sm: 44 },
                  bgcolor: "var(--color-indigo-alpha-12)",
                  mx: "auto",
                  mb: 1.5,
                  "& img": { objectFit: "contain" },
                }}
              >
                {dept?.image ? (
                  <img
                    src={dept?.image}
                    alt={dept.department}
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "block",
                    }}
                  />
                ) : (
                  <Typography color="var(--color-surface)" fontWeight="bold">
                    {dept.department?.trim()?.[0]?.toUpperCase()}
                  </Typography>
                )}
              </Avatar>

              <Typography
                variant="body2"
                fontWeight="600"
                color="var(--color-neutral-800-alt2)"
                noWrap
                sx={{ width: "100%" }}
              >
                {dept.department
                  ? dept.department.length > 8
                    ? dept.department.slice(0, 8) + "..."
                    : dept.department
                  : "Unknown"}
              </Typography>
            </Box>
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
}

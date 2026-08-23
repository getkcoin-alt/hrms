import { Box, Typography, Avatar } from "@mui/material";
import { PurpleTextButton } from "../../base/buttons";

export default function TotalEmployeeCard({ total = 0, employees }) {
  const visibleEmployees = (Array.isArray(employees) ? employees : [])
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
          alignItems: "flex-start",
          mb: 1,
        }}
      >
        <Typography
          variant="h6"
          fontWeight="bold"
          color="var(--color-neutral-800-alt2)"
        >
          Total Employee{" "}
          <Box
            component="span"
            sx={{ color: "var(--color-cyan-600-alt3)", fontWeight: "bold" }}
          >
            {total}
          </Box>
        </Typography>
        <PurpleTextButton to="/employees" />
        {/* <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: "var(--color-cyan-600)",
              }}
            />
            <Typography variant="body2" color="text.secondary">
              Male
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: "var(--color-orange-300-alt5)",
              }}
            />
            <Typography variant="body2" color="text.secondary">
              Female
            </Typography>
          </Box>
        </Stack> */}
      </Box>

      {/* Avatars + New joiners badge */}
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
        {visibleEmployees.map((employee, index) => (
          <Box
            key={index}
            sx={{
              bgcolor: "var(--color-surface)",
              borderRadius: 1,
              border: "1px solid var(--color-neutral-100-alt4)",
              boxShadow: "0 4px 12px var(--color-indigo-alpha-10)",
              p: 2,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              "&:hover": {
                border: "1px solid var(--color-indigo-500-alt2)",
                transform: "translateY(-2px)",
                transition: "all 0.2s ease",
              },
            }}
          >
            <Avatar
              src={employee.image}
              alt={employee.firstName}
              sx={{
                width: { xs: 44, sm: 50 },
                height: { xs: 44, sm: 50 },
                border: "2px solid var(--color-neutral-50-alt4)",
                bgcolor: "var(--color-indigo-400)",
                "& img": { objectFit: "contain" },
              }}
            />
            <Typography variant="body2" mt={1} noWrap sx={{ width: "100%", textAlign: "center" }}>
              {employee.firstName || employee.name || "Employee"}
            </Typography>
            {/* <Box
              sx={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                bgcolor: `${employee.gender === "male" ? "var(--color-cyan-600)" : "var(--color-orange-300-alt5)"}`,
                border: "2px solid var(--color-surface)",
              }}
            /> */}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// import { useState, useEffect, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//     Box,
//     Typography,
//     Grid,
//     Paper,
//     Chip,
//     LinearProgress,
//     styled,
// } from "@mui/material";
// import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
// import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
// import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
// import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
// import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
// import SearchIcon from "@mui/icons-material/Search";
// import httpClient from "../../api/httpClient";

// const SearchInput = styled("input")({
//     width: "100%",
//     maxWidth: 360,
//     padding: "10px 14px 10px 38px",
//     border: "1.5px solid var(--color-border-strong)",
//     borderRadius: "10px",
//     fontSize: "0.875rem",
//     fontFamily: "inherit",
//     backgroundColor: "var(--color-surface)",
//     "&:focus": {
//         outline: "none",
//         borderColor: "var(--color-primary)",
//     },
// });

// export default function JobOpenings() {
//     const navigate = useNavigate();
//     const [jobs, setJobs] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [search, setSearch] = useState("");

//     useEffect(() => {
//         fetchJobs();
//     }, []);

//     const fetchJobs = async () => {
//         try {
//             setLoading(true);
//             const res = await httpClient.get("/admin/sdk/jobs");
//             if (res?.success) {
//                 setJobs(res.data || []);
//             }
//         } catch {
//             // handled by httpClient
//         } finally {
//             setLoading(false);
//         }
//     };

//     const filteredJobs = useMemo(() => {
//         if (!search.trim()) return jobs;
//         const q = search.toLowerCase();
//         return jobs.filter(
//             (j) =>
//                 j.title?.toLowerCase().includes(q) ||
//                 j.companyName?.toLowerCase().includes(q) ||
//                 j.location?.toLowerCase().includes(q),
//         );
//     }, [jobs, search]);

//     if (loading) {
//         return (
//             <Box>
//                 <LinearProgress />
//                 <Typography sx={{ mt: 2, textAlign: "center", color: "text.secondary" }}>
//                     Loading job openings...
//                 </Typography>
//             </Box>
//         );
//     }

//     return (
//         <Box>
//             {/* Header */}
//             <Box
//                 sx={{
//                     display: "flex",
//                     justifyContent: "space-between",
//                     alignItems: "center",
//                     mb: 3,
//                     flexWrap: "wrap",
//                     gap: 2,
//                 }}
//             >
//                 <Box>
//                     <Typography variant="h5" fontWeight={700}>
//                         Job Openings
//                     </Typography>
//                     <Typography variant="body2" color="text.secondary">
//                         Explore current openings across the organization.
//                     </Typography>
//                 </Box>
//                 <Box sx={{ position: "relative" }}>
//                     <SearchIcon
//                         sx={{
//                             position: "absolute",
//                             left: 12,
//                             top: "50%",
//                             transform: "translateY(-50%)",
//                             fontSize: 18,
//                             color: "#999",
//                         }}
//                     />
//                     <SearchInput
//                         placeholder="Search jobs..."
//                         value={search}
//                         onChange={(e) => setSearch(e.target.value)}
//                     />
//                 </Box>
//             </Box>

//             {/* Job Count */}
//             <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
//                 {filteredJobs.length} position{filteredJobs.length !== 1 ? "s" : ""} available
//             </Typography>

//             {/* Jobs Grid */}
//             {filteredJobs.length === 0 ? (
//                 <Paper
//                     elevation={0}
//                     sx={{
//                         p: 6,
//                         textAlign: "center",
//                         borderRadius: 2,
//                         border: "1px solid var(--color-border)",
//                     }}
//                 >
//                     <WorkOutlineIcon sx={{ fontSize: 56, color: "#ddd", mb: 1 }} />
//                     <Typography variant="h6" color="text.secondary">
//                         No openings found
//                     </Typography>
//                     <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
//                         {search ? "Try different search terms." : "Check back later for new positions."}
//                     </Typography>
//                 </Paper>
//             ) : (
//                 <Grid container spacing={2.5}>
//                     {filteredJobs.map((job) => (
//                         <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={job._id}>
//                             <Paper
//                                 elevation={0}
//                                 onClick={() => navigate(`/job-openings/view/${job._id}`)}
//                                 sx={{
//                                     p: 3,
//                                     borderRadius: 3,
//                                     border: "1px solid var(--color-border)",
//                                     cursor: "pointer",
//                                     transition: "all 0.2s ease",
//                                     "&:hover": {
//                                         transform: "translateY(-3px)",
//                                         boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
//                                         borderColor: "var(--color-primary)",
//                                     },
//                                 }}
//                             >
//                                 {/* Header */}
//                                 <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 2 }}>
//                                     <Box
//                                         sx={{
//                                             width: 44,
//                                             height: 44,
//                                             borderRadius: 2,
//                                             bgcolor: "#f3e8ff",
//                                             display: "flex",
//                                             alignItems: "center",
//                                             justifyContent: "center",
//                                             flexShrink: 0,
//                                             overflow: "hidden",
//                                         }}
//                                     >
//                                         {job.companyLogo ? (
//                                             <img
//                                                 src={job.companyLogo}
//                                                 alt=""
//                                                 style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 8 }}
//                                             />
//                                         ) : (
//                                             <WorkOutlineIcon sx={{ color: "#7c3aed", fontSize: 22 }} />
//                                         )}
//                                     </Box>
//                                     <Box sx={{ flex: 1, minWidth: 0 }}>
//                                         <Typography variant="body1" fontWeight={700} noWrap>
//                                             {job.title}
//                                         </Typography>
//                                         <Typography variant="caption" color="text.secondary">
//                                             {job.companyName}
//                                         </Typography>
//                                     </Box>
//                                     <Chip
//                                         label="Active"
//                                         size="small"
//                                         sx={{
//                                             bgcolor: "#e8f5e9",
//                                             color: "#2e7d32",
//                                             fontWeight: 600,
//                                             fontSize: "0.7rem",
//                                         }}
//                                     />
//                                 </Box>

//                                 {/* Tags */}
//                                 <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 2 }}>
//                                     {job.location && (
//                                         <Chip
//                                             icon={<LocationOnOutlinedIcon sx={{ fontSize: "14px !important" }} />}
//                                             label={job.location}
//                                             size="small"
//                                             variant="outlined"
//                                             sx={{ fontSize: "0.75rem", borderColor: "#e5e7eb" }}
//                                         />
//                                     )}
//                                     {job.experienceYears > 0 && (
//                                         <Chip
//                                             icon={<AccessTimeIcon sx={{ fontSize: "14px !important" }} />}
//                                             label={`${job.experienceYears}+ yrs`}
//                                             size="small"
//                                             variant="outlined"
//                                             sx={{ fontSize: "0.75rem", borderColor: "#e5e7eb" }}
//                                         />
//                                     )}
//                                     {job.openings > 0 && (
//                                         <Chip
//                                             icon={<PeopleOutlineIcon sx={{ fontSize: "14px !important" }} />}
//                                             label={`${job.openings} openings`}
//                                             size="small"
//                                             variant="outlined"
//                                             sx={{ fontSize: "0.75rem", borderColor: "#e5e7eb" }}
//                                         />
//                                     )}
//                                 </Box>

//                                 {/* Footer */}
//                                 <Box
//                                     sx={{
//                                         display: "flex",
//                                         justifyContent: "space-between",
//                                         alignItems: "center",
//                                         pt: 1.5,
//                                         borderTop: "1px solid var(--color-border)",
//                                     }}
//                                 >
//                                     <Typography variant="body2" fontWeight={700} color="var(--color-primary)">
//                                         {job.salary ? `${Number(job.salary).toLocaleString("en-IN")} / yr` : "Competitive"}
//                                     </Typography>
//                                     <Typography variant="caption" color="text.secondary">
//                                         {job.createdAt || ""}
//                                     </Typography>
//                                 </Box>
//                             </Paper>
//                         </Grid>
//                     ))}
//                 </Grid>
//             )}
//         </Box>
//     );
// }


import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Typography,
    Chip,
    LinearProgress,
    styled,
} from "@mui/material";
import GlobalTable from "../../components/common/GlobalTable";
import { PrimaryButton } from "../../components/ui/base/buttons";
import httpClient from "../../api/httpClient";

const SearchInput = styled("input")({
    padding: "8px 14px",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "6px",
    fontSize: "0.875rem",
    width: 240,
    "&:focus": {
        outline: "none",
        borderColor: "var(--color-primary)",
    },
});

export default function JobOpenings() {
    const navigate = useNavigate();

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            setLoading(true);

            const res = await httpClient.get("/admin/sdk/jobs");

            if (res?.success) {
                setJobs(res.data || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredJobs = useMemo(() => {
        if (!search.trim()) return jobs;

        const q = search.toLowerCase();

        return jobs.filter(
            (job) =>
                job.title?.toLowerCase().includes(q) ||
                job.companyName?.toLowerCase().includes(q) ||
                job.location?.toLowerCase().includes(q)
        );
    }, [jobs, search]);

    const columns = [
        {
            id: "srNo",
            label: "S No.",
            minWidth: 60,
            renderCell: (_, idx) => `${idx + 1}.`,
        },
        {
            id: "title",
            label: "Job Title",
            minWidth: 200,
            renderCell: (row) => (
                <Typography variant="body2" fontWeight={600}>
                    {row.title}
                </Typography>
            ),
        },
        {
            id: "companyName",
            label: "Company",
            minWidth: 180,
            renderCell: (row) => row.companyName || "-",
        },
        {
            id: "location",
            label: "Location",
            minWidth: 160,
            renderCell: (row) => row.location || "-",
        },
        {
            id: "experienceYears",
            label: "Experience",
            minWidth: 120,
            renderCell: (row) =>
                row.experienceYears
                    ? `${row.experienceYears}+ Years`
                    : "-",
        },
        {
            id: "openings",
            label: "Openings",
            minWidth: 100,
            renderCell: (row) => row.openings || "-",
        },
        {
            id: "salary",
            label: "Salary",
            minWidth: 140,
            renderCell: (row) =>
                row.salary
                    ? `₹${Number(row.salary).toLocaleString("en-IN")}`
                    : "Competitive",
        },
        {
            id: "status",
            label: "Status",
            minWidth: 120,
            renderCell: () => (
                <Chip
                    label="ACTIVE"
                    size="small"
                    sx={{
                        bgcolor: "#e8f5e9",
                        color: "#2e7d32",
                        fontWeight: 600,
                        fontSize: "0.7rem",
                    }}
                />
            ),
        },
        {
            id: "action",
            label: "Action",
            minWidth: 120,
            renderCell: (row) => (
                <PrimaryButton
                    size="small"
                    onClick={() =>
                        navigate(`/job-openings/view/${row._id}`)
                    }
                >
                    View
                </PrimaryButton>
            ),
        },
    ];

    if (loading) {
        return (
            <Box>
                <LinearProgress />
                <Typography
                    sx={{
                        mt: 2,
                        textAlign: "center",
                        color: "text.secondary",
                    }}
                >
                    Loading job openings...
                </Typography>
            </Box>
        );
    }

    return (
        <Box>
            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                    flexWrap: "wrap",
                    gap: 2,
                }}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Job Openings
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        Explore current openings across the organization.
                    </Typography>
                </Box>
            </Box>

            {/* Count */}
            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
            >
                {filteredJobs.length} position
                {filteredJobs.length !== 1 ? "s" : ""} available
            </Typography>

            {/* Table */}
            <Box>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                        flexWrap: "wrap",
                        gap: 2,
                    }}
                >
                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                    >
                        Available Jobs
                    </Typography>

                    <SearchInput
                        placeholder="Search jobs..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </Box>

                <GlobalTable
                    columns={columns}
                    data={filteredJobs}
                    loading={loading}
                    showSearch={false}
                    emptyMessage="No job openings available."
                />
            </Box>
        </Box>
    );
}


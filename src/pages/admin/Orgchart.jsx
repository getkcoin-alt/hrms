// import { useState, useEffect } from "react";
// import {
//     Box,
//     Typography,
//     Chip,
//     IconButton,
//     Collapse,
// } from "@mui/material";
// import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import ExpandLessIcon from "@mui/icons-material/ExpandLess";
// import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
// import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
// import hierarchyService from "../../api/services/hierarchy.service";
// import TableShimmer from "../../components/common/shimmer/TableShimmer";
// import Employee1 from "/assets/images/dummy-user.png";

// function OrgNode({ node, level = 0 }) {
//     const [expanded, setExpanded] = useState(level < 2); // auto-expand first 2 levels
//     const hasChildren = node.children && node.children.length > 0;

//     const levelColors = [
//         "var(--color-primary)",
//         "#6366f1",
//         "#8b5cf6",
//         "#a855f7",
//         "#c084fc",
//         "#d8b4fe",
//     ];

//     const borderColor = levelColors[Math.min(level, levelColors.length - 1)];

//     return (
//         <Box sx={{ ml: level > 0 ? 4 : 0 }}>
//             {/* Node Card */}
//             <Box
//                 sx={{
//                     display: "flex",
//                     alignItems: "center",
//                     gap: 1.5,
//                     p: 1.5,
//                     mb: 1,
//                     bgcolor: "var(--color-surface)",
//                     borderRadius: 2,
//                     borderLeft: `3px solid ${borderColor}`,
//                     boxShadow: level === 0 ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
//                     border: "1px solid var(--color-border)",
//                     cursor: hasChildren ? "pointer" : "default",
//                     transition: "background 0.15s",
//                     "&:hover": hasChildren
//                         ? { bgcolor: "var(--color-surface-muted)" }
//                         : {},
//                 }}
//                 onClick={() => hasChildren && setExpanded(!expanded)}
//             >
//                 {/* Connector Line */}
//                 {level > 0 && (
//                     <Box
//                         sx={{
//                             position: "relative",
//                             "&::before": {
//                                 content: '""',
//                                 position: "absolute",
//                                 left: -20,
//                                 top: "50%",
//                                 width: 16,
//                                 height: 1,
//                                 bgcolor: "var(--color-border)",
//                             },
//                         }}
//                     />
//                 )}

//                 {/* Avatar */}
//                 <img
//                     src={node.image || Employee1}
//                     alt="avatar"
//                     style={{
//                         width: 40,
//                         height: 40,
//                         borderRadius: "50%",
//                         objectFit: "cover",
//                         border: `2px solid ${borderColor}`,
//                     }}
//                     onError={(e) => (e.target.src = Employee1)}
//                 />

//                 {/* Info */}
//                 <Box sx={{ flex: 1, minWidth: 0 }}>
//                     <Typography variant="body2" fontWeight={600} noWrap>
//                         {node.name || "—"}
//                     </Typography>
//                     <Typography variant="caption" color="text.secondary" noWrap>
//                         {[node.designation, node.department].filter(Boolean).join(" — ") ||
//                             node.employeeId ||
//                             ""}
//                     </Typography>
//                 </Box>

//                 {/* Badges */}
//                 {hasChildren && (
//                     <Chip
//                         icon={<GroupsOutlinedIcon sx={{ fontSize: 14 }} />}
//                         label={node.children.length}
//                         size="small"
//                         variant="outlined"
//                         sx={{ height: 24, fontSize: 12 }}
//                     />
//                 )}

//                 {!hasChildren && (
//                     <PersonOutlineOutlinedIcon
//                         sx={{ fontSize: 18, color: "text.disabled" }}
//                     />
//                 )}

//                 {/* Expand/Collapse */}
//                 {hasChildren && (
//                     <IconButton size="small" onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}>
//                         {expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
//                     </IconButton>
//                 )}
//             </Box>

//             {/* Children */}
//             {hasChildren && (
//                 <Collapse in={expanded}>
//                     <Box
//                         sx={{
//                             borderLeft: `1px dashed ${borderColor}`,
//                             ml: 2.5,
//                             pl: 0,
//                         }}
//                     >
//                         {node.children.map((child) => (
//                             <OrgNode key={child.userId} node={child} level={level + 1} />
//                         ))}
//                     </Box>
//                 </Collapse>
//             )}
//         </Box>
//     );
// }

// export default function OrgChartPage() {
//     const [orgData, setOrgData] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [totalEmployees, setTotalEmployees] = useState(0);

//     useEffect(() => {
//         const fetchOrgChart = async () => {
//             setLoading(true);
//             try {
//                 const res = await hierarchyService.getOrgChart();
//                 if (res?.success) {
//                     setOrgData(res.data || []);
//                     setTotalEmployees(res.totalEmployees || 0);
//                 } else {
//                     setOrgData([]);
//                 }
//             } catch {
//                 setOrgData([]);
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchOrgChart();
//     }, []);

//     // Count managers (nodes with children)
//     const countManagers = (nodes) => {
//         let count = 0;
//         const walk = (list) => {
//             list.forEach((n) => {
//                 if (n.children && n.children.length > 0) {
//                     count++;
//                     walk(n.children);
//                 }
//             });
//         };
//         walk(nodes);
//         return count;
//     };

//     return (
//         <Box>
//             <Box
//                 sx={{
//                     display: "flex",
//                     justifyContent: "space-between",
//                     alignItems: "center",
//                     mb: 4,
//                 }}
//             >
//                 <Box>
//                     <Typography variant="h5" fontWeight={600} color="text.primary">
//                         Organization Chart
//                     </Typography>
//                     <Typography variant="body2" color="text.secondary" mt={0.5}>
//                         Company hierarchy and reporting structure
//                     </Typography>
//                 </Box>
//                 {!loading && (
//                     <Box sx={{ display: "flex", gap: 1 }}>
//                         <Chip
//                             label={`${totalEmployees} Employee${totalEmployees !== 1 ? "s" : ""}`}
//                             variant="outlined"
//                             size="small"
//                         />
//                         <Chip
//                             label={`${countManagers(orgData)} Manager${countManagers(orgData) !== 1 ? "s" : ""}`}
//                             color="primary"
//                             variant="outlined"
//                             size="small"
//                         />
//                     </Box>
//                 )}
//             </Box>

//             {loading ? (
//                 <TableShimmer rows={8} columns={4} />
//             ) : orgData.length === 0 ? (
//                 <Box
//                     sx={{
//                         display: "flex",
//                         flexDirection: "column",
//                         alignItems: "center",
//                         justifyContent: "center",
//                         minHeight: "300px",
//                         gap: 2,
//                         textAlign: "center",
//                     }}
//                 >
//                     <img
//                         src="/assets/images/NoData.svg"
//                         alt="No hierarchy"
//                         style={{ maxWidth: "250px", height: "auto" }}
//                     />
//                     <Typography variant="body1" color="text.secondary">
//                         No hierarchy defined yet. Assign reporting managers to employees to
//                         build the org chart.
//                     </Typography>
//                 </Box>
//             ) : (
//                 <Box
//                     sx={{
//                         p: 3,
//                         bgcolor: "var(--color-surface-muted)",
//                         borderRadius: 3,
//                         border: "1px solid var(--color-border)",
//                         maxHeight: "70vh",
//                         overflowY: "auto",
//                     }}
//                 >
//                     {orgData.map((root) => (
//                         <OrgNode key={root.userId} node={root} level={0} />
//                     ))}
//                 </Box>
//             )}
//         </Box>
//     );
// }





import { useState, useEffect, useRef } from "react";
import {
    Box,
    Typography,
    Chip,
    IconButton,
} from "@mui/material";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { Tree, TreeNode } from "react-organizational-chart";
import hierarchyService from "../../api/services/hierarchy.service";
import TableShimmer from "../../components/common/shimmer/TableShimmer";
import Employee1 from "/assets/images/dummy-user.png";

const levelColors = [
    "var(--color-primary)",
    "#6366f1",
    "#8b5cf6",
    "#a855f7",
    "#c084fc",
    "#d8b4fe",
];

function OrgCard({ node, level = 0 }) {
    const borderColor = levelColors[Math.min(level, levelColors.length - 1)];
    const hasChildren = node.children && node.children.length > 0;

    return (
        <Box
            sx={{
                display: "inline-flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 0.5,
                p: 2,
                minWidth: 180,
                maxWidth: 220,
                bgcolor: "var(--color-surface)",
                borderRadius: 3,
                border: "1px solid var(--color-border)",
                borderTop: `3px solid ${borderColor}`,
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                transition: "transform 0.2s, box-shadow 0.2s",
                cursor: "default",
                "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                },
            }}
        >
            <img
                src={node.image || Employee1}
                alt="avatar"
                style={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: `2px solid ${borderColor}`,
                }}
                onError={(e) => (e.target.src = Employee1)}
            />
            <Typography
                variant="body2"
                fontWeight={700}
                textAlign="center"
                noWrap
                sx={{ maxWidth: 180 }}
            >
                {node.name || "—"}
            </Typography>
            {node.designation && (
                <Typography
                    variant="caption"
                    color="text.secondary"
                    textAlign="center"
                    noWrap
                    sx={{ maxWidth: 180 }}
                >
                    {node.designation}
                </Typography>
            )}
            {node.department && (
                <Chip
                    label={node.department}
                    size="small"
                    variant="outlined"
                    sx={{
                        height: 20,
                        fontSize: 10,
                        mt: 0.25,
                        maxWidth: 170,
                    }}
                />
            )}
            {hasChildren && (
                <Chip
                    icon={<GroupsOutlinedIcon sx={{ fontSize: 12 }} />}
                    label={`${node.children.length}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ height: 20, fontSize: 11, mt: 0.5 }}
                />
            )}
            {!hasChildren && (
                <PersonOutlineOutlinedIcon
                    sx={{ fontSize: 16, color: "text.disabled", mt: 0.25 }}
                />
            )}
        </Box>
    );
}

function CollapsibleTreeNode({ node, level = 0 }) {
    const [expanded, setExpanded] = useState(level < 2);
    const hasChildren = node.children && node.children.length > 0;

    return (
        <TreeNode
            label={
                <Box sx={{ position: "relative", display: "inline-block" }}>
                    <OrgCard node={node} level={level} />
                    {hasChildren && (
                        <IconButton
                            size="small"
                            onClick={() => setExpanded(!expanded)}
                            sx={{
                                position: "absolute",
                                bottom: -14,
                                left: "50%",
                                transform: "translateX(-50%)",
                                bgcolor: "var(--color-surface)",
                                border: "1px solid var(--color-border)",
                                width: 24,
                                height: 24,
                                zIndex: 2,
                                "&:hover": {
                                    bgcolor: "var(--color-surface-muted)",
                                },
                            }}
                        >
                            {expanded ? (
                                <ExpandLessIcon sx={{ fontSize: 16 }} />
                            ) : (
                                <ExpandMoreIcon sx={{ fontSize: 16 }} />
                            )}
                        </IconButton>
                    )}
                </Box>
            }
        >
            {hasChildren &&
                expanded &&
                node.children.map((child) => (
                    <CollapsibleTreeNode
                        key={child.userId}
                        node={child}
                        level={level + 1}
                    />
                ))}
        </TreeNode>
    );
}

export default function OrgChartPage() {
    const [orgData, setOrgData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalEmployees, setTotalEmployees] = useState(0);
    const [zoom, setZoom] = useState(1);
    const containerRef = useRef(null);

    useEffect(() => {
        const fetchOrgChart = async () => {
            setLoading(true);
            try {
                const res = await hierarchyService.getOrgChart();
                if (res?.success) {
                    setOrgData(res.data || []);
                    setTotalEmployees(res.totalEmployees || 0);
                } else {
                    setOrgData([]);
                }
            } catch {
                setOrgData([]);
            } finally {
                setLoading(false);
            }
        };
        fetchOrgChart();
    }, []);

    const countManagers = (nodes) => {
        let count = 0;
        const walk = (list) => {
            list.forEach((n) => {
                if (n.children && n.children.length > 0) {
                    count++;
                    walk(n.children);
                }
            });
        };
        walk(nodes);
        return count;
    };

    const handleZoomIn = () => setZoom((z) => Math.min(z + 0.15, 2));
    const handleZoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.3));
    const handleResetZoom = () => setZoom(1);

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                }}
            >
                <Box>
                    <Typography variant="h5" fontWeight={600} color="text.primary">
                        Organization Chart
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Company hierarchy and reporting structure
                    </Typography>
                </Box>
                {!loading && (
                    <Box sx={{ display: "flex", gap: 1 }}>
                        <Chip
                            label={`${totalEmployees} Employee${totalEmployees !== 1 ? "s" : ""}`}
                            variant="outlined"
                            size="small"
                        />
                        <Chip
                            label={`${countManagers(orgData)} Manager${countManagers(orgData) !== 1 ? "s" : ""}`}
                            color="primary"
                            variant="outlined"
                            size="small"
                        />
                    </Box>
                )}
            </Box>

            {loading ? (
                <TableShimmer rows={8} columns={4} />
            ) : orgData.length === 0 ? (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: "300px",
                        gap: 2,
                        textAlign: "center",
                    }}
                >
                    <img
                        src="/assets/images/NoData.svg"
                        alt="No hierarchy"
                        style={{ maxWidth: "250px", height: "auto" }}
                    />
                    <Typography variant="body1" color="text.secondary">
                        No hierarchy defined yet. Assign reporting managers to employees to
                        build the org chart.
                    </Typography>
                </Box>
            ) : (
                <Box>
                    {/* Zoom Controls */}
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                            mb: 1,
                        }}
                    >
                        <IconButton size="small" onClick={handleZoomOut} title="Zoom Out">
                            <ZoomOutIcon fontSize="small" />
                        </IconButton>
                        <Chip
                            label={`${Math.round(zoom * 100)}%`}
                            size="small"
                            variant="outlined"
                            sx={{ minWidth: 52 }}
                        />
                        <IconButton size="small" onClick={handleZoomIn} title="Zoom In">
                            <ZoomInIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                            size="small"
                            onClick={handleResetZoom}
                            title="Reset Zoom"
                        >
                            <RestartAltIcon fontSize="small" />
                        </IconButton>
                    </Box>

                    {/* Tree Container */}
                    <Box
                        ref={containerRef}
                        sx={{
                            overflow: "auto",
                            p: 4,
                            bgcolor: "var(--color-surface-muted)",
                            borderRadius: 3,
                            border: "1px solid var(--color-border)",
                            maxHeight: "70vh",
                            "& ul": {
                                paddingTop: "24px !important",
                            },
                            "& li": {
                                paddingTop: "24px !important",
                            },
                            "& .oc-node::before, & .oc-node::after, & ul::before": {
                                borderColor: "var(--color-border) !important",
                            },
                        }}
                    >
                        <Box
                            sx={{
                                transform: `scale(${zoom})`,
                                transformOrigin: "top center",
                                transition: "transform 0.2s ease",
                                display: "flex",
                                justifyContent: "center",
                                minWidth: "fit-content",
                            }}
                        >
                            {orgData.map((root) => (
                                <Tree
                                    key={root.userId}
                                    lineWidth="1.5px"
                                    lineColor="var(--color-border)"
                                    lineBorderRadius="8px"
                                    lineHeight="28px"
                                    nodePadding="8px"
                                    label={
                                        <Box sx={{ display: "inline-block" }}>
                                            <OrgCard node={root} level={0} />
                                        </Box>
                                    }
                                >
                                    {root.children &&
                                        root.children.map((child) => (
                                            <CollapsibleTreeNode
                                                key={child.userId}
                                                node={child}
                                                level={1}
                                            />
                                        ))}
                                </Tree>
                            ))}
                        </Box>
                    </Box>
                </Box>
            )}
        </Box>
    );
}

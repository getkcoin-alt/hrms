import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Chip, Grid, Typography, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import GlobalTable from "../../components/common/GlobalTable";
import { deleteBlog, getBlogs, updateBlogStatus } from "../../api/services/blog.service";
import { PrimaryButton } from "../../components/ui/base/buttons";

const getArrayFromResponse = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.data)) return response.data.data;
    if (Array.isArray(response?.data?.blogs)) return response.data.blogs;
    if (Array.isArray(response?.blogs)) return response.blogs;
    if (Array.isArray(response?.records)) return response.records;
    if (Array.isArray(response?.data?.records)) return response.data.records;
    return [];
};

const getBlogId = (blog) => blog?._id || blog?.id || blog?.blogId;

const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const normalizeStatus = (status) => {
    if (!status) return "Draft";
    return String(status).charAt(0).toUpperCase() + String(status).slice(1);
};

export default function BlogCMS() {
    const navigate = useNavigate();
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchBlogs = async () => {
        try {
            setLoading(true);
            const response = await getBlogs();
            setBlogs(
                getArrayFromResponse(response).map((blog, index) => ({
                    ...blog,
                    rowId: getBlogId(blog) || index,
                })),
            );
        } catch (error) {
            console.error("Error fetching blogs:", error);
            setBlogs([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const handleDeleteBlog = async (blog) => {
        const blogId = getBlogId(blog);
        if (!blogId) return;
        const shouldDelete = window.confirm("Delete this blog?");
        if (!shouldDelete) return;

        await deleteBlog(blogId);
        fetchBlogs();
    };

    const totalPosts = blogs.length;
    const publishedPosts = blogs.filter(
        (blog) => ["published", "show"].includes(String(blog?.status || "").toLowerCase()),
    ).length;
    const totalViews = blogs.reduce(
        (sum, blog) => sum + Number(blog?.views || blog?.viewCount || 0),
        0,
    );

    const columns = useMemo(
        () => [
            {
                id: "title",
                label: "Blog Title",
                renderCell: (blog) => (
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        {blog?.coverImage || blog?.featureImage || blog?.featuredImage || blog?.image ? (
                            <Box
                                component="img"
                                src={blog.coverImage || blog.featureImage || blog.featuredImage || blog.image}
                                alt={blog?.title || "Blog"}
                                sx={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 1,
                                    objectFit: "cover",
                                    flexShrink: 0,
                                }}
                            />
                        ) : (
                            <Box
                                sx={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 1,
                                    bgcolor: "var(--color-primary-light)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "var(--color-primary)",
                                    flexShrink: 0,
                                }}
                            >
                                <DescriptionOutlinedIcon fontSize="small" />
                            </Box>
                        )}
                        <Typography fontWeight={600}>{blog?.title || "-"}</Typography>
                    </Stack>
                ),
            },
            { id: "category", label: "Category" },
            {
                id: "publishDate",
                label: "Publish Date",
                renderCell: (blog) => formatDate(blog?.publishDate || blog?.createdAt),
            },
            {
                id: "status",
                label: "Status",
                renderCell: (blog) => {
                    const isShow = ["published", "show"].includes(String(blog?.status || "").toLowerCase());
                    return (
                        <Chip
                            label={isShow ? "Show" : "Hide"}
                            size="small"
                            onClick={async () => {
                                const newStatus = isShow ? "hide" : "show";
                                try {
                                    await updateBlogStatus(getBlogId(blog), newStatus);
                                    fetchBlogs();
                                } catch (e) { console.error(e); }
                            }}
                            sx={{
                                bgcolor: isShow ? "#DCFCE7" : "#FEE2E2",
                                color: isShow ? "#166534" : "#991B1B",
                                fontWeight: 700,
                                cursor: "pointer",
                            }}
                        />
                    );
                },
            },
            { id: "actions", label: "Actions", align: "center" },
        ],
        [],
    );

    const actions = [
        {
            tooltip: "Edit",
            icon: EditOutlinedIcon,
            onClick: (blog) => navigate(`/blog-cms/add?id=${getBlogId(blog)}`),
        },
        {
            tooltip: "Delete",
            icon: DeleteOutlineIcon,
            onClick: handleDeleteBlog,
        },
    ];

    const StatsCard = ({ icon, title, value }) => (
        <Box
            sx={{
                width: "100%",
                minHeight: 120,
                border: "1px solid var(--color-border)",
                borderRadius: 2,
                p: 3,
                bgcolor: "var(--color-surface)",
                display: "flex",
                alignItems: "center",
                gap: 3,
                boxSizing: "border-box",
            }}
        >
            <Box
                sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    bgcolor: "var(--color-primary-light)",
                    color: "var(--color-primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {icon}
            </Box>

            <Box>
                <Typography sx={{ fontSize: 14, color: "var(--color-text-secondary)" }}>
                    {title}
                </Typography>
                <Typography
                    sx={{
                        fontSize: 30,
                        fontWeight: 700,
                        color: "var(--color-text-primary)",
                    }}
                >
                    {value}
                </Typography>
            </Box>
        </Box>
    );

    return (
        <Box>
            <Box
                sx={{
                    mb: 4,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 2,
                    flexWrap: "wrap",
                }}
            >
                <Box>
                    <Typography
                        sx={{
                            fontSize: "32px",
                            fontWeight: 700,
                            color: "var(--color-text-primary)",
                        }}
                    >
                        Blog CMS
                    </Typography>
                    <Typography sx={{ color: "var(--color-text-secondary)", mt: 0.5 }}>
                        Manage your organization's internal news and knowledge base.
                    </Typography>
                </Box>

                <PrimaryButton
                    startIcon={<AddIcon />}
                    onClick={() => navigate("/blog-cms/add")}
                >
                    Add New Blog
                </PrimaryButton>
            </Box>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid size={{ xs: 12, md: 4 }}>
                    <StatsCard
                        icon={<DescriptionOutlinedIcon />}
                        title="Total Posts"
                        value={totalPosts}
                    />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <StatsCard
                        icon={<VisibilityOutlinedIcon />}
                        title="Total Views"
                        value={totalViews}
                    />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <StatsCard
                        icon={<TrendingUpOutlinedIcon />}
                        title="Published Posts"
                        value={publishedPosts}
                    />
                </Grid>
            </Grid>

            <GlobalTable
                columns={columns}
                data={blogs}
                actions={actions}
                rowIdKey="rowId"
                loading={loading}
                searchPlaceholder="Search blogs..."
                emptyMessage="No blogs found."
            />
        </Box>
    );
}

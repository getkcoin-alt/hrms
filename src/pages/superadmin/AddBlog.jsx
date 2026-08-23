import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
    Box,
    Chip,
    InputAdornment,
    MenuItem,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { PrimaryButton } from "../../components/ui/base/buttons";
import {
    createBlog,
    getBlogById,
    getBlogCategories,
    updateBlog,
} from "../../api/services/blog.service";


const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const getArrayFromResponse = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.data)) return response.data.data;
    if (Array.isArray(response?.categories)) return response.categories;
    if (Array.isArray(response?.data?.categories))
        return response.data.categories;
    return [];
};

const getObjectFromResponse = (response) => {
    if (response?.data?.data && !Array.isArray(response.data.data)) {
        return response.data.data;
    }
    if (response?.data && !Array.isArray(response.data)) return response.data;
    return response || {};
};

const initialForm = {
    title: "",
    slug: "",
    categoryId: "",
    author: "Super Admin",
    shortDescription: "",
    content: "",
    minuteRead: "",
    publishDate: "",
    metaTitle: "",
    metaKeyword: "",
    metaDescription: "",
    coverAlt: "",
    featureAlt: "",
    status: "show",
};

const fieldStyles = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "4px",
        bgcolor: "#F5F6F8",
        fontSize: 14,
    },
    "& .MuiInputBase-input": {
        py: 1.25,
    },
};

const labelStyles = {
    color: "#3F4654",
    fontSize: 13,
    fontWeight: 800,
    mb: 1,
};

const helperTextStyles = {
    mx: 0,
    mt: 0.5,
    fontSize: 11,
};

const quillModules = {
    toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        ["bold", "italic"],
        [{ list: "bullet" }, { list: "ordered" }],
        ["blockquote"],
        ["image", "link"],
    ],
};

const quillFormats = [
    "header",
    "bold",
    "italic",
    "list",
    "bullet",
    "blockquote",
    "image",
    "link",
];

const getTodayDateInputValue = () => new Date().toISOString().slice(0, 10);

const toDateInputValue = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toISOString().slice(0, 10);
};

const createSlug = (value) =>
    String(value || "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");

const getCategoryId = (category) =>
    category?._id || category?.id || category?.categoryId;

const getCategoryValue = (category) =>
    getCategoryId(category) ||
    category?.name ||
    category?.slug ||
    category?.title ||
    "";

const getBlogCategoryValue = (category) => {
    if (!category) return "";
    if (typeof category === "object") return getCategoryValue(category);
    return category;
};

const stripHtml = (value) =>
    String(value || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .trim();

const validateBlogForm = (form, coverImage, featureImage, existingCoverImage, existingFeatureImage) => {
    const errors = {};

    if (!form.title.trim()) errors.title = "Blog title is required.";
    if (!form.slug.trim()) {
        errors.slug = "URL slug is required.";
    } else if (!/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(form.slug.trim())) {
        errors.slug = "Use letters, numbers, and hyphens only.";
    }

    if (!form.shortDescription.trim()) {
        errors.shortDescription = "Short description is required.";
    }

    if (!stripHtml(form.content)) errors.content = "Description is required.";

    const metaTitleLength = form.metaTitle.trim().length;
    if (!metaTitleLength) {
        errors.metaTitle = "Meta title is required.";
    } else if (metaTitleLength < 3 || metaTitleLength > 60) {
        errors.metaTitle = "Meta title must be 3-60 characters.";
    }

    const metaDescriptionLength = form.metaDescription.trim().length;
    if (!metaDescriptionLength) {
        errors.metaDescription = "Meta description is required.";
    } else if (metaDescriptionLength < 3 || metaDescriptionLength > 120) {
        errors.metaDescription = "Meta description must be 3-120 characters.";
    }

    if (!form.categoryId) errors.categoryId = "Blog category is required.";
    if (!form.metaKeyword.trim())
        errors.metaKeyword = "Meta keywords are required.";

    if (!coverImage && !existingCoverImage) {
        errors.coverImage = "Cover image is required.";
    } else if (coverImage?.size > MAX_IMAGE_SIZE) {
        errors.coverImage = "Cover image must be under 2 MB.";
    }

    if (!featureImage && !existingFeatureImage) {
        errors.featureImage = "Feature image is required.";
    } else if (featureImage?.size > MAX_IMAGE_SIZE) {
        errors.featureImage = "Feature image must be under 2 MB.";
    }

    return errors;
};

export default function AddBlog() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const blogId = searchParams.get("id");
    const isEditMode = Boolean(blogId);

    const [form, setForm] = useState({
        ...initialForm,
        publishDate: getTodayDateInputValue(),
    });
    const [categories, setCategories] = useState([]);
    const [coverImage, setCoverImage] = useState(null);
    const [featureImage, setFeatureImage] = useState(null);
    const [existingCoverImage, setExistingCoverImage] = useState("");
    const [existingFeatureImage, setExistingFeatureImage] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const wordCount = stripHtml(form.content).split(/\s+/).filter(Boolean).length;

    const coverImagePreview = useMemo(() => {
        if (coverImage) return URL.createObjectURL(coverImage);
        return existingCoverImage;
    }, [existingCoverImage, coverImage]);

    const featureImagePreview = useMemo(() => {
        if (featureImage) return URL.createObjectURL(featureImage);
        return existingFeatureImage;
    }, [existingFeatureImage, featureImage]);

    useEffect(() => {
        return () => {
            if (coverImagePreview?.startsWith("blob:")) URL.revokeObjectURL(coverImagePreview);
            if (featureImagePreview?.startsWith("blob:")) URL.revokeObjectURL(featureImagePreview);
        };
    }, [coverImagePreview, featureImagePreview]);

    const updateField = (field) => (eventOrValue) => {
        const rawValue =
            typeof eventOrValue === "string"
                ? eventOrValue
                : eventOrValue.target.value;
        const value =
            field === "slug" ? createSlug(rawValue.replace(/ /g, "-")) : rawValue;
        setForm((prev) => ({
            ...prev,
            [field]: value,
            ...(field === "title" && !prev.slug ? { slug: createSlug(value) } : {}),
        }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const loadCategories = async () => {
        const response = await getBlogCategories();
        setCategories(getArrayFromResponse(response));
    };

    const loadBlog = async () => {
        if (!blogId) return;
        const response = await getBlogById(blogId);
        const blog = getObjectFromResponse(response);

        const catValue = blog?.categoryId?._id || blog?.categoryId || getBlogCategoryValue(blog?.category) || "";

        setForm({
            title: blog?.title || "",
            slug: blog?.slug || "",
            categoryId: catValue,
            author: blog?.author || "Super Admin",
            shortDescription: blog?.shortDescription || "",
            content: blog?.content || "",
            minuteRead: blog?.minuteRead || "",
            publishDate:
                toDateInputValue(blog?.publishDate || blog?.createdAt) || getTodayDateInputValue(),
            metaTitle: blog?.metaTitle || "",
            metaKeyword: Array.isArray(blog?.metaKeywords) ? blog.metaKeywords.join(", ") : (blog?.metaKeyword || blog?.metaKeywords || ""),
            metaDescription: blog?.metaDescription || "",
            coverAlt: blog?.coverAlt || "",
            featureAlt: blog?.featureAlt || "",
            status: blog?.status || "show",
        });
        setExistingCoverImage(blog?.coverImage || "");
        setExistingFeatureImage(blog?.featureImage || "");
    };

    useEffect(() => {
        loadCategories();
        loadBlog();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [blogId]);

    const buildPayload = (status) => {
        const payload = new FormData();
        payload.append("title", form.title.trim());
        payload.append("slug", createSlug(form.slug));
        payload.append("categoryId", form.categoryId);
        payload.append("content", form.content);
        payload.append("shortDescription", form.shortDescription.trim());
        payload.append("status", status);
        payload.append("metaTitle", form.metaTitle.trim());
        payload.append("metaDescription", form.metaDescription.trim());
        payload.append("metaKeywords", form.metaKeyword.trim());
        payload.append("coverAlt", form.coverAlt.trim());
        payload.append("featureAlt", form.featureAlt.trim());
        if (coverImage) {
            payload.append("coverImage", coverImage);
        }
        if (featureImage) {
            payload.append("featureImage", featureImage);
        }
        return payload;
    };

    const handleSubmit = async (status = "show") => {
        const nextErrors = validateBlogForm(form, coverImage, featureImage, existingCoverImage, existingFeatureImage);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        try {
            setLoading(true);
            const payload = buildPayload(status);
            if (isEditMode) {
                await updateBlog(blogId, payload);
            } else {
                await createBlog(payload);
            }
            navigate("/blog-cms");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ bgcolor: "#F6F8FB", minHeight: "100%" }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 2,
                    flexWrap: "wrap",
                    mb: 4,
                }}
            >
                <Box>
                    <Typography sx={{ fontSize: 13, color: "#111827", mb: 0.75 }}>
                        <Box
                            component="span"
                            onClick={() => navigate("/blog-cms")}
                            sx={{ cursor: "pointer" }}
                        >
                            Blog CMS
                        </Box>{" "}
                        &gt; {isEditMode ? "Edit Blog Post" : "New Blog Post"}
                    </Typography>

                    <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#1F2937" }}>
                        {isEditMode ? "Edit Blog" : "Create New Blog"}
                    </Typography>

                    <Chip
                        icon={<InfoOutlinedIcon sx={{ fontSize: "16px !important" }} />}
                        label={`Posted By: ${form.author || "Super Admin"} | Date: [Auto-stored]`}
                        size="small"
                        sx={{
                            mt: 1.25,
                            borderRadius: "4px",
                            border: "1px solid #AEB7C4",
                            bgcolor: "transparent",
                            color: "#111827",
                            fontSize: 12,
                            height: 24,
                        }}
                    />
                </Box>

                <PrimaryButton
                    disabled={loading}
                    onClick={() => handleSubmit("show")}
                    sx={{ minWidth: 154, height: 46 }}
                >
                    {loading ? "Saving..." : isEditMode ? "Update Post" : "Publish Post"}
                </PrimaryButton>
            </Box>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 2fr) 360px" },
                    gap: 4,
                    alignItems: "start",
                }}
            >
                <Paper
                    sx={{
                        p: { xs: 2.5, md: 4 },
                        borderRadius: "8px",
                        border: "1px solid #D5DAE1",
                        boxShadow: "none",
                        bgcolor: "#fff",
                    }}
                >
                    <Typography
                        sx={{
                            color: "#3F4654",
                            fontSize: 13,
                            fontWeight: 800,
                            textTransform: "uppercase",
                            mb: 3,
                        }}
                    >
                        Create Blog
                    </Typography>

                    <Typography sx={labelStyles}>Blog Title</Typography>
                    <TextField
                        fullWidth
                        value={form.title}
                        onChange={updateField("title")}
                        placeholder="Enter a compelling title..."
                        error={Boolean(errors.title)}
                        helperText={errors.title}
                        FormHelperTextProps={{ sx: helperTextStyles }}
                        sx={{
                            ...fieldStyles,
                            mb: 3,
                            "& .MuiInputBase-input": {
                                py: 1.65,
                                fontSize: 20,
                                fontWeight: 800,
                            },
                        }}
                    />

                    <Typography sx={labelStyles}>URL Slug</Typography>
                    <TextField
                        fullWidth
                        value={form.slug}
                        onChange={updateField("slug")}
                        onKeyDown={(e) => {
                            if (e.key === " ") {
                                e.preventDefault();

                                setForm((prev) => ({
                                    ...prev,
                                    slug: `${prev.slug}-`,
                                }));
                            }
                        }}
                        placeholder="post-title-here"
                        error={Boolean(errors.slug)}
                        helperText={
                            errors.slug ||
                            "Use dash (-) to separate words. NOTE: It will be always unique."
                        }
                        FormHelperTextProps={{
                            sx: {
                                ...helperTextStyles,
                                color: errors.slug ? undefined : "#111827",
                                fontStyle: errors.slug ? "normal" : "italic",
                            },
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment
                                    position="start"
                                    sx={{
                                        bgcolor: "#E5E7EB",
                                        height: "100%",
                                        maxHeight: "none",
                                        px: 1.5,
                                        mr: 1,
                                        borderRight: "1px solid #D1D5DB",
                                    }}
                                >
                                    scriza.com/blog/
                                </InputAdornment>
                            ),
                        }}
                        sx={{ ...fieldStyles, mb: 3 }}
                    />

                    <Typography sx={labelStyles}>Short Description</Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={4}
                        value={form.shortDescription}
                        onChange={updateField("shortDescription")}
                        placeholder="A brief summary for the blog card and search results..."
                        error={Boolean(errors.shortDescription)}
                        helperText={errors.shortDescription}
                        FormHelperTextProps={{ sx: helperTextStyles }}
                        sx={{ ...fieldStyles, mb: 3 }}
                    />

                    <Typography sx={labelStyles}>Description</Typography>
                    <Box
                        sx={{
                            border: errors.content
                                ? "1px solid #D32F2F"
                                : "1px solid #D5DAE1",
                            borderRadius: "8px",
                            overflow: "hidden",
                            "& .ql-toolbar": {
                                border: 0,
                                borderBottom: "1px solid #D5DAE1",
                                bgcolor: "#E6E7E9",
                                minHeight: 66,
                                display: "flex",
                                alignItems: "center",
                                px: 3,
                            },
                            "& .ql-container": {
                                border: 0,
                                minHeight: 320,
                                fontSize: 15,
                            },
                            "& .ql-editor": {
                                minHeight: 320,
                                p: 4,
                                lineHeight: 1.8,
                            },
                            "& .ql-editor.ql-blank::before": {
                                color: "#111827",
                                fontStyle: "normal",
                                left: 32,
                            },
                        }}
                    >
                        <ReactQuill
                            theme="snow"
                            value={form.content}
                            onChange={updateField("content")}
                            modules={quillModules}
                            formats={quillFormats}
                            placeholder="Start writing your masterpiece here..."
                        />
                    </Box>
                    <Box
                        sx={{ display: "flex", justifyContent: "space-between", mt: 0.75 }}
                    >
                        <Typography color="error" sx={{ fontSize: 11 }}>
                            {errors.content}
                        </Typography>
                        <Typography sx={{ color: "#6B7280", fontSize: 12 }}>
                            Words: {wordCount}
                        </Typography>
                    </Box>
                </Paper>

                <Paper
                    sx={{
                        p: { xs: 2.5, md: 4 },
                        borderRadius: "8px",
                        border: "1px solid #D5DAE1",
                        boxShadow: "none",
                        bgcolor: "#fff",
                    }}
                >
                    <Typography
                        sx={{
                            color: "#3F4654",
                            fontSize: 13,
                            fontWeight: 800,
                            textTransform: "uppercase",
                            mb: 3,
                        }}
                    >
                        Meta Details
                    </Typography>

                    <Typography sx={labelStyles}>Meta Title</Typography>
                    <TextField
                        fullWidth
                        value={form.metaTitle}
                        onChange={updateField("metaTitle")}
                        placeholder="Meta title..."
                        error={Boolean(errors.metaTitle)}
                        helperText={errors.metaTitle || "3-60 Characters"}
                        FormHelperTextProps={{ sx: helperTextStyles }}
                        sx={{ ...fieldStyles, mb: 2.5 }}
                    />

                    <Typography sx={labelStyles}>Meta Description</Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={5}
                        value={form.metaDescription}
                        onChange={updateField("metaDescription")}
                        placeholder="Meta description..."
                        error={Boolean(errors.metaDescription)}
                        helperText={errors.metaDescription || "3-120 Characters"}
                        FormHelperTextProps={{ sx: helperTextStyles }}
                        sx={{ ...fieldStyles, mb: 2.5 }}
                    />

                    <Typography sx={labelStyles}>Blog Category</Typography>
                    <TextField
                        fullWidth
                        select
                        value={form.categoryId}
                        onChange={updateField("categoryId")}
                        error={Boolean(errors.categoryId)}
                        helperText={errors.categoryId}
                        FormHelperTextProps={{ sx: helperTextStyles }}
                        SelectProps={{ displayEmpty: true }}
                        sx={{ ...fieldStyles, mb: 2.5 }}
                    >
                        <MenuItem value="">Select Category</MenuItem>
                        {categories.map((category) => {
                            const id = getCategoryId(category);
                            return (
                                <MenuItem key={id} value={id}>
                                    {category?.name || category?.title || category?.slug}
                                </MenuItem>
                            );
                        })}
                    </TextField>

                    <Typography sx={labelStyles}>Cover Image *</Typography>
                    <Box
                        component="label"
                        sx={{
                            minHeight: 130,
                            border: errors.coverImage ? "1px dashed #D32F2F" : "1px dashed #AEB7C4",
                            borderRadius: "4px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            textAlign: "center",
                            px: 2,
                            mb: errors.coverImage ? 0.5 : 1,
                            backgroundImage: coverImagePreview ? `url(${coverImagePreview})` : "none",
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            position: "relative",
                            overflow: "hidden",
                            color: "#0B2C56",
                            "&::before": coverImagePreview ? { content: '""', position: "absolute", inset: 0, bgcolor: "rgba(255,255,255,0.62)" } : {},
                        }}
                    >
                        <input type="file" accept="image/*" hidden onChange={(e) => { setCoverImage(e.target.files?.[0] || null); setErrors((prev) => ({ ...prev, coverImage: "" })); }} />
                        <CloudUploadOutlinedIcon sx={{ fontSize: 28, zIndex: 1 }} />
                        <Typography sx={{ fontWeight: 800, fontSize: 13, zIndex: 1 }}>{coverImage?.name || (existingCoverImage ? "Change cover image" : "Upload cover image")}</Typography>
                    </Box>
                    {errors.coverImage && <Typography color="error" sx={{ fontSize: 11, mb: 1 }}>{errors.coverImage}</Typography>}

                    <TextField fullWidth value={form.coverAlt} onChange={updateField("coverAlt")} placeholder="Cover image alt text" sx={{ ...fieldStyles, mb: 2.5 }} />

                    <Typography sx={labelStyles}>Feature Image *</Typography>
                    <Box
                        component="label"
                        sx={{
                            minHeight: 130,
                            border: errors.featureImage ? "1px dashed #D32F2F" : "1px dashed #AEB7C4",
                            borderRadius: "4px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            textAlign: "center",
                            px: 2,
                            mb: errors.featureImage ? 0.5 : 1,
                            backgroundImage: featureImagePreview ? `url(${featureImagePreview})` : "none",
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            position: "relative",
                            overflow: "hidden",
                            color: "#0B2C56",
                            "&::before": featureImagePreview ? { content: '""', position: "absolute", inset: 0, bgcolor: "rgba(255,255,255,0.62)" } : {},
                        }}
                    >
                        <input type="file" accept="image/*" hidden onChange={(e) => { setFeatureImage(e.target.files?.[0] || null); setErrors((prev) => ({ ...prev, featureImage: "" })); }} />
                        <CloudUploadOutlinedIcon sx={{ fontSize: 28, zIndex: 1 }} />
                        <Typography sx={{ fontWeight: 800, fontSize: 13, zIndex: 1 }}>{featureImage?.name || (existingFeatureImage ? "Change feature image" : "Upload feature image")}</Typography>
                    </Box>
                    {errors.featureImage && <Typography color="error" sx={{ fontSize: 11, mb: 1 }}>{errors.featureImage}</Typography>}

                    <TextField fullWidth value={form.featureAlt} onChange={updateField("featureAlt")} placeholder="Feature image alt text" sx={{ ...fieldStyles, mb: 2.5 }} />

                    <Typography sx={labelStyles}>Meta Keywords</Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        value={form.metaKeyword}
                        onChange={updateField("metaKeyword")}
                        placeholder="keyword1, keyword2..."
                        error={Boolean(errors.metaKeyword)}
                        helperText={errors.metaKeyword || "Separated with comma"}
                        FormHelperTextProps={{ sx: helperTextStyles }}
                        sx={{ ...fieldStyles, mb: 2.5 }}
                    />
                </Paper>
            </Box>
        </Box>
    );
}

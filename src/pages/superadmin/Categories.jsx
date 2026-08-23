

import React, { useEffect, useState } from "react";
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { PrimaryButton } from "../../components/ui/base/buttons";
import {
    createBlogCategory,
    deleteBlogCategory,
    getBlogCategories,
    updateBlogCategory,
    updateCategoryStatus,
} from "../../api/services/blog.service";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const emptyCategoryForm = {
    image: null,
    altText: "",
    name: "",
    mainHeading: "",
    slug: "",
    description: "",
    metaTitle: "",
    metaDescription: "",
    metaKeyword: "",
};

const getArrayFromResponse = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.data)) return response.data.data;
    if (Array.isArray(response?.categories)) return response.categories;
    if (Array.isArray(response?.data?.categories)) return response.data.categories;
    if (Array.isArray(response?.records)) return response.records;
    return [];
};

const getCategoryId = (category) =>
    category?._id || category?.id || category?.categoryId;

const getCategoryImage = (category) =>
    category?.categoryImage || category?.image || category?.featuredImage || "";

const getPostCount = (category) =>
    category?.posts ?? category?.postCount ?? category?.blogCount ?? 0;

const fieldStyles = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "4px",
        bgcolor: "#fff",
        fontSize: 14,
    },
    "& .MuiInputBase-input": { py: 1.1 },
};

const labelStyles = {
    color: "#3F4654",
    fontSize: 13,
    fontWeight: 700,
    mb: 0.75,
};

const helperTextStyles = { mx: 0, mt: 0.5, fontSize: 11 };

const createSlug = (value) =>
    String(value || "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");

const validateCategoryForm = (form, { requireSeo = true } = {}) => {
    const errors = {};
    if (form.image && form.image.size > MAX_IMAGE_SIZE) errors.image = "Image must be under 2 MB.";
    if (requireSeo && !form.altText.trim()) errors.altText = "Alt text is required.";
    if (!form.name.trim()) errors.name = "Category name is required.";
    if (!form.slug.trim()) {
        errors.slug = "Slug is required.";
    } else if (!/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(form.slug.trim())) {
        errors.slug = "Use letters, numbers, and hyphens only.";
    }
    if (requireSeo && !form.description.trim()) errors.description = "Description is required.";
    const metaTitleLength = form.metaTitle.trim().length;
    if (requireSeo && !metaTitleLength) {
        errors.metaTitle = "Meta title is required.";
    } else if (metaTitleLength && (metaTitleLength < 3 || metaTitleLength > 60)) {
        errors.metaTitle = "Meta title must be 3-60 characters.";
    }
    const metaDescriptionLength = form.metaDescription.trim().length;
    if (requireSeo && !metaDescriptionLength) {
        errors.metaDescription = "Meta description is required.";
    } else if (metaDescriptionLength && (metaDescriptionLength < 3 || metaDescriptionLength > 120)) {
        errors.metaDescription = "Meta description must be 3-120 characters.";
    }
    if (requireSeo && !form.metaKeyword.trim()) errors.metaKeyword = "Meta keywords are required.";
    return errors;
};

const buildCategoryPayload = (form) => {
    const payload = new FormData();
    if (form.image) payload.append("image", form.image);
    payload.append("imageAlt", form.altText.trim());
    payload.append("name", form.name.trim());
    payload.append("mainHeading", form.mainHeading.trim());
    payload.append("slug", createSlug(form.slug));
    payload.append("shortDescription", form.description.trim());
    payload.append("description", form.description.trim());
    payload.append("metaTitle", form.metaTitle.trim());
    payload.append("metaDescription", form.metaDescription.trim());
    payload.append("metaKeyword", form.metaKeyword.trim());
    payload.append("metaKeywords", form.metaKeyword.trim());
    payload.append("altTag", form.altText.trim());
    payload.append("altText", form.altText.trim());
    return payload;
};

const formFields = [
    ["altText", "Alt Text", "Describe the image for accessibility"],
    ["name", "Category Name", "e.g. Technology"],
    ["mainHeading", "Category Heading", "e.g. Welcome to Technology"],
    ["slug", "Slug", "e.g. technology"],
    ["description", "Short Description", "Brief category description..."],
    ["metaTitle", "Meta Title", "3-60 characters"],
    ["metaDescription", "Meta Description", "3-120 characters"],
    ["metaKeyword", "Meta Keywords", "keyword1, keyword2, keyword3..."],
];

function CategoryFormDialog({ open, onClose, form, setForm, errors, setErrors, saving, onSubmit, title, submitLabel, existingImage }) {
    const handleChange = (field) => (event) => {
        const value = field === "slug"
            ? event.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
            : event.target.value;
        setForm((prev) => ({
            ...prev,
            [field]: value,
            ...(field === "name" && !prev.slug ? { slug: createSlug(value) } : {}),
        }));
        setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const preview = form.image ? URL.createObjectURL(form.image) : existingImage;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <Box sx={{ pt: 1 }}>
                    {/* Image Picker */}
                    <Typography sx={labelStyles}>Category Image</Typography>
                    {preview && (
                        <Box component="img" src={preview} alt="Current" sx={{ width: 80, height: 80, objectFit: "cover", borderRadius: "4px", border: "1px solid #E5E7EB", mb: 1 }} />
                    )}
                    <Box
                        component="label"
                        sx={{
                            height: 116,
                            border: "1px dashed #AEB7C4",
                            borderRadius: "4px",
                            cursor: "pointer",
                            bgcolor: "#FAFBFC",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            gap: 0.5,
                            textAlign: "center",
                            color: "#1E2B3F",
                            mb: errors.image ? 0.5 : 2,
                        }}
                    >
                        <input type="file" accept="image/*" hidden onChange={(e) => {
                            setForm((prev) => ({ ...prev, image: e.target.files?.[0] || null }));
                            setErrors((prev) => ({ ...prev, image: "" }));
                        }} />
                        <CloudUploadOutlinedIcon sx={{ fontSize: 24, color: "#0B2C56" }} />
                        <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
                            {form.image?.name || (existingImage ? "Change image" : "Upload or drag an image")}
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: "#3F4654" }}>under 2 mb size</Typography>
                    </Box>
                    {errors.image && (
                        <Typography color="error" sx={{ fontSize: 11, mb: 1.5 }}>{errors.image}</Typography>
                    )}

                    {/* Form Fields */}
                    {formFields.map(([field, label, placeholder]) => (
                        <Box key={field} sx={{ mb: 2 }}>
                            <Typography sx={labelStyles}>{label}</Typography>
                            <TextField
                                fullWidth
                                multiline={field === "description" || field === "metaDescription" || field === "metaKeyword"}
                                rows={field === "description" ? 4 : (field === "metaDescription" || field === "metaKeyword") ? 3 : 1}
                                placeholder={placeholder}
                                value={form[field]}
                                onChange={handleChange(field)}
                                error={Boolean(errors[field])}
                                helperText={errors[field]}
                                FormHelperTextProps={{ sx: helperTextStyles }}
                                onKeyDown={field === "slug" ? (e) => { if (e.key === " ") { e.preventDefault(); setForm((prev) => ({ ...prev, slug: `${prev.slug}-` })); } } : undefined}
                                sx={fieldStyles}
                            />
                        </Box>
                    ))}
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" disabled={saving} onClick={onSubmit}>
                    {saving ? "Saving..." : submitLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default function Categories() {
    const [form, setForm] = useState(emptyCategoryForm);
    const [errors, setErrors] = useState({});
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [editForm, setEditForm] = useState(emptyCategoryForm);
    const [editErrors, setEditErrors] = useState({});
    const [existingEditImage, setExistingEditImage] = useState("");
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await getBlogCategories();
            setCategories(
                getArrayFromResponse(response).map((category, index) => ({
                    ...category,
                    rowId: getCategoryId(category) || index,
                })),
            );
        } catch (error) {
            console.error("Error fetching blog categories:", error);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCategories(); }, []);

    const handleCreateCategory = async () => {
        const nextErrors = validateCategoryForm(form);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        try {
            setSaving(true);
            await createBlogCategory(buildCategoryPayload(form));
            setForm(emptyCategoryForm);
            setErrors({});
            setOpenAdd(false);
            fetchCategories();
        } finally {
            setSaving(false);
        }
    };

    const handleEditClick = (category) => {
        setSelectedCategory(category);
        setExistingEditImage(getCategoryImage(category));
        setEditForm({
            image: null,
            altText: category?.altText || category?.imageAlt || "",
            name: category?.name || "",
            mainHeading: category?.mainHeading || "",
            slug: category?.slug || "",
            description: category?.description || category?.shortDescription || "",
            metaTitle: category?.metaTitle || "",
            metaDescription: category?.metaDescription || "",
            metaKeyword: Array.isArray(category?.metaKeywords) ? category.metaKeywords.join(", ") : (category?.metaKeyword || category?.metaKeywords || ""),
        });
        setEditErrors({});
        setOpenEdit(true);
    };

    const handleSaveEdit = async () => {
        const categoryId = getCategoryId(selectedCategory);
        if (!categoryId) return;
        const nextErrors = validateCategoryForm(editForm, { requireSeo: false });
        setEditErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        try {
            setSaving(true);
            await updateBlogCategory(categoryId, buildCategoryPayload(editForm));
            setOpenEdit(false);
            fetchCategories();
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClick = (category) => {
        setSelectedCategory(category);
        setOpenDelete(true);
    };

    const handleConfirmDelete = async () => {
        const categoryId = getCategoryId(selectedCategory);
        if (!categoryId) return;
        try {
            setSaving(true);
            await deleteBlogCategory(categoryId);
            setOpenDelete(false);
            fetchCategories();
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, flexWrap: "wrap", mb: 3 }}>
                <Box>
                    <Typography sx={{ fontSize: 32, fontWeight: 800, color: "#0B2C56" }}>Categories</Typography>
                    <Typography sx={{ color: "#334155", mt: 0.5 }}>Manage blog categories.</Typography>
                </Box>
                <PrimaryButton startIcon={<AddIcon />} onClick={() => { setForm(emptyCategoryForm); setErrors({}); setOpenAdd(true); }}>
                    Add New Category
                </PrimaryButton>
            </Box>

            {/* Table */}
            <Paper sx={{ width: "100%", border: "1px solid #D5DAE1", borderRadius: "8px", boxShadow: "none", overflow: "hidden", bgcolor: "#fff" }}>
                <Box sx={{ display: "grid", gridTemplateColumns: "0.6fr 1fr 1.2fr 1.2fr 0.6fr 0.6fr 0.8fr 0.6fr", bgcolor: "#CFE6FB", color: "#0B2C56", fontWeight: 800, fontSize: 14, minWidth: 900 }}>
                    {["Image", "Name", "Main Heading", "Short Description", "Status", "Posts", "Created At", "Actions"].map((label) => (
                        <Box key={label} sx={{ px: 2, py: 2.25 }}>{label}</Box>
                    ))}
                </Box>
                <Box sx={{ overflowX: "auto" }}>
                    {loading ? (
                        <Typography sx={{ p: 3, color: "#5B6573" }}>Loading categories...</Typography>
                    ) : categories.length === 0 ? (
                        <Typography sx={{ p: 3, color: "#5B6573" }}>No blog categories found.</Typography>
                    ) : (
                        categories.map((category) => {
                            const image = getCategoryImage(category);
                            return (
                                <Box key={category.rowId} sx={{ display: "grid", gridTemplateColumns: "0.6fr 1fr 1.2fr 1.2fr 0.6fr 0.6fr 0.8fr 0.6fr", minWidth: 900, borderTop: "1px solid #DDE2E8", alignItems: "center" }}>
                                    <Box sx={{ px: 2, py: 2 }}>
                                        {image ? (
                                            <Box component="img" src={image} alt={category?.imageAlt || category?.name || "Category"} sx={{ width: 44, height: 44, objectFit: "cover", borderRadius: "4px", border: "1px solid #E5E7EB" }} />
                                        ) : (
                                            <Box sx={{ width: 44, height: 44, borderRadius: "4px", border: "1px dashed #C7CED8", display: "flex", alignItems: "center", justifyContent: "center", color: "#0B63CE" }}>
                                                <ImageOutlinedIcon fontSize="small" />
                                            </Box>
                                        )}
                                    </Box>
                                    <Typography sx={{ px: 2, py: 2, fontWeight: 800, fontSize: 13 }}>{category?.name || "-"}</Typography>
                                    <Typography sx={{ px: 2, py: 2, fontSize: 13 }}>{category?.mainHeading || "-"}</Typography>
                                    <Typography sx={{ px: 2, py: 2, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{category?.shortDescription || category?.description || "-"}</Typography>
                                    <Box sx={{ px: 2, py: 2 }}>
                                        <Chip
                                            label={category?.status === "hide" ? "Hide" : "Show"}
                                            size="small"
                                            onClick={async () => {
                                                const newStatus = category?.status === "hide" ? "show" : "hide";
                                                try {
                                                    await updateCategoryStatus(getCategoryId(category), newStatus);
                                                    fetchCategories();
                                                } catch (e) { console.error(e); }
                                            }}
                                            sx={{ bgcolor: category?.status === "hide" ? "#FEE2E2" : "#DCFCE7", color: category?.status === "hide" ? "#991B1B" : "#166534", fontWeight: 700, cursor: "pointer" }}
                                        />
                                    </Box>
                                    <Typography sx={{ px: 2, py: 2, fontSize: 13, fontWeight: 700 }}>{getPostCount(category)}</Typography>
                                    <Typography sx={{ px: 2, py: 2, fontSize: 13 }}>{category?.createdAt ? new Date(category.createdAt).toLocaleDateString() : "-"}</Typography>
                                    <Stack direction="row" spacing={1} sx={{ px: 2, py: 3 }}>
                                        <IconButton aria-label="Edit category" onClick={() => handleEditClick(category)} sx={{ color: "#075ECC" }}>
                                            <EditOutlinedIcon fontSize="small" />
                                        </IconButton>
                                        <IconButton aria-label="Delete category" onClick={() => handleDeleteClick(category)} sx={{ color: "#E11D1D" }}>
                                            <DeleteOutlineIcon fontSize="small" />
                                        </IconButton>
                                    </Stack>
                                </Box>
                            );
                        })
                    )}
                </Box>
            </Paper>

            {/* Add Category Dialog */}
            <CategoryFormDialog
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                form={form}
                setForm={setForm}
                errors={errors}
                setErrors={setErrors}
                saving={saving}
                onSubmit={handleCreateCategory}
                title="Add New Category"
                submitLabel="Create Category"
                existingImage=""
            />

            {/* Edit Category Dialog */}
            <CategoryFormDialog
                open={openEdit}
                onClose={() => setOpenEdit(false)}
                form={editForm}
                setForm={setEditForm}
                errors={editErrors}
                setErrors={setEditErrors}
                saving={saving}
                onSubmit={handleSaveEdit}
                title="Edit Category"
                submitLabel="Update Category"
                existingImage={existingEditImage}
            />

            {/* Delete Dialog */}
            <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
                <DialogTitle>Delete Category</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to delete this category?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
                    <Button color="error" variant="contained" disabled={saving} onClick={handleConfirmDelete}>Delete</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

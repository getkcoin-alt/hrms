import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    MenuItem,
    Paper,
    Select,
    Stack,
    Tab,
    Tabs,
    TextField,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { PrimaryButton, PurpleOutline } from "../../components/ui/base/buttons";
import {
    createBlogCategory,
    deleteBlogCategory,
    getBlogCategories,
    updateBlogCategory,
    getPromotions,
    createPromotion,
    updatePromotion,
    deletePromotion,
    updateCategoryStatus,
    updatePromotionStatus,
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
    if (Array.isArray(response?.data?.categories))
        return response.data.categories;
    if (Array.isArray(response?.records)) return response.records;
    return [];
};

const getCategoryId = (category) =>
    category?._id || category?.id || category?.categoryId;

const getCategoryImage = (category) =>
    category?.categoryImage || category?.image || category?.featuredImage || "";

const getPostCount = (category) =>
    category?.posts ?? category?.postCount ?? category?.blogCount ?? 0;

const getReadCount = (category) =>
    category?.read ??
    category?.reads ??
    category?.views ??
    category?.viewCount ??
    "-";

const fieldStyles = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "4px",
        bgcolor: "#fff",
        fontSize: 14,
    },
    "& .MuiInputBase-input": {
        py: 1.1,
    },
};

const labelStyles = {
    color: "#3F4654",
    fontSize: 13,
    fontWeight: 700,
    mb: 0.75,
};

const helperTextStyles = {
    mx: 0,
    mt: 0.5,
    fontSize: 11,
};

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

    if (form.image && form.image.size > MAX_IMAGE_SIZE) {
        errors.image = "Image must be under 2 MB.";
    }

    if (requireSeo && !form.altText.trim())
        errors.altText = "Alt text is required.";
    if (!form.name.trim()) errors.name = "Category name is required.";
    if (!form.slug.trim()) {
        errors.slug = "Slug is required.";
    } else if (!/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(form.slug.trim())) {
        errors.slug = "Use letters, numbers, and hyphens only.";
    }

    if (requireSeo && !form.description.trim()) {
        errors.description = "Description is required.";
    }

    const metaTitleLength = form.metaTitle.trim().length;
    if (requireSeo && !metaTitleLength) {
        errors.metaTitle = "Meta title is required.";
    } else if (metaTitleLength && (metaTitleLength < 3 || metaTitleLength > 60)) {
        errors.metaTitle = "Meta title must be 3-60 characters.";
    }

    const metaDescriptionLength = form.metaDescription.trim().length;
    if (requireSeo && !metaDescriptionLength) {
        errors.metaDescription = "Meta description is required.";
    } else if (
        metaDescriptionLength &&
        (metaDescriptionLength < 3 || metaDescriptionLength > 120)
    ) {
        errors.metaDescription = "Meta description must be 3-120 characters.";
    }

    if (requireSeo && !form.metaKeyword.trim()) {
        errors.metaKeyword = "Meta keywords are required.";
    }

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

function CategoryImagePicker({ form, errors, onImageChange }) {
    return (
        <Box>
            <Typography sx={labelStyles}>Category Image</Typography>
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
                <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => onImageChange(event.target.files?.[0] || null)}
                />
                <CloudUploadOutlinedIcon sx={{ fontSize: 24, color: "#0B2C56" }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
                    {form.image?.name || "Upload or drag an image"}
                </Typography>
                <Typography sx={{ fontSize: 11, color: "#3F4654" }}>
                    under 2 mb size
                </Typography>
            </Box>
            {errors.image && (
                <Typography color="error" sx={{ fontSize: 11, mb: 1.5 }}>
                    {errors.image}
                </Typography>
            )}
        </Box>
    );
}

function CategoryForm({
    form,
    errors,
    saving,
    onChange,
    setForm,
    onImageChange,
    onSubmit,
}) {
    return (
        <Paper
            sx={{
                width: "100%",
                maxWidth: 320,
                p: 3,
                border: "1px solid #D5DAE1",
                borderRadius: "8px",
                boxShadow: "none",
                bgcolor: "#fff",
            }}
        >
            <Typography
                sx={{ fontSize: 20, fontWeight: 800, color: "#0B2C56", mb: 3 }}
            >
                Add New Category
            </Typography>

            <CategoryImagePicker
                form={form}
                errors={errors}
                onImageChange={onImageChange}
            />

            <Typography sx={labelStyles}>Alt Text</Typography>
            <TextField
                fullWidth
                placeholder="Describe the image for accessibility"
                value={form.altText}
                onChange={onChange("altText")}
                error={Boolean(errors.altText)}
                helperText={errors.altText}
                FormHelperTextProps={{ sx: helperTextStyles }}
                sx={{ ...fieldStyles, mb: 2 }}
            />

            <Typography sx={labelStyles}>Category Name</Typography>
            <TextField
                fullWidth
                placeholder="e.g. Technology"
                value={form.name}
                onChange={onChange("name")}
                error={Boolean(errors.name)}
                helperText={errors.name}
                FormHelperTextProps={{ sx: helperTextStyles }}
                sx={{ ...fieldStyles, mb: 2 }}
            />

            <Typography sx={labelStyles}>Category Heading</Typography>
            <TextField
                fullWidth
                placeholder="e.g. Welcome to Technology"
                value={form.mainHeading}
                onChange={onChange("mainHeading")}
                error={Boolean(errors.mainHeading)}
                helperText={errors.mainHeading}
                FormHelperTextProps={{ sx: helperTextStyles }}
                sx={{ ...fieldStyles, mb: 2 }}
            />

            <Typography sx={labelStyles}>Slug</Typography>

            <TextField
                fullWidth
                placeholder="e.g. technology"
                value={form.slug}
                onChange={onChange("slug")}
                onKeyDown={(e) => {
                    if (e.key === " ") {
                        e.preventDefault();

                        setForm((prev) => ({
                            ...prev,
                            slug: `${prev.slug}-`,
                        }));
                    }
                }}
                error={Boolean(errors.slug)}
                helperText={errors.slug}
                FormHelperTextProps={{ sx: helperTextStyles }}
                sx={{ ...fieldStyles, mb: 2 }}
            />

            <Typography sx={labelStyles}>Short Description</Typography>
            <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Brief category description..."
                value={form.description}
                onChange={onChange("description")}
                error={Boolean(errors.description)}
                helperText={errors.description}
                FormHelperTextProps={{ sx: helperTextStyles }}
                sx={{ ...fieldStyles, mb: 2.25 }}
            />

            <Box sx={{ borderTop: "1px solid #D7DCE3", pt: 2 }}>
                <Typography
                    sx={{
                        color: "#0B2C56",
                        fontSize: 12,
                        fontWeight: 800,
                        letterSpacing: 0,
                        textTransform: "uppercase",
                        mb: 2,
                    }}
                >
                    SEO Settings
                </Typography>

                <Typography sx={labelStyles}>Meta Title</Typography>
                <TextField
                    fullWidth
                    placeholder="3-60 characters"
                    value={form.metaTitle}
                    onChange={onChange("metaTitle")}
                    error={Boolean(errors.metaTitle)}
                    helperText={errors.metaTitle}
                    FormHelperTextProps={{ sx: helperTextStyles }}
                    sx={{ ...fieldStyles, mb: 2 }}
                />

                <Typography sx={labelStyles}>Meta Description</Typography>
                <TextField
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="3-160 characters"
                    value={form.metaDescription}
                    onChange={onChange("metaDescription")}
                    error={Boolean(errors.metaDescription)}
                    helperText={errors.metaDescription}
                    FormHelperTextProps={{ sx: helperTextStyles }}
                    sx={{ ...fieldStyles, mb: 2 }}
                />

                <Typography sx={labelStyles}>Meta Keywords</Typography>
                <TextField
                    fullWidth
                    placeholder="test, hdhja"
                    value={form.metaKeyword}
                    onChange={onChange("metaKeyword")}
                    error={Boolean(errors.metaKeyword)}
                    helperText={errors.metaKeyword}
                    FormHelperTextProps={{ sx: helperTextStyles }}
                    sx={{ ...fieldStyles, mb: 2 }}
                />
            </Box>

            <Button
                fullWidth
                variant="contained"
                disabled={saving}
                onClick={onSubmit}
                sx={{
                    height: 48,
                    borderRadius: "4px",
                    bgcolor: "#075ECC",
                    fontWeight: 800,
                    textTransform: "none",
                }}
            >
                {saving ? "Saving..." : "Create Category"}
            </Button>
        </Paper>
    );
}

function CategoryTable({ categories, loading, onEdit, onDelete }) {
    return (
        <Paper
            sx={{
                width: "100%",
                border: "1px solid #D5DAE1",
                borderRadius: "8px",
                boxShadow: "none",
                overflow: "hidden",
                bgcolor: "#fff",
            }}
        >
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: "0.6fr 1fr 1.2fr 1.2fr 0.6fr 0.6fr 0.8fr 0.6fr",
                    bgcolor: "#CFE6FB",
                    color: "#0B2C56",
                    fontWeight: 800,
                    fontSize: 14,
                    minWidth: 900,
                }}
            >
                {["Image", "Name", "Main Heading", "Short Description", "Status", "Posts", "Created At", "Actions"].map((label) => (
                    <Box key={label} sx={{ px: 2, py: 2.25 }}>
                        {label}
                    </Box>
                ))}
            </Box>

            <Box sx={{ overflowX: "auto" }}>
                {loading ? (
                    <Typography sx={{ p: 3, color: "#5B6573" }}>
                        Loading categories...
                    </Typography>
                ) : categories.length === 0 ? (
                    <Typography sx={{ p: 3, color: "#5B6573" }}>
                        No blog categories found.
                    </Typography>
                ) : (
                    categories.map((category) => {
                        const image = getCategoryImage(category);
                        return (
                            <Box
                                key={category.rowId}
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: "0.6fr 1fr 1.2fr 1.2fr 0.6fr 0.6fr 0.8fr 0.6fr",
                                    minWidth: 900,
                                    borderTop: "1px solid #DDE2E8",
                                    alignItems: "center",
                                }}
                            >
                                <Box sx={{ px: 2, py: 2 }}>
                                    {image ? (
                                        <Box
                                            component="img"
                                            src={image}
                                            alt={category?.imageAlt || category?.name || "Category"}
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                objectFit: "cover",
                                                borderRadius: "4px",
                                                border: "1px solid #E5E7EB",
                                            }}
                                        />
                                    ) : (
                                        <Box
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                borderRadius: "4px",
                                                border: "1px dashed #C7CED8",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                color: "#0B63CE",
                                            }}
                                        >
                                            <ImageOutlinedIcon fontSize="small" />
                                        </Box>
                                    )}
                                </Box>
                                <Typography sx={{ px: 2, py: 2, fontWeight: 800, fontSize: 13 }}>
                                    {category?.name || "-"}
                                </Typography>
                                <Typography sx={{ px: 2, py: 2, fontSize: 13 }}>
                                    {category?.mainHeading || "-"}
                                </Typography>
                                <Typography sx={{ px: 2, py: 2, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {category?.shortDescription || category?.description || "-"}
                                </Typography>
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
                                <Typography sx={{ px: 2, py: 2, fontSize: 13, fontWeight: 700 }}>
                                    {getPostCount(category)}
                                </Typography>
                                <Typography sx={{ px: 2, py: 2, fontSize: 13 }}>
                                    {category?.createdAt ? new Date(category.createdAt).toLocaleDateString() : "-"}
                                </Typography>
                                <Stack direction="row" spacing={1} sx={{ px: 2, py: 3 }}>
                                    <IconButton
                                        aria-label="Edit category"
                                        onClick={() => onEdit(category)}
                                        sx={{ color: "#075ECC" }}
                                    >
                                        <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        aria-label="Delete category"
                                        onClick={() => onDelete(category)}
                                        sx={{ color: "#E11D1D" }}
                                    >
                                        <DeleteOutlineIcon fontSize="small" />
                                    </IconButton>
                                </Stack>
                            </Box>
                        );
                    })
                )}
            </Box>
        </Paper>
    );
}

const emptyPromotionForm = {
    heading: "",
    buttonText: "",
    shortDescription: "",
    placement: "",
    relatedLink: "",
    image: null,
    altText: "",
};

const placementOptions = [
    "Blog Details",
    "Services Page",
    "Home Page",
    "Contact Page",
    "Sidebar",
];

function PromotionForm({ form, setForm, saving, onSubmit, isEdit }) {
    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    return (
        <Paper
            sx={{
                p: 3,
                border: "1px solid #D5DAE1",
                borderRadius: "8px",
                boxShadow: "none",
                bgcolor: "#fff",
            }}
        >
            <Typography sx={{ fontSize: 20, fontWeight: 800, color: "#0B2C56", mb: 3 }}>
                {isEdit ? "Edit Promotion" : "Add New Promotion"}
            </Typography>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 2 }}>
                <Box>
                    <Typography sx={labelStyles}>Heading</Typography>
                    <TextField fullWidth placeholder="Enter heading" value={form.heading} onChange={handleChange("heading")} sx={fieldStyles} />
                </Box>
                <Box>
                    <Typography sx={labelStyles}>Button Text</Typography>
                    <TextField fullWidth placeholder="Enter button text" value={form.buttonText} onChange={handleChange("buttonText")} sx={fieldStyles} />
                </Box>
            </Box>

            <Typography sx={labelStyles}>Short Description</Typography>
            <TextField fullWidth multiline rows={3} placeholder="Enter short description" value={form.shortDescription} onChange={handleChange("shortDescription")} sx={{ ...fieldStyles, mb: 2 }} />

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 2 }}>
                <Box>
                    <Typography sx={labelStyles}>Placement *</Typography>
                    <Select fullWidth displayEmpty value={form.placement} onChange={handleChange("placement")} sx={{ borderRadius: "4px", bgcolor: "#fff", fontSize: 14 }}>
                        <MenuItem value="" disabled>Select placement</MenuItem>
                        {placementOptions.map((opt) => (
                            <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                        ))}
                    </Select>
                </Box>
                <Box>
                    <Typography sx={labelStyles}>Related Link</Typography>
                    <TextField fullWidth placeholder="Enter related link (optional)" value={form.relatedLink} onChange={handleChange("relatedLink")} sx={fieldStyles} />
                </Box>
            </Box>

            <Typography sx={labelStyles}>Dynamic Image</Typography>
            <Box
                component="label"
                sx={{
                    height: 140,
                    width: 240,
                    border: "1px dashed #AEB7C4",
                    borderRadius: "4px",
                    cursor: "pointer",
                    bgcolor: "#FAFBFC",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: 0.5,
                    mb: 1,
                }}
            >
                <input type="file" accept="image/*" hidden onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.files?.[0] || null }))} />
                <CloudUploadOutlinedIcon sx={{ fontSize: 24, color: "#0B2C56" }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
                    {form.image?.name || "Click to upload image"}
                </Typography>
            </Box>

            <TextField fullWidth placeholder="Enter image alt text (optional)" value={form.altText} onChange={handleChange("altText")} sx={{ ...fieldStyles, mb: 2, maxWidth: 240 }} />

            <Button
                fullWidth
                variant="contained"
                disabled={saving || !form.placement}
                onClick={onSubmit}
                sx={{
                    height: 48,
                    borderRadius: "4px",
                    bgcolor: "#0B2C56",
                    fontWeight: 800,
                    textTransform: "none",
                    mt: 1,
                }}
            >
                {saving ? "Saving..." : isEdit ? "Update Promotion" : "Add Promotion"}
            </Button>
        </Paper>
    );
}

function PromotionTable({ promotions, onEdit, onDelete }) {
    return (
        <Paper
            sx={{
                border: "1px solid #D5DAE1",
                borderRadius: "8px",
                boxShadow: "none",
                overflow: "hidden",
                bgcolor: "#fff",
            }}
        >
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: "0.6fr 1.2fr 1fr 1.4fr 0.6fr 0.8fr 0.5fr",
                    bgcolor: "#CFE6FB",
                    color: "#0B2C56",
                    fontWeight: 800,
                    fontSize: 14,
                    minWidth: 800,
                }}
            >
                {["Image", "Heading", "Related Link", "Short Description", "Status", "Created At", "Actions"].map((label) => (
                    <Box key={label} sx={{ px: 2, py: 2 }}>{label}</Box>
                ))}
            </Box>

            <Box sx={{ overflowX: "auto" }}>
                {promotions.length === 0 ? (
                    <Typography sx={{ p: 3, color: "#5B6573" }}>No promotions found.</Typography>
                ) : (
                    promotions.map((promo, index) => (
                        <Box
                            key={promo._id || index}
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "0.6fr 1.2fr 1fr 1.4fr 0.6fr 0.8fr 0.5fr",
                                minWidth: 800,
                                borderTop: "1px solid #DDE2E8",
                                alignItems: "center",
                            }}
                        >
                            <Box sx={{ px: 2, py: 2 }}>
                                {(promo.featureImage || promo.image) ? (
                                    <Box component="img" src={promo.featureImage || promo.image} alt={promo.featureAlt || ""} sx={{ width: 44, height: 44, objectFit: "cover", borderRadius: "4px" }} />
                                ) : (
                                    <Box sx={{ width: 44, height: 44, borderRadius: "4px", border: "1px dashed #C7CED8", display: "flex", alignItems: "center", justifyContent: "center", color: "#0B63CE" }}>
                                        <ImageOutlinedIcon fontSize="small" />
                                    </Box>
                                )}
                            </Box>
                            <Typography sx={{ px: 2, py: 2, fontSize: 13, fontWeight: 700 }}>{promo.heading || "-"}</Typography>
                            <Typography sx={{ px: 2, py: 2, fontSize: 13, wordBreak: "break-all" }}>{promo.relatedLink || "-"}</Typography>
                            <Typography sx={{ px: 2, py: 2, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{promo.shortDescription || "-"}</Typography>
                            <Box sx={{ px: 2, py: 2 }}>
                                <Chip
                                    label={promo.status === "hide" ? "Hide" : "Show"}
                                    size="small"
                                    onClick={async () => {
                                        const newStatus = promo.status === "hide" ? "show" : "hide";
                                        try {
                                            await updatePromotionStatus(promo._id || promo.id, newStatus);
                                            fetchPromotions();
                                        } catch (e) { console.error(e); }
                                    }}
                                    sx={{ bgcolor: promo.status === "hide" ? "#FEE2E2" : "#DCFCE7", color: promo.status === "hide" ? "#991B1B" : "#166534", fontWeight: 700, cursor: "pointer" }}
                                />
                            </Box>
                            <Typography sx={{ px: 2, py: 2, fontSize: 13 }}>
                                {promo.createdAt ? new Date(promo.createdAt).toLocaleDateString() : "-"}
                            </Typography>
                            <Stack direction="row" spacing={0.5} sx={{ px: 1, py: 2 }}>
                                <IconButton size="small" onClick={() => onEdit(promo)} sx={{ color: "#075ECC" }}>
                                    <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                                <IconButton size="small" onClick={() => onDelete(promo)} sx={{ color: "#E11D1D" }}>
                                    <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                            </Stack>
                        </Box>
                    ))
                )}
            </Box>
            {promotions.length > 0 && (
                <Typography sx={{ p: 2, fontSize: 13, color: "#5B6573" }}>
                    Showing {promotions.length} of {promotions.length} Image
                </Typography>
            )}
        </Paper>
    );
}

export default function ContentManagement({ defaultTab = 0 }) {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(defaultTab);
    const [form, setForm] = useState(emptyCategoryForm);
    const [errors, setErrors] = useState({});
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [editForm, setEditForm] = useState(emptyCategoryForm);
    const [editErrors, setEditErrors] = useState({});
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Promotions state
    const [promotions, setPromotions] = useState([]);
    const [promoForm, setPromoForm] = useState(emptyPromotionForm);
    const [promoSaving, setPromoSaving] = useState(false);
    const [editingPromo, setEditingPromo] = useState(null); // holds _id when editing
    const [promoLoading, setPromoLoading] = useState(false);

    const fetchPromotions = async () => {
        try {
            setPromoLoading(true);
            const res = await getPromotions();
            const data = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
            setPromotions(data);
        } catch (err) {
            console.error("Error fetching promotions:", err);
            setPromotions([]);
        } finally {
            setPromoLoading(false);
        }
    };

    const handleCreateOrUpdatePromo = async () => {
        if (!promoForm.placement) return;
        try {
            setPromoSaving(true);
            const payload = new FormData();
            payload.append("heading", promoForm.heading);
            payload.append("buttonText", promoForm.buttonText);
            payload.append("shortDescription", promoForm.shortDescription);
            payload.append("placement", promoForm.placement);
            payload.append("relatedLink", promoForm.relatedLink);
            payload.append("featureAlt", promoForm.altText);
            payload.append("status", "show");
            payload.append("published", "true");
            if (promoForm.image) {
                payload.append("featureImage", promoForm.image);
            }

            if (editingPromo) {
                await updatePromotion(editingPromo, payload);
            } else {
                payload.append("slug", (promoForm.heading || "promo").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now());
                await createPromotion(payload);
            }
            setPromoForm(emptyPromotionForm);
            setEditingPromo(null);
            fetchPromotions();
        } catch (err) {
            console.error("Promotion save error:", err);
        } finally {
            setPromoSaving(false);
        }
    };

    const handleDeletePromo = async (promo) => {
        const id = promo?._id || promo?.id;
        if (!id) return;
        if (!window.confirm("Delete this promotion?")) return;
        try {
            await deletePromotion(id);
            fetchPromotions();
        } catch (err) {
            console.error("Delete promotion error:", err);
        }
    };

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

    useEffect(() => {
        fetchCategories();
        fetchPromotions();
    }, []);

    const handleFormChange = (field) => (event) => {
        const value =
            field === "slug"
                ? event.target.value
                    .toLowerCase()
                    .replace(/\s+/g, "-")
                    .replace(/[^a-z0-9-]/g, "")
                : event.target.value;

        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleEditFormChange = (field) => (event) => {
        const value =
            field === "slug" ? createSlug(event.target.value) : event.target.value;
        setEditForm((prev) => ({
            ...prev,
            [field]: value,
            ...(field === "name" && !prev.slug ? { slug: createSlug(value) } : {}),
        }));
        setEditErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const handleCreateCategory = async () => {
        const nextErrors = validateCategoryForm(form);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        try {
            setSaving(true);
            await createBlogCategory(buildCategoryPayload(form));
            setForm(emptyCategoryForm);
            setErrors({});
            fetchCategories();
        } finally {
            setSaving(false);
        }
    };

    const handleEditClick = (category) => {
        setSelectedCategory(category);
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
        <Box sx={{ bgcolor: "#F6F8FB", minHeight: "100%" }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 2,
                    flexWrap: "wrap",
                    mb: 3,
                }}
            >
                <Box>
                    <Typography sx={{ fontSize: 32, fontWeight: 800, color: "#0B2C56" }}>
                        Content Management
                    </Typography>
                    <Typography sx={{ color: "#334155", mt: 0.5 }}>
                        Manage blog categories and promotions.
                    </Typography>
                </Box>

                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                    <PurpleOutline onClick={() => navigate("/blog-cms")}>
                        Blogs
                    </PurpleOutline>
                    <PrimaryButton
                        startIcon={<AddIcon />}
                        onClick={() => navigate("/blog-cms/add")}
                    >
                        Add Blog
                    </PrimaryButton>
                </Stack>
            </Box>

            <Tabs
                value={activeTab}
                onChange={(_, newValue) => setActiveTab(newValue)}
                sx={{
                    borderBottom: "1px solid #D5DAE1",
                    mb: 4,
                    minHeight: 44,
                    "& .MuiTab-root": {
                        minHeight: 44,
                        px: 0,
                        mr: 4,
                        color: "#334155",
                        fontSize: 17,
                        fontWeight: 800,
                        textTransform: "none",
                    },
                    "& .Mui-selected": { color: "#075ECC !important" },
                    "& .MuiTabs-indicator": { bgcolor: "#075ECC", height: 2 },
                }}
            >
                <Tab label="Categories" />
                <Tab label="Promotions" />
            </Tabs>

            {activeTab === 0 && (
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "320px 1fr",
                        },
                        gap: 4,
                        alignItems: "start",
                    }}
                >
                    <CategoryForm
                        form={form}
                        errors={errors}
                        saving={saving}
                        setForm={setForm}
                        onChange={handleFormChange}
                        onImageChange={(image) => {
                            setForm((prev) => ({ ...prev, image }));
                            setErrors((prev) => ({ ...prev, image: "" }));
                        }}
                        onSubmit={handleCreateCategory}
                    />

                    <Box>
                        <CategoryTable
                            categories={categories}
                            loading={loading}
                            onEdit={handleEditClick}
                            onDelete={handleDeleteClick}
                        />
                    </Box>
                </Box>
            )}

            {activeTab === 1 && (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <PromotionForm
                        form={promoForm}
                        setForm={setPromoForm}
                        saving={promoSaving}
                        isEdit={editingPromo !== null}
                        onSubmit={handleCreateOrUpdatePromo}
                    />
                    <PromotionTable
                        promotions={promotions}
                        onEdit={(promo) => {
                            setEditingPromo(promo._id || promo.id);
                            setPromoForm({
                                heading: promo.heading || "",
                                buttonText: promo.buttonText || "",
                                shortDescription: promo.shortDescription || "",
                                placement: promo.placement || "",
                                relatedLink: promo.relatedLink || "",
                                image: null,
                                altText: promo.featureAlt || promo.altText || "",
                            });
                        }}
                        onDelete={handleDeletePromo}
                    />
                </Box>
            )}

            <Dialog
                open={openEdit}
                onClose={() => setOpenEdit(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Edit Category</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 1 }}>
                        <CategoryImagePicker
                            form={editForm}
                            errors={editErrors}
                            onImageChange={(image) => {
                                setEditForm((prev) => ({ ...prev, image }));
                                setEditErrors((prev) => ({ ...prev, image: "" }));
                            }}
                        />

                        {[
                            ["altText", "Alt Text", "Describe the image for accessibility"],
                            ["name", "Category Name", "e.g. Technology"],
                            ["mainHeading", "Category Heading", "e.g. Welcome to Technology"],
                            ["slug", "Slug", "e.g. technology"],
                            ["description", "Short Description", "Brief category description..."],
                            ["metaTitle", "Meta Title", "3-60 characters"],
                            ["metaDescription", "Meta Description", "3-120 characters"],
                            ["metaKeyword", "Meta Keywords", "test, hdhja"],
                        ].map(([field, label, placeholder]) => (
                            <Box key={field}>
                                <Typography sx={labelStyles}>{label}</Typography>
                                <TextField
                                    fullWidth
                                    multiline={
                                        field === "description" || field === "metaDescription"
                                    }
                                    rows={
                                        field === "description"
                                            ? 4
                                            : field === "metaDescription"
                                                ? 3
                                                : 1
                                    }
                                    placeholder={placeholder}
                                    value={editForm[field]}
                                    onChange={handleEditFormChange(field)}
                                    onKeyDown={
                                        field === "slug"
                                            ? (e) => {
                                                if (e.key === " ") {
                                                    e.preventDefault();

                                                    setEditForm((prev) => ({
                                                        ...prev,
                                                        slug: `${prev.slug}-`,
                                                    }));
                                                }
                                            }
                                            : undefined
                                    }
                                />
                            </Box>
                        ))}
                    </Box>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        disabled={saving}
                        onClick={handleSaveEdit}
                    >
                        Update Category
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
                <DialogTitle>Delete Category</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete this category?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
                    <Button
                        color="error"
                        variant="contained"
                        disabled={saving}
                        onClick={handleConfirmDelete}
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

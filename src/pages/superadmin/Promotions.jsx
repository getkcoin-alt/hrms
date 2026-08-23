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
    MenuItem,
    Paper,
    Select,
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
    getPromotions,
    createPromotion,
    updatePromotion,
    deletePromotion,
    updatePromotionStatus,
} from "../../api/services/blog.service";

const labelStyles = {
    color: "#3F4654",
    fontSize: 13,
    fontWeight: 700,
    mb: 0.75,
};

const fieldStyles = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "4px",
        bgcolor: "#fff",
        fontSize: 14,
    },
    "& .MuiInputBase-input": { py: 1.1 },
};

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

function PromotionFormDialog({ open, onClose, form, setForm, saving, onSubmit, title, submitLabel, existingImage }) {
    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const preview = form.image ? URL.createObjectURL(form.image) : existingImage;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <Box sx={{ pt: 1 }}>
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
                    {preview && (
                        <Box component="img" src={preview} alt="Preview" sx={{ width: 100, height: 80, objectFit: "cover", borderRadius: "4px", border: "1px solid #E5E7EB", mb: 1 }} />
                    )}
                    <Box
                        component="label"
                        sx={{ height: 140, border: "1px dashed #AEB7C4", borderRadius: "4px", cursor: "pointer", bgcolor: "#FAFBFC", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 0.5, mb: 1 }}
                    >
                        <input type="file" accept="image/*" hidden onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.files?.[0] || null }))} />
                        <CloudUploadOutlinedIcon sx={{ fontSize: 24, color: "#0B2C56" }} />
                        <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{form.image?.name || (existingImage ? "Change image" : "Click to upload image")}</Typography>
                    </Box>

                    <TextField fullWidth placeholder="Enter image alt text (optional)" value={form.altText} onChange={handleChange("altText")} sx={{ ...fieldStyles, mb: 1 }} />
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" disabled={saving || !form.placement} onClick={onSubmit}>
                    {saving ? "Saving..." : submitLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default function Promotions() {
    const [promotions, setPromotions] = useState([]);
    const [promoForm, setPromoForm] = useState(emptyPromotionForm);
    const [promoSaving, setPromoSaving] = useState(false);
    const [editingPromo, setEditingPromo] = useState(null);
    const [existingPromoImage, setExistingPromoImage] = useState("");
    const [promoLoading, setPromoLoading] = useState(false);
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);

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

    useEffect(() => { fetchPromotions(); }, []);

    const handleCreatePromo = async () => {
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
            payload.append("slug", (promoForm.heading || "promo").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now());
            await createPromotion(payload);
            setPromoForm(emptyPromotionForm);
            setOpenAdd(false);
            fetchPromotions();
        } catch (err) {
            console.error("Promotion save error:", err);
        } finally {
            setPromoSaving(false);
        }
    };

    const handleUpdatePromo = async () => {
        if (!promoForm.placement || !editingPromo) return;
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
            await updatePromotion(editingPromo, payload);
            setPromoForm(emptyPromotionForm);
            setEditingPromo(null);
            setExistingPromoImage("");
            setOpenEdit(false);
            fetchPromotions();
        } catch (err) {
            console.error("Promotion update error:", err);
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

    const handleEditClick = (promo) => {
        setEditingPromo(promo._id || promo.id);
        setExistingPromoImage(promo.featureImage || promo.image || "");
        setPromoForm({
            heading: promo.heading || "",
            buttonText: promo.buttonText || "",
            shortDescription: promo.shortDescription || "",
            placement: promo.placement || "",
            relatedLink: promo.relatedLink || "",
            image: null,
            altText: promo.featureAlt || promo.altText || "",
        });
        setOpenEdit(true);
    };

    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, flexWrap: "wrap", mb: 3 }}>
                <Box>
                    <Typography sx={{ fontSize: 32, fontWeight: 800, color: "#0B2C56" }}>Promotions</Typography>
                    <Typography sx={{ color: "#334155", mt: 0.5 }}>Manage promotional banners and content.</Typography>
                </Box>
                <PrimaryButton startIcon={<AddIcon />} onClick={() => { setPromoForm(emptyPromotionForm); setExistingPromoImage(""); setOpenAdd(true); }}>
                    Add New Promotion
                </PrimaryButton>
            </Box>

            {/* Table */}
            <Paper sx={{ border: "1px solid #D5DAE1", borderRadius: "8px", boxShadow: "none", overflow: "hidden", bgcolor: "#fff" }}>
                <Box sx={{ display: "grid", gridTemplateColumns: "0.6fr 1.2fr 1fr 1.4fr 0.6fr 0.8fr 0.5fr", bgcolor: "#CFE6FB", color: "#0B2C56", fontWeight: 800, fontSize: 14, minWidth: 800 }}>
                    {["Image", "Heading", "Related Link", "Short Description", "Status", "Created At", "Actions"].map((label) => (
                        <Box key={label} sx={{ px: 2, py: 2 }}>{label}</Box>
                    ))}
                </Box>
                <Box sx={{ overflowX: "auto" }}>
                    {promoLoading ? (
                        <Typography sx={{ p: 3, color: "#5B6573" }}>Loading promotions...</Typography>
                    ) : promotions.length === 0 ? (
                        <Typography sx={{ p: 3, color: "#5B6573" }}>No promotions found.</Typography>
                    ) : (
                        promotions.map((promo, index) => (
                            <Box key={promo._id || index} sx={{ display: "grid", gridTemplateColumns: "0.6fr 1.2fr 1fr 1.4fr 0.6fr 0.8fr 0.5fr", minWidth: 800, borderTop: "1px solid #DDE2E8", alignItems: "center" }}>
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
                                <Typography sx={{ px: 2, py: 2, fontSize: 13 }}>{promo.createdAt ? new Date(promo.createdAt).toLocaleDateString() : "-"}</Typography>
                                <Stack direction="row" spacing={0.5} sx={{ px: 1, py: 2 }}>
                                    <IconButton size="small" onClick={() => handleEditClick(promo)} sx={{ color: "#075ECC" }}>
                                        <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton size="small" onClick={() => handleDeletePromo(promo)} sx={{ color: "#E11D1D" }}>
                                        <DeleteOutlineIcon fontSize="small" />
                                    </IconButton>
                                </Stack>
                            </Box>
                        ))
                    )}
                </Box>
                {promotions.length > 0 && (
                    <Typography sx={{ p: 2, fontSize: 13, color: "#5B6573" }}>
                        Showing {promotions.length} of {promotions.length} promotions
                    </Typography>
                )}
            </Paper>

            {/* Add Promotion Dialog */}
            <PromotionFormDialog
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                form={promoForm}
                setForm={setPromoForm}
                saving={promoSaving}
                onSubmit={handleCreatePromo}
                title="Add New Promotion"
                submitLabel="Create Promotion"
                existingImage=""
            />

            {/* Edit Promotion Dialog */}
            <PromotionFormDialog
                open={openEdit}
                onClose={() => { setOpenEdit(false); setEditingPromo(null); setExistingPromoImage(""); }}
                form={promoForm}
                setForm={setPromoForm}
                saving={promoSaving}
                onSubmit={handleUpdatePromo}
                title="Edit Promotion"
                submitLabel="Update Promotion"
                existingImage={existingPromoImage}
            />
        </Box>
    );
}

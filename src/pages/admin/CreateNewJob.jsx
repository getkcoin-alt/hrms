import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
    Box,
    Grid,
    Typography,
    InputLabel,
    Select,
    MenuItem,
    styled,
    Breadcrumbs,
} from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import DescriptionIcon from "@mui/icons-material/Description";
import SettingsIcon from "@mui/icons-material/Settings";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import UpdateIcon from "@mui/icons-material/Update";
import { PrimaryButton, ExportPdfButton } from "../../components/ui/base/buttons";
import jobManagementService from "../../api/services/jobManagement.service";
import { toastAPI } from "../../services/toastBridge";

const CustomTextField = styled("input")({
    width: "100%",
    padding: "10px 12px",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "6px",
    fontSize: "0.9rem",
    backgroundColor: "var(--color-surface)",
    "&:focus": {
        outline: "none",
        borderColor: "var(--color-primary)",
    },
    "&:disabled": {
        backgroundColor: "#f5f5f5",
        color: "#999",
    },
});

const CustomTextarea = styled("textarea")({
    width: "100%",
    padding: "10px 12px",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "6px",
    fontSize: "0.9rem",
    minHeight: "150px",
    resize: "vertical",
    fontFamily: "inherit",
    backgroundColor: "var(--color-surface)",
    "&:focus": {
        outline: "none",
        borderColor: "var(--color-primary)",
    },
});

const schema = yup.object({
    title: yup.string().required("Job Title is required"),
    description: yup.string().required("Description is required"),
    location: yup.string().required("Location is required"),
    companyName: yup.string().required("Company Name is required"),
    salary: yup.number().positive("Must be positive").required("Salary is required"),
    experienceYears: yup.number().min(0).required("Experience is required"),
    openings: yup
        .number()
        .positive()
        .integer()
        .required("Total Openings is required"),
    status: yup.string().oneOf(["active", "closed"]).required("Status is required"),
});

export default function CreateNewJob() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm({
        resolver: yupResolver(schema),
        mode: "onTouched",
        defaultValues: {
            status: "active",
        },
    });

    const loadJobData = useCallback(async () => {
        try {
            const res = await jobManagementService.getAllJobs();
            if (res?.success) {
                const job = res.data?.find((j) => j._id === id);
                if (job) {
                    reset({
                        title: job.title || "",
                        description: job.description || "",
                        location: job.location || "",
                        companyName: job.companyName || "",
                        salary: job.salary || "",
                        experienceYears: job.experienceYears || 0,
                        openings: job.openings || 1,
                        status: job.isActive ? "active" : "closed",
                    });
                }
            }
        } catch {
            // handled
        }
    }, [id, reset]);

    useEffect(() => {
        if (isEditMode) {
            loadJobData();
        }
    }, [isEditMode, loadJobData]);

    const onSubmit = async (data) => {
        try {
            const payload = {
                title: data.title,
                description: data.description,
                location: data.location,
                companyName: data.companyName,
                salary: Number(data.salary),
                experienceYears: Number(data.experienceYears),
                openings: Number(data.openings),
            };

            let res;
            if (isEditMode) {
                res = await jobManagementService.updateJob(id, payload);
            } else {
                res = await jobManagementService.createJob(payload);
            }
            if (res?.success) {
                navigate("/job-management/manage-jobs");
            }
        } catch {
            // httpClient handles error toast
        }
    };

    return (
        <Box>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" fontWeight={700}>
                    {isEditMode ? "Edit Job" : "Create New Job"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {isEditMode
                        ? "Update the job details below."
                        : "Configure and publish a new employment opportunity in the system."}
                </Typography>
            </Box>

            {/* Breadcrumb */}
            <Breadcrumbs
                separator={<NavigateNextIcon fontSize="small" />}
                sx={{ mb: 3 }}
            >
                <Link
                    to="/job-management/dashboard"
                    style={{ textDecoration: "none", color: "inherit" }}
                >
                    Job Management
                </Link>
                <Typography color="var(--color-primary)" fontWeight={500}>
                    Create New Job
                </Typography>
            </Breadcrumbs>

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                {/* General Information */}
                <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                        <WorkOutlineIcon sx={{ color: "var(--color-primary)" }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            General Information
                        </Typography>
                    </Box>
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Job ID
                            </InputLabel>
                            <CustomTextField value="Auto-Fill" disabled />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Job Title <span style={{ color: "red" }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                placeholder="e.g. Senior Software Engineer"
                                {...register("title")}
                            />
                            {errors.title && (
                                <Typography color="error" fontSize="12px" mt={0.5}>
                                    {errors.title.message}
                                </Typography>
                            )}
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <DescriptionIcon
                                    sx={{ color: "var(--color-primary)", fontSize: 18 }}
                                />
                                <InputLabel sx={{ fontWeight: 500, fontSize: "0.85rem" }}>
                                    Description <span style={{ color: "red" }}>*</span>
                                </InputLabel>
                            </Box>
                            <CustomTextarea
                                placeholder="Enter job Description"
                                {...register("description")}
                            />
                            {errors.description && (
                                <Typography color="error" fontSize="12px" mt={0.5}>
                                    {errors.description.message}
                                </Typography>
                            )}
                        </Grid>
                    </Grid>
                </Box>

                {/* Position Details */}
                <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                        <DescriptionIcon sx={{ color: "var(--color-primary)" }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            Position Details
                        </Typography>
                    </Box>
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Location <span style={{ color: "red" }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                placeholder="Enter Location"
                                {...register("location")}
                            />
                            {errors.location && (
                                <Typography color="error" fontSize="12px" mt={0.5}>
                                    {errors.location.message}
                                </Typography>
                            )}
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Company Name <span style={{ color: "red" }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                placeholder="Enter Company Name"
                                {...register("companyName")}
                            />
                            {errors.companyName && (
                                <Typography color="error" fontSize="12px" mt={0.5}>
                                    {errors.companyName.message}
                                </Typography>
                            )}
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Salary Range (Annual) <span style={{ color: "red" }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                type="number"
                                placeholder="Enter Salary"
                                {...register("salary")}
                            />
                            {errors.salary && (
                                <Typography color="error" fontSize="12px" mt={0.5}>
                                    {errors.salary.message}
                                </Typography>
                            )}
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Experience <span style={{ color: "red" }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                type="number"
                                placeholder="Enter total experience"
                                {...register("experienceYears")}
                            />
                            {errors.experienceYears && (
                                <Typography color="error" fontSize="12px" mt={0.5}>
                                    {errors.experienceYears.message}
                                </Typography>
                            )}
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Total Openings <span style={{ color: "red" }}>*</span>
                            </InputLabel>
                            <CustomTextField
                                type="number"
                                placeholder="e.g. 5"
                                {...register("openings")}
                            />
                            {errors.openings && (
                                <Typography color="error" fontSize="12px" mt={0.5}>
                                    {errors.openings.message}
                                </Typography>
                            )}
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Status <span style={{ color: "red" }}>*</span>
                            </InputLabel>
                            <Select
                                fullWidth
                                size="small"
                                defaultValue="active"
                                {...register("status")}
                                error={!!errors.status}
                            >
                                <MenuItem value="active">Active</MenuItem>
                                <MenuItem value="closed">Closed</MenuItem>
                            </Select>
                            {errors.status && (
                                <Typography color="error" fontSize="12px" mt={0.5}>
                                    {errors.status.message}
                                </Typography>
                            )}
                        </Grid>
                    </Grid>
                </Box>

                {/* System Metadata */}
                <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                        <SettingsIcon sx={{ color: "var(--color-primary)" }} />
                        <Typography variant="subtitle1" fontWeight={600}>
                            System Metadata
                        </Typography>
                    </Box>
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Created At
                            </InputLabel>
                            <Box
                                sx={{
                                    p: "10px 12px",
                                    bgcolor: "#f3e8ff",
                                    borderRadius: "6px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                }}
                            >
                                <CalendarTodayIcon sx={{ fontSize: 16, color: "#7c3aed" }} />
                                <Typography variant="body2">
                                    {new Date().toLocaleString("en-IN", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <InputLabel sx={{ mb: 0.5, fontWeight: 500, fontSize: "0.85rem" }}>
                                Updated At
                            </InputLabel>
                            <Box
                                sx={{
                                    p: "10px 12px",
                                    bgcolor: "#f3e8ff",
                                    borderRadius: "6px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                }}
                            >
                                <UpdateIcon sx={{ fontSize: 16, color: "#7c3aed" }} />
                                <Typography variant="body2">Auto-filled on save</Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>

                {/* Action Buttons */}
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: 2,
                        mt: 4,
                    }}
                >
                    <ExportPdfButton
                        component={Link}
                        to="/job-management/manage-jobs"
                    >
                        Cancel
                    </ExportPdfButton>
                    <PrimaryButton type="submit" disabled={isSubmitting}>
                        {isSubmitting
                            ? isEditMode ? "Updating..." : "Creating..."
                            : isEditMode ? "Update Job" : "Create New Job"}
                    </PrimaryButton>
                </Box>
            </Box>
        </Box>
    );
}

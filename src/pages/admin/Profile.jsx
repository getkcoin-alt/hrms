import React, { useEffect, useMemo, useState } from "react";
import { Box, Grid, Stack, Typography } from "@mui/material";
import GlobalBreadcrumb from "../../components/ui/base/Breadcrumb";
import { PrimaryButton } from "../../components/ui/base/buttons";
import EditCompanyDrawer from "../../components/ui/components/offcanvas/EditCompanyDrawer";
import EditAdminDrawer from "../../components/ui/components/offcanvas/EditAdminDrawer";
import { profileService } from "../../api"; // adjust path
import EditIcon from "@mui/icons-material/Edit";
import CardShimmer from "../../components/common/shimmer/CardShimmer";
import FormShimmer from "../../components/common/shimmer/FormShimmer";
import useSmartFetch from "../../hooks/useSmartFetch";

export default function Profile() {
  const [companyData, setCompanyData] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [openCompanyEdit, setOpenCompanyEdit] = useState(false);
  const [openAdminEdit, setOpenAdminEdit] = useState(false);

  const {
    data: profileData,
    loading,
    refreshing,
    refetch,
  } = useSmartFetch("admin-profile", () => profileService.getAdminProfile(), {
    select: (res) => res?.data || null,
    showBackgroundError: true,
  });

  useEffect(() => {
    if (!profileData) return;
    setCompanyData(profileData.companyDetail || {});
    setAdminData(profileData.adminDetail || profileData);
  }, [profileData]);

  const pageTitle = useMemo(() => (refreshing ? "Profile" : "Profile"), [refreshing]);

  if (loading) {
    return (
      <Box>
        <Box mb={3}>
          <CardShimmer height={72} lines={0} />
        </Box>
        <Typography variant="h6" fontWeight={600} mb={1.5}>
          Company Information
        </Typography>
        <Box sx={{ mb: 4 }}>
          <FormShimmer fields={4} columns={2} />
        </Box>
        <Typography variant="h6" fontWeight={600} mb={1.5}>
          Admin Information
        </Typography>
        <FormShimmer fields={4} columns={2} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box mb={3}>
        {/* <GlobalBreadcrumb /> */}
        <Typography variant="h6" fontWeight={600}>
          {pageTitle}
        </Typography>
      </Box>
      
      {/* Company Header Card */}
      <Box
        sx={{
          bgcolor: "var(--color-surface)",
          border: "1px solid var(--color-neutral-100)",
          borderRadius: 2,
          p: 3,
          mb: 4,
          boxShadow: "0 2px 8px var(--color-black-alpha-5)",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Box
              sx={{
                width: 120,
                height: 64,
                border: "1px solid var(--color-neutral-100)",
                borderRadius: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "var(--color-surface)",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {companyData?.logo ? (
                <Box
                  component="img"
                  src={companyData?.logo}
                  alt="Company logo"
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    display: "block",
                    bgcolor: '#525252',
                    px: 2
                  }}
                />
              ) : <Typography variant="caption" color="text.secondary">No Logo</Typography>}
            </Box>
            <Box>
              <Typography fontWeight={600} variant="h6">
                {companyData?.companyName }
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {companyData?.companyName || "-"}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5}>
            <PrimaryButton size="small" onClick={() => setOpenCompanyEdit(true)}>
              Change Logo
            </PrimaryButton>
          </Stack>
        </Stack>
      </Box>

      {/* Company Information */}
      <Typography fontWeight={600} mb={1.5}>
        Company Information
      </Typography>

      <Box
        sx={{
          bgcolor: "var(--color-surface)",
          border: "1px solid var(--color-neutral-100)",
          borderRadius: 2,
          p: 3,
          mb: 4,
          boxShadow: "0 2px 8px var(--color-black-alpha-5)",
        }}
      >
        <Grid container spacing={3}>
          <Grid size = {{xs: 11, md:5}}>
            <Info label="Company Name" value={companyData?.companyName} />
            <Info label="Address" value={companyData?.address} />
            <Info label="Country" value={companyData?.country} />
            <Info label="Start Time" value={companyData?.workStartTime} />
          </Grid>
          <Grid size = {{xs: 11, md:5}}>
            <Info label="Currency" value={companyData?.currency || "INR"} />
            <Info label="Plan" value={companyData?.plan || "Gold"} />
            <Info label="Plan Type" value={companyData?.planType || "Yearly"} />
            <Info label="End Time" value={companyData?.workEndTime} />
          </Grid>
          <Grid size = {{xs: 1, md:2}} display='flex' justifyContent= 'flex-end'>
            <PrimaryButton
              size="small"
              startIcon={<EditIcon />}
              onClick={() => setOpenCompanyEdit(true)}
            >
              Edit Profile
            </PrimaryButton>
          </Grid>
        </Grid>
      </Box>

      {/* Admin Information */}
      <Typography fontWeight={600} mb={1.5}>
        Admin Information
      </Typography>

      <Box
        sx={{
          bgcolor: "var(--color-surface)",
          border: "1px solid var(--color-neutral-100)",
          borderRadius: 2,
          p: 3,
          boxShadow: "0 2px 8px var(--color-black-alpha-5)",
        }}
      >
        <Grid container spacing={3}>
          <Grid size = {{xs: 11, md:5}}>
            <Info label="First Name" value={adminData?.firstName} />
            <Info label="Last Name" value={adminData?.lastName} />
          </Grid>
          <Grid size = {{xs: 11, md:5}}>
            <Info label="Phone" value={adminData?.phone} />
            <Info label="Email" value={adminData?.email} />
          </Grid>
          <Grid size = {{xs: 1, md:2}} display='flex' justifyContent= 'flex-end'>
            <PrimaryButton
              size="small"
              startIcon={<EditIcon />}
              onClick={() => setOpenAdminEdit(true)}
            >
              Edit Profile
            </PrimaryButton>
          </Grid>
        </Grid>
      </Box>

      {/* Drawers */}
      <EditCompanyDrawer
        open={openCompanyEdit}
        onClose={() => setOpenCompanyEdit(false)}
        initialData={companyData}
        onSuccess={() => {
          refetch();
        }}
      />

      <EditAdminDrawer
        open={openAdminEdit}
        onClose={() => setOpenAdminEdit(false)}
        initialData={adminData}
        onSuccess={() => {
          refetch();
        }}
      />
    </Box>
  );
}

/* Reusable Info Row */
const Info = ({ label, value }) => (
  <Stack direction="row" spacing={1} alignItems="flex-start" mb={1.8}>
    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 160 }}>
      {label}
    </Typography>
    <Typography variant="body2" color="text.secondary">:</Typography>
    <Typography variant="body2" fontWeight={500}>
      {value || "-"}
    </Typography>
  </Stack>
);

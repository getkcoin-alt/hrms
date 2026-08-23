

import { Typography, Box, Grid, Divider } from "@mui/material";
import { PrimaryButton, ExportPdfButton } from '../../components/ui/base/buttons';
import GlobalBreadcrumb from '../../components/ui/base/Breadcrumb';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import AntSwitch from "../../components/ui/base/AntSwitch";

const GoogleCaptchaSettings = () => {

    const [isAppUpdateEnabled, setIsAppUpdateEnabled] = useState(true)


    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 2 }}>
                <Box>
                    {/* <GlobalBreadcrumb /> */}
                    <Typography variant="h6" fontWeight={600} color="text.primary">
                        Google Recaptcha
                    </Typography>
                </Box>
            </Box>
            <Divider />
            <Box component="form" >
                <Grid container spacing={3}>
                    {/* App Update Switch */}
                    <Grid size={{ xs: 12, sm: 12, md: 6 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                            <Typography fontWeight={500}>Google Recaptcha v2</Typography>
                            <AntSwitch
                                checked={isAppUpdateEnabled}
                                onChange={() => setIsAppUpdateEnabled(!isAppUpdateEnabled)}
                                inputProps={{ 'aria-label': 'app update switch' }}
                            />
                        </Box>
                    </Grid>
                </Grid>
                <Grid sx={{ display: 'flex', alignItems: 'center', mt: 2, gap: 1 }}>
                    <Typography fontWeight={500}>Visit</Typography>
                    <Typography fontWeight={500} color='primary'>https://www.google.com/recaptcha/admin</Typography>
                </Grid>

                {/* Submit Buttons */}
                <Box mt={3}>
                    <PrimaryButton type="submit">
                        Update
                    </PrimaryButton>
                    <ExportPdfButton component={Link} to="/dashboard" sx={{ ml: 2 }}>
                        Cancel
                    </ExportPdfButton>
                </Box>
            </Box>
        </Box>
    );
};

export default GoogleCaptchaSettings;

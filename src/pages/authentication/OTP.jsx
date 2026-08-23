import React, { useState, useEffect } from 'react';
import { Box, TextField, Button, Typography, Checkbox, FormControlLabel, InputAdornment, IconButton, Stack, Link, Grid, styled } from "@mui/material";
import { Visibility, VisibilityOff } from '@mui/icons-material';

const CustomTextField = styled(TextField)({
    '& .MuiInputBase-input': {
        color: 'var(--color-black)',
        backgroundColor: 'var(--color-surface)',
        padding: '11px 20px',
        fontSize: '14px',
    },
    '& .MuiOutlinedInput-root': {
        '& fieldset': { borderColor: 'var(--color-border-strong)' },
        '&:hover fieldset': { borderColor: 'var(--color-black)' },
        '&.Mui-focused fieldset': { borderColor: 'var(--color-primary)', boxShadow: 'none' },
    },
});

const CustomOTP = styled(TextField)({
    '& .MuiInputBase-input': {
        color: 'var(--color-black)',
        backgroundColor: 'var(--color-surface)',
        padding: '11px 20px',
        fontSize: '14px',
    },
    '& .MuiOutlinedInput-root': {
        '& fieldset': { borderColor: 'var(--color-border-strong)' },
        '&:hover fieldset': { borderColor: 'var(--color-border-strong)' },
        '&.Mui-focused fieldset': { borderColor: 'var(--color-primary)', boxShadow: 'none' },
    },
});

const OTPPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [isOTPMode, setIsOTPMode] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [timer, setTimer] = useState(60);
    const [showResend, setShowResend] = useState(false);

    useEffect(() => {
        let interval = null;
        if (isOTPMode && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setShowResend(true);
        }
        return () => clearInterval(interval);
    }, [isOTPMode, timer]);

    const handleOTPModeChange = (event) => {
        const checked = event.target.checked;
        setIsOTPMode(checked);
        if (checked && email) {
            // console.log('Get OTP API called for email:', email);
            setTimer(60);
            setShowResend(false);
            setOtp('');
        }
        if (!checked) {
            setPassword('');
        }
    };

    const handleResendOTP = () => {
        if (email) {
            // console.log('Resend OTP API called for email:', email);
            setTimer(60);
            setShowResend(false);
        }
    };

    const handleOtpChange = (index, value) => {
        if (isNaN(value) || value.length > 1) return;
        const newOtp = otp.split('');
        newOtp[index] = value;
        setOtp(newOtp.join(''));
        if (value && index < 5) {
            document.getElementById(`otp-input-${index + 1}`)?.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            document.getElementById(`otp-input-${index - 1}`)?.focus();
        }
    };

    const isValidEmail = email.includes('@') && email.includes('.');
    const isFormValid = isValidEmail && (isOTPMode ? otp.length === 6 : password.length >= 6);

    const handleLogin = () => {
        if (isOTPMode) {
            // console.log('Login with OTP:', { email, otp });
        } else {
            // console.log('Login with Password:', { email, password });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        handleLogin();
    };

    const formatTimer = () => {
        const minutes = String(Math.floor(timer / 60)).padStart(2, '0');
        const seconds = String(timer % 60).padStart(2, '0');
        return `${minutes}:${seconds}`;
    };

    return (
        <Box
            sx={{
                minHeight: '94vh',
                backgroundColor: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <Grid
                sx={{
                    borderRadius: '8px',
                    overflow: 'hidden',
                    width: '100%',
                    maxWidth: { xs: '400px', md: '1200px' },
                    // Remove border if for understanding only
                    // border: '1px solid var(--color-indigo-200-alt4)',
                }}
            >
                <Grid container sx={{ height: { xs: 'auto', md: '700px' } }}>  {/* Fixed height for desktop to match Figma tall look */}
                    {/* Left Side - Login Form */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Box
                            component="form"
                            onSubmit={handleSubmit}
                            sx={{
                                p: { xs: 4, md: 8 },
                                backgroundColor: '#fbfbfb',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                            }}
                        >

                            <Typography variant="h6" color="var(--color-text-tertiary)" gutterBottom>
                                Welcome back! 👋
                            </Typography>
                            <Typography variant="h3" fontWeight="bold" color="var(--color-black)" gutterBottom mb={4}>
                                Login to your account
                            </Typography>

                            {/* Email Field */}
                            <Typography variant="body2" component="label" display="block" sx={{ mb: 0.5, color: 'var(--color-black)' }}>
                                Email
                            </Typography>
                            <CustomTextField
                                fullWidth
                                placeholder="Please enter email"
                                variant="outlined"
                                size="small"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                sx={{ mb: 3, '& .MuiInputBase-input': { fontSize: '14px' } }}
                            />

                            {/* Password or OTP Field */}
                            <Typography variant="body2" component="label" display="block" sx={{ mb: 0.5, color: 'var(--color-black)' }}>
                                {isOTPMode ? 'OTP' : 'Password'}
                            </Typography>

                            {isOTPMode ? (
                                <>
                                    <Box
                                        sx={{
                                            width: '100%',
                                            maxWidth: '420px',
                                            mx: 'auto', // center horizontally
                                            height: '64px',
                                            backgroundColor: '#fbfbfb',
                                            border: '1px solid var(--color-neutral-100-alt6)',
                                            borderRadius: '16px',
                                            boxShadow: '0 2px 8px var(--color-black-alpha-5)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 3, // space between each digit/dot
                                            px: 4,
                                        }}
                                    >
                                        {[...Array(6)].map((_, index) => (
                                            <Box key={index} sx={{ position: 'relative', width: 32, height: 32 }}>
                                                {/* Hidden TextField for input */}
                                                <CustomOTP
                                                    id={`otp-input-${index}`}
                                                    type="text"
                                                    inputProps={{
                                                        maxLength: 1,
                                                        style: {
                                                            textAlign: 'center',
                                                            fontSize: '24px',
                                                            fontWeight: '600',
                                                            color: 'var(--color-black)',
                                                            width: '100%',
                                                            height: '100%',
                                                            padding: 0,
                                                            background: 'transparent',
                                                            border: '1px solid var(--color-surface)',
                                                            outline: 'none',
                                                            caretColor: 'var(--color-indigo-400-alt2)',
                                                        },
                                                    }}
                                                    InputProps={{ disableUnderline: true }}
                                                    value={otp[index] || ''}
                                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                                    sx={{
                                                        '& .MuiInputBase-root': { padding: 0 },
                                                        '& input': { textAlign: 'center' },
                                                    }}
                                                />

                                                {/* Gray dot when empty */}
                                                {!otp[index] && (
                                                    <Box
                                                        sx={{
                                                            position: 'absolute',
                                                            top: '45%',
                                                            left: '50%',
                                                            transform: 'translate(-50%, -50%)',
                                                            width: 10,
                                                            height: 10,
                                                            borderRadius: '50%',
                                                            backgroundColor: 'var(--color-red-600-alt2)',
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                        ))}
                                    </Box>

                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                                        {showResend ? (
                                            <Link
                                                component="button"
                                                onClick={handleResendOTP}
                                                sx={{ color: 'var(--color-blue-500-alt2)', fontSize: '12px', textDecoration: 'underline' }}
                                            >
                                                Resend OTP
                                            </Link>
                                        ) : (
                                            <Typography variant="caption" sx={{ color: 'var(--color-neutral-600-alt3)', fontSize: '12px' }}>
                                                {formatTimer()}
                                            </Typography>
                                        )}
                                    </Box>
                                </>
                            ) : (
                                <CustomTextField
                                    fullWidth
                                    placeholder="Enter password"
                                    type={showPassword ? 'text' : 'password'}
                                    variant="outlined"
                                    size="small"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    sx={{ mb: 2, '& .MuiInputBase-input': { fontSize: '14px' } }}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            )}

                            {/* Login with OTP Checkbox */}
                            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                <FormControlLabel
                                    control={<Checkbox checked={isOTPMode} onChange={handleOTPModeChange} size="small" sx={{ color: 'var(--color-indigo-400-alt2)' }} />}
                                    label={<Typography variant="body2" color='var(--color-indigo-400-alt2)'>Login with OTP</Typography>}
                                    sx={{ mb: 1, '& .MuiFormControlLabel-label': { fontSize: '16px', color: 'var(--color-indigo-400-alt2)' } }}
                                />
                            </Box>

                            {/* Timer / Resend */}
                            {isOTPMode && (
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                                    {showResend ? (
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={handleResendOTP}
                                            sx={{ color: 'var(--color-blue-500-alt2)', fontSize: '14px' }}
                                        >
                                            Resend
                                        </Link>
                                    ) : (
                                        <Typography variant="body2" color="text.secondary">
                                            {formatTimer()}
                                        </Typography>
                                    )}
                                </Box>
                            )}

                            {/* Login Button - Only show when valid */}

                            <Button
                                fullWidth
                                disabled={!isFormValid}
                                variant="contained"
                                type="submit"
                                sx={{
                                    backgroundColor: 'var(--color-indigo-400-alt2)',
                                    borderRadius: '4px',
                                    py: 1.2,
                                    fontSize: '16px',
                                    width: '100%',
                                    color: 'var(--color-surface)',
                                    textTransform: 'none',
                                    mb: 2,

                                    ':disabled': {
                                        backgroundColor: 'var(--color-indigo-200-alt2)',
                                        borderRadius: '4px',
                                        color: 'var(--color-black)',
                                        py: 1.2,
                                    }
                                }}
                            >
                                Login
                            </Button>

                            {/* Forget Password */}
                            <Box textAlign="end">
                                <Link href="#" underline="none" sx={{ color: 'var(--color-blue-500-alt2)', fontSize: '14px' }}>
                                    Forget Password?
                                </Link>
                            </Box>

                        </Box>
                    </Grid>

                    {/* Right Side - Image */}
                    <Grid
                        size={{ xs: 12, md: 6 }}
                        sx={{
                            display: { xs: 'none', md: 'flex' },
                            alignItems: 'center',
                            justifyContent: 'center',
                            p: 4,
                        }}
                    >
                        <Box
                            component="img"
                            src="/assets/images/login.svg"  // Ya jo bhi tumhara path hai
                            alt="Login Illustration"
                            sx={{
                                maxWidth: '100%',
                                maxHeight: '100%',
                                objectFit: 'contain',
                            }}
                        />
                    </Grid>
                </Grid>
            </Grid>
        </Box>
    );
};

export default OTPPage;

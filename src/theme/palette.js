// src/theme/palette.js
import { createTheme } from '@mui/material/styles';
import baseColors from './colors';

export const THEME_OPTIONS = [
    { value: 'purple', label: 'Purple (Default)', circle: '#925fe2' },
    { value: 'pink', label: 'Pink', circle: '#BA88AE' },
    { value: 'forest', label: 'Forest', circle: '#235347' },
    { value: 'orange', label: 'Orange', circle: '#ED553B' },
    { value: 'teal', label: 'Teal', circle: '#3CAEA3' },
    { value: 'lightBlue', label: 'Light Blue', circle: '#20639B' },
    { value: 'darkBlue', label: 'Dark Blue', circle: '#173F5F' },
];

const THEME_PRESETS = {
    purple: {
        primaryScale: {
            lightest: baseColors['color-indigo-50-alt3'],
            light: baseColors['color-indigo-200-alt2'],
            mid: baseColors['color-indigo-300'],
            dark: baseColors['color-indigo-400-alt2'],
            darkest: baseColors['color-indigo-500-alt2'],
        },
        status: {
            error: baseColors['color-error'],
            warning: baseColors['color-warning'],
            success: baseColors['color-success'],
        },
    },
    pink: {
        primaryScale: {
            lightest: '#F3CCDE',
            light: '#f1e7ed',
            mid: '#BA88AE',
            dark: '#9E6899',
            darkest: '#5B3765',
        },
        status: {
            error: '#C03D3D',
            warning: '#E1963A',
            success: '#41AD49',
        },
    },
    forest: {
        primaryScale: {
            lightest: '#cfe9dd',
            light: '#d1ebdf',
            mid: '#235347',
            dark: '#163832',
            darkest: '#0B2B26',
            extraDark: '#051F20',
        },
        status: {
            error: '#941711',
            warning: '#92400E',
            success: '#248851',
        },
    },
    orange: {
        primaryScale: {
            lightest: '#FDE7E3',
            light: '#fdebe8',
            mid: '#ED553B',
            dark: '#D84B34',
            darkest: '#B23E2C',
        },
        status: {
            error: '#C03D3D',
            warning: '#E1963A',
            success: '#41AD49',
        },
    },
    teal: {
        primaryScale: {
            lightest: '#E3F5F3',
            light: '#d5f7f3',
            mid: '#3CAEA3',
            dark: '#2B8B82',
            darkest: '#1F6C64',
        },
        status: {
            error: '#C03D3D',
            warning: '#E1963A',
            success: '#41AD49',
        },
    },
    lightBlue: {
        primaryScale: {
            lightest: '#DCEAF5',
            light: '#A9C6DE',
            mid: '#20639B',
            dark: '#194E7B',
            darkest: '#12395A',
        },
        status: {
            error: '#C03D3D',
            warning: '#E1963A',
            success: '#41AD49',
        },
    },
    darkBlue: {
        primaryScale: {
            lightest: '#D7E2EA',
            light: '#A8BED0',
            mid: '#173F5F',
            dark: '#123148',
            darkest: '#0D2434',
        },
        status: {
            error: '#C03D3D',
            warning: '#E1963A',
            success: '#41AD49',
        },
    },
};

const SCALE_BLEND = {
    50: 0.9,
    100: 0.8,
    200: 0.65,
    300: 0.45,
    400: 0.25,
    500: 0,
    600: -0.15,
    700: -0.3,
    800: -0.45,
    900: -0.6,
};

const hexToRgb = (hex) => {
    const cleaned = hex.replace('#', '');
    if (cleaned.length !== 6) {
        return null;
    }
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b };
};

const rgbToHex = ({ r, g, b }) =>
    `#${[r, g, b]
        .map((val) => Math.max(0, Math.min(255, Math.round(val))).toString(16).padStart(2, '0'))
        .join('')}`;

const mixHex = (hexA, hexB, amount) => {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    if (!a || !b) {
        return hexA;
    }
    return rgbToHex({
        r: a.r + (b.r - a.r) * amount,
        g: a.g + (b.g - a.g) * amount,
        b: a.b + (b.b - a.b) * amount,
    });
};

const tint = (hex, amount) => mixHex(hex, '#ffffff', amount);
const shade = (hex, amount) => mixHex(hex, '#000000', amount);

const rgbaFromHex = (hex, alpha) => {
    const rgb = hexToRgb(hex);
    if (!rgb) {
        return hex;
    }
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
};

const scaleToHex = (baseHex, scale) => {
    const blend = SCALE_BLEND[scale] ?? 0;
    if (blend >= 0) {
        return tint(baseHex, blend);
    }
    return shade(baseHex, Math.abs(blend));
};

const applyFamilyOverrides = (overrides, prefix, options) => {
    const { scaleMap, alphaBase, scaleBase } = options;
    Object.keys(baseColors).forEach((key) => {
        if (!key.startsWith(prefix)) return;
        const rest = key.slice(prefix.length);
        if (rest.startsWith('alpha-')) {
            const alphaValue = parseInt(rest.split('-')[1], 10);
            if (!Number.isNaN(alphaValue)) {
                overrides[key] = rgbaFromHex(alphaBase || scaleBase, alphaValue / 100);
            }
            return;
        }
        const match = rest.match(/^(\d{2,3})/);
        if (!match) return;
        const scale = parseInt(match[1], 10);
        if (scaleMap && scaleMap[scale]) {
            overrides[key] = scaleMap[scale];
            return;
        }
        if (scaleBase) {
            overrides[key] = scaleToHex(scaleBase, scale);
        }
    });
};

export const buildThemeColors = (themeKey = 'purple') => {
    const preset = THEME_PRESETS[themeKey] || THEME_PRESETS.purple;
    const { lightest, light, mid, dark, darkest, extraDark } = preset.primaryScale;
    const primaryDark = extraDark || darkest;

    const overrides = {
        'color-primary-light': light,
        'color-primary': dark,
        'color-primary-dark': primaryDark,
        'color-secondary-light': light,
        'color-secondary': mid,
        'color-secondary-dark': primaryDark,
        'color-info': dark,
        'color-error': preset.status.error,
        'color-warning': preset.status.warning,
        'color-success': preset.status.success,
        'color-chart-line': dark,
        'color-chart-line-soft': light,
        'color-chart-area-start': rgbaFromHex(dark, 0.25),
        'color-chart-area-end': baseColors['color-surface'],
        'color-chart-bar': dark,
        'color-chart-grid': baseColors['color-border'],
        'color-chart-tick': baseColors['color-text-tertiary'],
        'color-chart-tooltip-bg': baseColors['color-surface'],
        'color-chart-tooltip-text': baseColors['color-text-primary'],
        'color-chart-tooltip-border': baseColors['color-border'],
    };

    applyFamilyOverrides(overrides, 'color-indigo-', {
        scaleMap: {
            50: lightest,
            100: lightest,
            200: light,
            300: mid,
            400: dark,
            500: darkest,
            600: primaryDark,
            700: primaryDark,
            800: primaryDark,
            900: primaryDark,
        },
        alphaBase: dark,
        scaleBase: dark,
    });

    applyFamilyOverrides(overrides, 'color-violet-', {
        scaleMap: {
            400: mid,
            500: dark,
            600: primaryDark,
        },
        alphaBase: dark,
        scaleBase: dark,
    });

    applyFamilyOverrides(overrides, 'color-red-', {
        scaleBase: preset.status.error,
        alphaBase: preset.status.error,
    });

    applyFamilyOverrides(overrides, 'color-green-', {
        scaleBase: preset.status.success,
        alphaBase: preset.status.success,
    });

    applyFamilyOverrides(overrides, 'color-amber-', {
        scaleBase: preset.status.warning,
        alphaBase: preset.status.warning,
    });

    applyFamilyOverrides(overrides, 'color-orange-', {
        scaleBase: preset.status.warning,
        alphaBase: preset.status.warning,
    });

    applyFamilyOverrides(overrides, 'color-yellow-', {
        scaleBase: preset.status.warning,
        alphaBase: preset.status.warning,
    });

    return { ...baseColors, ...overrides };
};

export const createAppTheme = (themeKey = 'purple') => {
    const colors = buildThemeColors(themeKey);
    const cssVars = Object.fromEntries(
        Object.entries(colors).map(([name, value]) => [`--${name}`, value]),
    );

    return createTheme({
        palette: {
            primary: {
                main: colors['color-primary'],
                light: colors['color-primary-light'],
                dark: colors['color-primary-dark'],
                contrastText: colors['color-surface'],
            },
            secondary: {
                main: colors['color-secondary'],
                light: colors['color-secondary-light'],
                dark: colors['color-secondary-dark'],
            },
            error: {
                main: colors['color-error'],
            },
            warning: {
                main: colors['color-warning'],
            },
            info: {
                main: colors['color-info'],
            },
            success: {
                main: colors['color-success'],
            },
            grey: {
                50: colors['color-surface-subtle'],
                100: colors['color-surface-muted'],
                200: colors['color-surface-soft'],
                300: colors['color-border'],
                400: colors['color-neutral-200-alt4'],
                500: colors['color-text-disabled'],
                600: colors['color-text-tertiary'],
                700: colors['color-neutral-600'],
                800: colors['color-neutral-700'],
                900: colors['color-neutral-800'],
            },
            background: {
                default: colors['color-background'],
            },
            text: {
                primary: colors['color-text-primary'],
                secondary: colors['color-text-secondary'],
            },
            action: {
                Active: colors['color-primary'],
                hover: colors['color-violet-alpha-8'],
                selected: colors['color-violet-alpha-16'],
            },
        },
        typography: {
            fontFamily: '"Noto Sans", "Roboto", "Helvetica", "Arial", sans-serif',
            h1: { fontSize: '2.5rem', fontWeight: 700 },
            h2: { fontSize: '2rem', fontWeight: 700 },
            h3: { fontSize: '1.75rem', fontWeight: 600 },
            h4: { fontSize: '1.5rem', fontWeight: 600 },
            h5: { fontSize: '1.25rem', fontWeight: 600 },
            h6: { fontSize: '1.1rem', fontWeight: 600 },
            body1: { fontSize: '0.9375rem' },
            body2: { fontSize: '0.875rem' },
            caption: { fontSize: '0.75rem', color: colors['color-text-muted'] },
            button: {
                textTransform: 'none',
                fontWeight: 500,
            },
        },
        shape: {
            borderRadius: 8,
        },
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    ':root': cssVars,
                },
            },
            MuiListItemButton: {
                styleOverrides: {
                    root: {
                        '&:hover': {
                            backgroundColor: 'action.hover',
                        },
                    },
                },
            },
            MuiButton: {
                styleOverrides: {
                    root: {
                        width: 'fit-content',
                        height: 'fit-content',
                        padding: '8px 16px',
                        '&.MuiButton-sizeSmall': { padding: '4px 8px' },
                        '&.MuiButton-sizeLarge': { padding: '12px 24px' },
                    },
                },
            },
            MuiIconButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                        '&:hover': {
                            backgroundColor: colors['color-violet-alpha-8'],
                        },
                    },
                },
            },
            MuiTableCell: {
                styleOverrides: {
                    head: {
                        fontWeight: 600,
                        color: colors['color-text-primary'],
                        backgroundColor: colors['color-surface-muted'],
                        borderBottom: `2px solid ${colors['color-border']}`,
                    },
                    body: {
                        fontSize: '0.875rem',
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: {
                        fontWeight: 500,
                        fontSize: '0.75rem',
                    },
                    colorPrimary: {
                        backgroundColor: colors['color-primary'],
                        color: colors['color-surface'],
                    },
                    colorError: {
                        backgroundColor: colors['color-error'],
                        color: colors['color-surface'],
                    },
                },
            },
            MuiMenu: {
                styleOverrides: {
                    paper: {
                        maxHeight: 'min(350px, calc(100vh - 96px))',
                        overflowY: 'auto',
                    },
                },
            },
        },
    });
};

export default createAppTheme;

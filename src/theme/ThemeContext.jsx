/* eslint-disable react-refresh/only-export-components */
import { createContext, useMemo, useState, useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import createAppTheme, { THEME_OPTIONS } from './palette';

export const ThemeContext = createContext({
    themeKey: 'purple',
    setThemeKey: () => {},
    themeOptions: THEME_OPTIONS,
});

export function AppThemeProvider({ children }) {
    const [themeKey, setThemeKey] = useState(() => {
        if (typeof window === 'undefined') return 'purple';
        return localStorage.getItem('hrmsTheme') || 'purple';
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        localStorage.setItem('hrmsTheme', themeKey);
    }, [themeKey]);

    const theme = useMemo(() => createAppTheme(themeKey), [themeKey]);

    return (
        <ThemeContext.Provider value={{ themeKey, setThemeKey, themeOptions: THEME_OPTIONS }}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ThemeContext.Provider>
    );
}

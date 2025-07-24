"use client";
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';


export const Theme = {
    LIGHT: 'light',
    DARK: 'dark'
} as const;

export type ThemeType = (typeof Theme)[keyof typeof Theme];

// Define the type for the context value
interface ThemeContextType {
    theme: ThemeType;
    toggleTheme: () => void;
    isDark: boolean;
}

// Create the context with a default value (will be overridden by the provider)
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Provider component
export const LightingThemeProvider = ({ children, defaultTheme = Theme.LIGHT }: { children: ReactNode, defaultTheme: ThemeType }) => {
    const [theme, setTheme] = useState<ThemeType>(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('theme');
            if (stored === 'light' || stored === 'dark') return stored;
            // Optionally, use prefers-color-scheme
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) return Theme.DARK;
        }
        return defaultTheme;
    });

    useEffect(() => {
        localStorage.setItem('theme', theme);
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === Theme.LIGHT ? Theme.DARK : Theme.LIGHT));
    };

    const isDark = theme === Theme.DARK;

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, isDark }}>
            {children}
        </ThemeContext.Provider>
    );
};

// Custom hook for easy access
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

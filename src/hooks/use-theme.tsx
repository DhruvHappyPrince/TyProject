"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

type ColorTheme = "default" | "green" | "orange" | "rose" | "violet";
type Mode = "light" | "dark" | "system";

interface ThemeContextType {
  theme: ColorTheme;
  setTheme: (theme: ColorTheme) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ColorTheme>('default');
  const [mode, setMode] = useState<Mode>('dark');

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as ColorTheme | null;
    if (storedTheme) {
      setTheme(storedTheme);
    }
    const storedMode = localStorage.getItem('mode') as Mode | null;
    if (storedMode) {
      setMode(storedMode);
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    
    // --- Handle Mode (light/dark/system) ---
    const isSystemMode = mode === 'system';
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDarkMode = mode === 'dark' || (isSystemMode && systemPrefersDark);

    root.classList.remove('dark', 'light');
    root.classList.add(isDarkMode ? 'dark' : 'light');
    localStorage.setItem('mode', mode);

    // --- Handle Color Theme ---
    root.classList.forEach(className => {
      if (className.startsWith('theme-')) {
        root.classList.remove(className);
      }
    });

    if (theme !== 'default') {
      root.classList.add(`theme-${theme}`);
    }
    localStorage.setItem('theme', theme);
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (e: MediaQueryListEvent) => {
      if (mode === 'system') {
        root.classList.remove('dark', 'light');
        root.classList.add(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleSystemChange);

    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange);
    };

  }, [theme, mode]);
  
  const value = useMemo(() => ({ theme, setTheme, mode, setMode }), [theme, mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

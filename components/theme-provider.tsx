'use client';

import { useEffect } from 'react';

/**
 * ThemeProvider component that detects and applies system theme preference.
 * 
 * Requirements:
 * - 13.3: Respect the user's system theme preference (light/dark mode)
 * - 13.4: When system theme changes, update the interface within 100ms
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        // Function to apply theme based on system preference
        const applyTheme = (isDark: boolean) => {
            const root = document.documentElement;
            if (isDark) {
                root.classList.add('dark');
            } else {
                root.classList.remove('dark');
            }
        };

        // Check if matchMedia is supported
        if (typeof window === 'undefined' || !window.matchMedia) {
            return;
        }

        // Create media query for dark mode preference
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        // Apply initial theme
        applyTheme(mediaQuery.matches);

        // Listen for changes to system theme preference
        // This handler will be called within milliseconds of system theme change
        const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
            applyTheme(e.matches);
        };

        // Add event listener for theme changes
        // Modern browsers support addEventListener, older ones use addListener
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handleChange);
        } else {
            // Fallback for older browsers
            mediaQuery.addListener(handleChange);
        }

        // Cleanup function
        return () => {
            if (mediaQuery.removeEventListener) {
                mediaQuery.removeEventListener('change', handleChange);
            } else {
                // Fallback for older browsers
                mediaQuery.removeListener(handleChange);
            }
        };
    }, []);

    return <>{children}</>;
}

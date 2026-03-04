import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { ThemeProvider } from './theme-provider';

describe('ThemeProvider', () => {
    let matchMediaMock: {
        matches: boolean;
        addEventListener: ReturnType<typeof vi.fn>;
        removeEventListener: ReturnType<typeof vi.fn>;
        addListener: ReturnType<typeof vi.fn>;
        removeListener: ReturnType<typeof vi.fn>;
    };

    beforeEach(() => {
        // Mock matchMedia
        matchMediaMock = {
            matches: false,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            addListener: vi.fn(),
            removeListener: vi.fn(),
        };

        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: vi.fn().mockImplementation((query: string) => matchMediaMock),
        });
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should apply light theme when system preference is light', () => {
        matchMediaMock.matches = false;

        render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('should apply dark theme when system preference is dark', () => {
        matchMediaMock.matches = true;

        render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('should listen for system theme changes', () => {
        render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        // Should add event listener for theme changes
        expect(matchMediaMock.addEventListener).toHaveBeenCalledWith(
            'change',
            expect.any(Function)
        );
    });

    it('should update theme when system preference changes', () => {
        matchMediaMock.matches = false;

        render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        // Initially light mode
        expect(document.documentElement.classList.contains('dark')).toBe(false);

        // Simulate system theme change to dark
        const changeHandler = matchMediaMock.addEventListener.mock.calls[0][1];
        changeHandler({ matches: true });

        // Should now be dark mode
        expect(document.documentElement.classList.contains('dark')).toBe(true);

        // Simulate system theme change back to light
        changeHandler({ matches: false });

        // Should now be light mode
        expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('should cleanup event listener on unmount', () => {
        const { unmount } = render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        unmount();

        // Should remove event listener
        expect(matchMediaMock.removeEventListener).toHaveBeenCalledWith(
            'change',
            expect.any(Function)
        );
    });

    it('should handle browsers without matchMedia gracefully', () => {
        // Remove matchMedia
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: undefined,
        });

        // Should not throw error
        expect(() => {
            render(
                <ThemeProvider>
                    <div>Test content</div>
                </ThemeProvider>
            );
        }).not.toThrow();
    });

    it('should use fallback methods for older browsers', () => {
        // Mock older browser API
        matchMediaMock.addEventListener = undefined as any;
        matchMediaMock.removeEventListener = undefined as any;

        render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        // Should use addListener fallback
        expect(matchMediaMock.addListener).toHaveBeenCalledWith(
            expect.any(Function)
        );
    });
});

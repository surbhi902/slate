import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { ThemeProvider } from './theme-provider';

/**
 * Performance test for theme switching
 * Requirement 13.4: When system theme changes, update the interface within 100ms
 */
describe('ThemeProvider Performance', () => {
    let matchMediaMock: {
        matches: boolean;
        addEventListener: ReturnType<typeof vi.fn>;
        removeEventListener: ReturnType<typeof vi.fn>;
    };

    beforeEach(() => {
        matchMediaMock = {
            matches: false,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        };

        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: vi.fn().mockImplementation(() => matchMediaMock),
        });
    });

    it('should update theme within 100ms of system preference change', () => {
        matchMediaMock.matches = false;

        render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        // Get the change handler
        const changeHandler = matchMediaMock.addEventListener.mock.calls[0][1];

        // Measure time to update theme
        const startTime = performance.now();

        // Simulate system theme change
        changeHandler({ matches: true });

        const endTime = performance.now();
        const duration = endTime - startTime;

        // Verify theme was applied
        expect(document.documentElement.classList.contains('dark')).toBe(true);

        // Verify it happened within 100ms (requirement 13.4)
        // In practice, this should be nearly instantaneous (< 1ms)
        // We use 100ms as the upper bound per requirements
        expect(duration).toBeLessThan(100);
    });

    it('should handle rapid theme changes efficiently', () => {
        matchMediaMock.matches = false;

        render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        const changeHandler = matchMediaMock.addEventListener.mock.calls[0][1];

        // Simulate rapid theme changes (10 times)
        const startTime = performance.now();

        for (let i = 0; i < 10; i++) {
            changeHandler({ matches: i % 2 === 0 });
        }

        const endTime = performance.now();
        const duration = endTime - startTime;

        // All 10 changes should complete well within 100ms each
        expect(duration).toBeLessThan(1000); // 10 changes * 100ms = 1000ms max

        // Final state should be light (i=9, 9%2=1, so matches=false)
        expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('should apply initial theme synchronously on mount', () => {
        matchMediaMock.matches = true;

        const startTime = performance.now();

        render(
            <ThemeProvider>
                <div>Test content</div>
            </ThemeProvider>
        );

        const endTime = performance.now();
        const duration = endTime - startTime;

        // Initial theme should be applied immediately
        expect(document.documentElement.classList.contains('dark')).toBe(true);

        // Should be very fast (< 100ms)
        expect(duration).toBeLessThan(100);
    });
});

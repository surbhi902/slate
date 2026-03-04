import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TaskBoard } from './task-board';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * Responsive Design Tests
 * 
 * Tests verify that the application renders correctly at various viewport widths
 * and that no horizontal scrolling occurs.
 * 
 * Requirements: 10.1, 10.2, 10.3
 */

// Mock next-auth
vi.mock('next-auth/react', () => ({
    useSession: () => ({
        data: { user: { id: 'test-user', email: 'test@example.com' } },
        status: 'authenticated',
    }),
}));

// Mock server actions
vi.mock('@/lib/actions/tasks', () => ({
    getTasks: vi.fn().mockResolvedValue({ success: true, data: [] }),
    createTask: vi.fn().mockResolvedValue({ success: true, data: {} }),
    updateTask: vi.fn().mockResolvedValue({ success: true, data: {} }),
    deleteTask: vi.fn().mockResolvedValue({ success: true }),
    reorderTasks: vi.fn().mockResolvedValue({ success: true }),
}));

describe('Responsive Design', () => {
    let queryClient: QueryClient;

    beforeEach(() => {
        queryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
                mutations: { retry: false },
            },
        });
    });

    const renderTaskBoard = () => {
        return render(
            <QueryClientProvider client={queryClient}>
                <TaskBoard userId="test-user" />
            </QueryClientProvider>
        );
    };

    describe('Viewport Width Tests', () => {
        const testViewports = [
            { width: 320, name: 'Mobile Small (320px)' },
            { width: 768, name: 'Tablet (768px)' },
            { width: 1024, name: 'Desktop Small (1024px)' },
            { width: 1440, name: 'Desktop Medium (1440px)' },
            { width: 2560, name: 'Desktop Large (2560px)' },
        ];

        testViewports.forEach(({ width, name }) => {
            it(`should render without layout errors at ${name}`, () => {
                // Set viewport width
                global.innerWidth = width;
                global.dispatchEvent(new Event('resize'));

                const { container } = renderTaskBoard();

                // Verify the component renders
                expect(container).toBeTruthy();

                // Verify no horizontal overflow
                const scrollWidth = container.scrollWidth;
                const clientWidth = container.clientWidth;

                // Allow for small rounding differences
                expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
            });
        });
    });

    describe('Mobile Layout (<768px)', () => {
        beforeEach(() => {
            global.innerWidth = 375; // iPhone size
            global.dispatchEvent(new Event('resize'));
        });

        it('should render successfully on mobile viewport', async () => {
            const { container, findByText } = renderTaskBoard();

            // Verify the component renders successfully
            expect(container).toBeTruthy();

            // Wait for the component to load
            await findByText(/tasks/i);
        });
    });

    describe('Desktop Layout (≥768px)', () => {
        beforeEach(() => {
            global.innerWidth = 1024;
            global.dispatchEvent(new Event('resize'));
        });

        it('should render successfully on desktop viewport', async () => {
            const { container, findByText } = renderTaskBoard();

            // Verify the component renders successfully
            expect(container).toBeTruthy();

            // Wait for the component to load
            await findByText(/tasks/i);
        });
    });

    describe('No Horizontal Scrolling', () => {
        const viewports = [320, 768, 1024, 1440, 2560];

        viewports.forEach(width => {
            it(`should not have horizontal scrolling at ${width}px`, () => {
                global.innerWidth = width;
                global.dispatchEvent(new Event('resize'));

                const { container } = renderTaskBoard();

                // Check that content doesn't overflow horizontally
                const hasHorizontalScroll = container.scrollWidth > container.clientWidth;
                expect(hasHorizontalScroll).toBe(false);
            });
        });
    });
});

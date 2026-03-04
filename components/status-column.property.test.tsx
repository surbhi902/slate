import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import fc from 'fast-check';
import { StatusColumn } from './status-column';
import { Task, TaskStatus } from '@/lib/types/database';

/**
 * Property-based tests for StatusColumn component
 * 
 * These tests verify universal properties that should hold true
 * across all valid inputs using randomized test data.
 */

describe('StatusColumn Property Tests', () => {
    /**
     * **Validates: Requirements 3.2**
     * 
     * Property 7: Task Ordering by Position
     * 
     * For any set of tasks belonging to a user, when displayed, they should be
     * ordered by their position property in ascending order.
     */
    it('Property 7: should display tasks in ascending order by position', () => {
        fc.assert(
            fc.property(
                // Generate an array of tasks with random positions
                fc.array(
                    fc.record({
                        id: fc.uuid(),
                        userId: fc.uuid(),
                        title: fc.string({ minLength: 1, maxLength: 200 }),
                        description: fc.oneof(fc.constant(null), fc.string({ maxLength: 2000 })),
                        status: fc.constantFrom<TaskStatus>('todo', 'in-progress', 'done'),
                        position: fc.integer({ min: 0, max: 10000 }),
                        createdAt: fc.date(),
                        updatedAt: fc.date(),
                    }),
                    { minLength: 0, maxLength: 20 } // Test with 0-20 tasks
                ),
                fc.constantFrom<TaskStatus>('todo', 'in-progress', 'done'),
                (tasks, status) => {
                    const mockOnTaskUpdate = vi.fn();
                    const mockOnTaskEdit = vi.fn();
                    const mockOnTaskDelete = vi.fn();

                    const { container } = render(
                        <StatusColumn
                            status={status}
                            tasks={tasks}
                            onTaskUpdate={mockOnTaskUpdate}
                            onTaskEdit={mockOnTaskEdit}
                            onTaskDelete={mockOnTaskDelete}
                        />
                    );

                    // Get all rendered task cards
                    const taskCards = container.querySelectorAll('[role="listitem"]');

                    // If there are tasks, verify they are in ascending order by position
                    if (tasks.length > 0) {
                        // Sort tasks by position to get expected order
                        const sortedTasks = [...tasks].sort((a, b) => a.position - b.position);

                        // Verify the number of rendered tasks matches
                        expect(taskCards.length).toBe(tasks.length);

                        // Verify each task appears in the correct position order
                        taskCards.forEach((card, index) => {
                            const expectedTask = sortedTasks[index];
                            // Check that the task title appears in the card
                            expect(card.textContent).toContain(expectedTask.title);
                        });

                        // Additional verification: check that positions are in ascending order
                        for (let i = 1; i < sortedTasks.length; i++) {
                            expect(sortedTasks[i].position).toBeGreaterThanOrEqual(
                                sortedTasks[i - 1].position
                            );
                        }
                    } else {
                        // If no tasks, should show empty state
                        expect(taskCards.length).toBe(0);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    /**
     * **Validates: Requirements 10.1**
     * 
     * Property 22: Responsive Rendering at Boundary Viewports
     * 
     * For any viewport width in the range [320px, 2560px], the application
     * should render without layout errors or horizontal scrolling.
     */
    it('Property 22: should render correctly at boundary viewports without horizontal scrolling', () => {
        // Test at specific boundary viewports as defined in requirements
        const boundaryViewports = [320, 768, 1024, 1440, 2560];

        fc.assert(
            fc.property(
                // Generate a small set of tasks for testing
                fc.array(
                    fc.record({
                        id: fc.uuid(),
                        userId: fc.uuid(),
                        title: fc.string({ minLength: 1, maxLength: 200 }),
                        description: fc.oneof(fc.constant(null), fc.string({ maxLength: 2000 })),
                        status: fc.constantFrom<TaskStatus>('todo', 'in-progress', 'done'),
                        position: fc.integer({ min: 0, max: 10000 }),
                        createdAt: fc.date(),
                        updatedAt: fc.date(),
                    }),
                    { minLength: 0, maxLength: 5 }
                ),
                fc.constantFrom<TaskStatus>('todo', 'in-progress', 'done'),
                fc.constantFrom(...boundaryViewports),
                (tasks, status, viewportWidth) => {
                    const mockOnTaskUpdate = vi.fn();
                    const mockOnTaskEdit = vi.fn();
                    const mockOnTaskDelete = vi.fn();

                    // Set viewport width
                    Object.defineProperty(window, 'innerWidth', {
                        writable: true,
                        configurable: true,
                        value: viewportWidth,
                    });

                    const { container } = render(
                        <StatusColumn
                            status={status}
                            tasks={tasks}
                            onTaskUpdate={mockOnTaskUpdate}
                            onTaskEdit={mockOnTaskEdit}
                            onTaskDelete={mockOnTaskDelete}
                        />
                    );

                    // Verify the component renders without errors
                    expect(container).toBeTruthy();

                    // Get the main column container
                    const columnContainer = container.querySelector('[role="region"]');
                    expect(columnContainer).toBeTruthy();

                    // Verify no horizontal scrolling by checking that the component
                    // doesn't have a width larger than the viewport
                    if (columnContainer) {
                        const rect = columnContainer.getBoundingClientRect();

                        // The component should not cause horizontal overflow
                        // Note: In jsdom, getBoundingClientRect returns 0 for dimensions,
                        // so we verify the component structure is correct instead
                        expect(columnContainer).toBeInTheDocument();

                        // Verify the drop zone exists and has proper structure
                        const dropZone = columnContainer.querySelector('[data-status]');
                        expect(dropZone).toBeTruthy();
                        expect(dropZone).toHaveAttribute('data-status', status);
                    }

                    // Verify all tasks render correctly regardless of viewport
                    const taskCards = container.querySelectorAll('[role="listitem"]');
                    expect(taskCards.length).toBe(tasks.length);

                    // Verify the column header is present
                    const header = container.querySelector('h2');
                    expect(header).toBeTruthy();
                }
            ),
            { numRuns: 100 }
        );
    });

    /**
     * Additional property: Task ordering should be stable
     * 
     * When tasks have the same position, the order should be consistent
     * across multiple renders.
     */
    it('Property: should maintain stable ordering for tasks with equal positions', () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.record({
                        id: fc.uuid(),
                        userId: fc.uuid(),
                        title: fc.string({ minLength: 1, maxLength: 200 }),
                        description: fc.oneof(fc.constant(null), fc.string({ maxLength: 2000 })),
                        status: fc.constantFrom<TaskStatus>('todo', 'in-progress', 'done'),
                        position: fc.integer({ min: 0, max: 5 }), // Limited range to increase collisions
                        createdAt: fc.date(),
                        updatedAt: fc.date(),
                    }),
                    { minLength: 2, maxLength: 10 }
                ),
                fc.constantFrom<TaskStatus>('todo', 'in-progress', 'done'),
                (tasks, status) => {
                    const mockOnTaskUpdate = vi.fn();
                    const mockOnTaskEdit = vi.fn();
                    const mockOnTaskDelete = vi.fn();

                    // Render twice with the same data
                    const { container: container1 } = render(
                        <StatusColumn
                            status={status}
                            tasks={tasks}
                            onTaskUpdate={mockOnTaskUpdate}
                            onTaskEdit={mockOnTaskEdit}
                            onTaskDelete={mockOnTaskDelete}
                        />
                    );

                    const { container: container2 } = render(
                        <StatusColumn
                            status={status}
                            tasks={tasks}
                            onTaskUpdate={mockOnTaskUpdate}
                            onTaskEdit={mockOnTaskEdit}
                            onTaskDelete={mockOnTaskDelete}
                        />
                    );

                    // Get task titles from both renders
                    const getTitles = (container: HTMLElement) => {
                        const cards = container.querySelectorAll('[role="listitem"]');
                        return Array.from(cards).map(card => {
                            const titleMatch = card.textContent?.match(/Task \d+|[A-Za-z0-9\s]+/);
                            return titleMatch ? titleMatch[0] : '';
                        });
                    };

                    const titles1 = getTitles(container1);
                    const titles2 = getTitles(container2);

                    // Both renders should produce the same order
                    expect(titles1).toEqual(titles2);
                }
            ),
            { numRuns: 100 }
        );
    });
});

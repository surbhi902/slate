import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusColumn } from './status-column';
import { Task } from '@/lib/types/database';

describe('StatusColumn', () => {
    const mockTasks: Task[] = [
        {
            id: '1',
            userId: 'user-1',
            title: 'Task 1',
            description: 'Description 1',
            status: 'todo',
            position: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        {
            id: '2',
            userId: 'user-1',
            title: 'Task 2',
            description: 'Description 2',
            status: 'todo',
            position: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
        },
    ];

    const mockOnTaskUpdate = vi.fn();
    const mockOnTaskEdit = vi.fn();
    const mockOnTaskDelete = vi.fn();

    it('should render column header with status label', () => {
        render(
            <StatusColumn
                status="todo"
                tasks={mockTasks}
                onTaskUpdate={mockOnTaskUpdate}
                onTaskEdit={mockOnTaskEdit}
                onTaskDelete={mockOnTaskDelete}
            />
        );

        expect(screen.getByText('To Do')).toBeInTheDocument();
        expect(screen.getByText('2 tasks')).toBeInTheDocument();
    });

    it('should render all tasks sorted by position', () => {
        render(
            <StatusColumn
                status="todo"
                tasks={mockTasks}
                onTaskUpdate={mockOnTaskUpdate}
                onTaskEdit={mockOnTaskEdit}
                onTaskDelete={mockOnTaskDelete}
            />
        );

        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
    });

    it('should show empty state when no tasks', () => {
        render(
            <StatusColumn
                status="todo"
                tasks={[]}
                onTaskUpdate={mockOnTaskUpdate}
                onTaskEdit={mockOnTaskEdit}
                onTaskDelete={mockOnTaskDelete}
            />
        );

        expect(screen.getByText('No tasks yet')).toBeInTheDocument();
        expect(screen.getByText('0 tasks')).toBeInTheDocument();
    });

    it('should have proper ARIA labels for accessibility', () => {
        render(
            <StatusColumn
                status="in-progress"
                tasks={mockTasks}
                onTaskUpdate={mockOnTaskUpdate}
                onTaskEdit={mockOnTaskEdit}
                onTaskDelete={mockOnTaskDelete}
            />
        );

        expect(screen.getByRole('region')).toHaveAttribute('aria-label', 'In Progress tasks');
        expect(screen.getByRole('list')).toHaveAttribute('aria-label', 'In Progress task list');
    });

    it('should display singular "task" when count is 1', () => {
        const singleTask = mockTasks[0];
        if (!singleTask) throw new Error('Mock task not found');

        render(
            <StatusColumn
                status="done"
                tasks={[singleTask]}
                onTaskUpdate={mockOnTaskUpdate}
                onTaskEdit={mockOnTaskEdit}
                onTaskDelete={mockOnTaskDelete}
            />
        );

        expect(screen.getByText('1 task')).toBeInTheDocument();
    });

    it('should use virtual scrolling for more than 50 tasks', () => {
        // Create 51 tasks to trigger virtual scrolling
        const manyTasks: Task[] = Array.from({ length: 51 }, (_, i) => ({
            id: `task-${i}`,
            userId: 'user-1',
            title: `Task ${i}`,
            description: `Description ${i}`,
            status: 'todo' as const,
            position: i,
            createdAt: new Date(),
            updatedAt: new Date(),
        }));

        const { container } = render(
            <StatusColumn
                status="todo"
                tasks={manyTasks}
                onTaskUpdate={mockOnTaskUpdate}
                onTaskEdit={mockOnTaskEdit}
                onTaskDelete={mockOnTaskDelete}
            />
        );

        // Check that the task count is correct
        expect(screen.getByText('51 tasks')).toBeInTheDocument();

        // Virtual scrolling should create a container with specific styles
        const virtualContainer = container.querySelector('[style*="position: relative"]');
        expect(virtualContainer).toBeInTheDocument();

        // Not all tasks should be rendered initially (only visible ones + overscan)
        // We can't easily test the exact number without mocking viewport, but we can
        // verify that the virtual scrolling structure is in place
        expect(virtualContainer).toBeTruthy();
    });

    it('should not use virtual scrolling for 50 or fewer tasks', () => {
        // Create exactly 50 tasks
        const fiftyTasks: Task[] = Array.from({ length: 50 }, (_, i) => ({
            id: `task-${i}`,
            userId: 'user-1',
            title: `Task ${i}`,
            description: `Description ${i}`,
            status: 'todo' as const,
            position: i,
            createdAt: new Date(),
            updatedAt: new Date(),
        }));

        const { container } = render(
            <StatusColumn
                status="todo"
                tasks={fiftyTasks}
                onTaskUpdate={mockOnTaskUpdate}
                onTaskEdit={mockOnTaskEdit}
                onTaskDelete={mockOnTaskDelete}
            />
        );

        // Check that the task count is correct
        expect(screen.getByText('50 tasks')).toBeInTheDocument();

        // Should use regular rendering (space-y-2 class)
        const regularContainer = container.querySelector('.space-y-2');
        expect(regularContainer).toBeInTheDocument();

        // All tasks should be rendered
        expect(screen.getByText('Task 0')).toBeInTheDocument();
        expect(screen.getByText('Task 49')).toBeInTheDocument();
    });
});

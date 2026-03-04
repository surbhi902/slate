import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TaskCard } from './task-card';
import { Task } from '@/lib/types/database';

describe('TaskCard', () => {
    const mockTask: Task = {
        id: '1',
        userId: 'user-1',
        title: 'Test Task',
        description: 'Test Description',
        status: 'todo',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockOnUpdate = vi.fn();
    const mockOnEdit = vi.fn();
    const mockOnDelete = vi.fn();

    it('should render task title and description', () => {
        render(
            <TaskCard
                task={mockTask}
                onUpdate={mockOnUpdate}
                onEdit={mockOnEdit}
                onDelete={mockOnDelete}
            />
        );

        expect(screen.getByText('Test Task')).toBeInTheDocument();
        expect(screen.getByText('Test Description')).toBeInTheDocument();
    });

    it('should render without description when description is null', () => {
        const taskWithoutDescription = { ...mockTask, description: null };

        render(
            <TaskCard
                task={taskWithoutDescription}
                onUpdate={mockOnUpdate}
                onEdit={mockOnEdit}
                onDelete={mockOnDelete}
            />
        );

        expect(screen.getByText('Test Task')).toBeInTheDocument();
        expect(screen.queryByText('Test Description')).not.toBeInTheDocument();
    });

    it('should have proper ARIA labels for accessibility', () => {
        render(
            <TaskCard
                task={mockTask}
                onUpdate={mockOnUpdate}
                onEdit={mockOnEdit}
                onDelete={mockOnDelete}
            />
        );

        expect(screen.getByRole('article')).toHaveAttribute('aria-label', 'Task: Test Task');
        expect(screen.getByLabelText('Drag to reorder task')).toBeInTheDocument();
        expect(screen.getByLabelText('Edit task: Test Task')).toBeInTheDocument();
        expect(screen.getByLabelText('Delete task: Test Task')).toBeInTheDocument();
    });

    it('should apply dragging opacity when isDragging is true', () => {
        const { container } = render(
            <TaskCard
                task={mockTask}
                onUpdate={mockOnUpdate}
                onEdit={mockOnEdit}
                onDelete={mockOnDelete}
                isDragging={true}
            />
        );

        const card = container.querySelector('[role="article"]');
        expect(card).toHaveClass('opacity-50');
    });
});

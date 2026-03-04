'use client';

import { useState, useCallback, lazy, Suspense } from 'react';
import {
    DndContext,
    DragEndEvent,
    DragOverEvent,
    DragStartEvent,
    DragOverlay,
    PointerSensor,
    TouchSensor,
    useSensor,
    useSensors,
    closestCenter,
} from '@dnd-kit/core';
import { Task, TaskStatus } from '@/lib/types/database';
import { StatusColumn } from '@/components/status-column';
import { TaskCard } from '@/components/task-card';
import { AriaLiveAnnouncer, useAriaAnnouncer } from '@/components/aria-live-announcer';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useTasksQuery } from '@/lib/hooks/use-tasks-query';
import { useCreateTaskMutation } from '@/lib/hooks/use-create-task-mutation';
import { useUpdateTaskMutation } from '@/lib/hooks/use-update-task-mutation';
import { useDeleteTaskMutation } from '@/lib/hooks/use-delete-task-mutation';
import { useReorderTaskMutation } from '@/lib/hooks/use-reorder-task-mutation';
import { toast } from 'sonner';

// Dynamic imports for heavy components (code splitting)
const TaskDialog = lazy(() => import('@/components/task-dialog').then(mod => ({ default: mod.TaskDialog })));
const DeleteConfirmDialog = lazy(() => import('@/components/delete-confirm-dialog').then(mod => ({ default: mod.DeleteConfirmDialog })));

interface TaskBoardProps {
    userId: string;
}

/**
 * TaskBoard component - Main drag-and-drop task management interface
 * 
 * Features:
 * - Drag-and-drop task reordering with @dnd-kit
 * - Three status columns: todo, in-progress, done
 * - Optimistic updates for all mutations
 * - Mouse and touch sensor support
 * - Visual feedback during drag operations
 * - ARIA live regions for screen reader announcements
 * 
 * Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4, 10.4, 11.6
 */
export function TaskBoard({ userId }: TaskBoardProps) {
    // State for drag-and-drop
    const [activeTask, setActiveTask] = useState<Task | null>(null);

    // State for dialogs
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [deletingTask, setDeletingTask] = useState<Task | null>(null);

    // ARIA live announcer
    const { message: ariaMessage, announce } = useAriaAnnouncer();

    // Fetch tasks
    const { data: tasks = [], isLoading, error } = useTasksQuery(userId);

    // Mutations
    const createTaskMutation = useCreateTaskMutation(userId);
    const updateTaskMutation = useUpdateTaskMutation(userId);
    const deleteTaskMutation = useDeleteTaskMutation(userId);
    const reorderTaskMutation = useReorderTaskMutation(userId);

    // Configure sensors for drag-and-drop
    // PointerSensor for mouse interactions
    // TouchSensor for touch interactions
    // KeyboardSensor for accessibility
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 15, // Increased movement required to start drag to prevent accidental misordering on click
            },
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 250, // Slightly longer hold required for touch
                tolerance: 5,
            },
        })
    );

    // Filter tasks by status
    const todoTasks = tasks.filter((task) => task.status === 'todo');
    const inProgressTasks = tasks.filter((task) => task.status === 'in-progress');
    const doneTasks = tasks.filter((task) => task.status === 'done');

    // Handle drag start
    const handleDragStart = useCallback((event: DragStartEvent) => {
        const { active } = event;
        const task = tasks.find((t) => t.id === active.id);
        if (task) {
            setActiveTask(task);
            announce(`Started dragging task: ${task.title}`);
        }
    }, [tasks, announce]);

    // Handle drag over (for visual feedback)
    const handleDragOver = useCallback((event: DragOverEvent) => {
        // Handled in onDragEnd
    }, []);

    // Handle drag end - uses index-based position from SortableContext
    const handleDragEnd = useCallback(
        async (event: DragEndEvent) => {
            const { active, over } = event;

            // Clear active task
            setActiveTask(null);

            // If dropped outside a valid drop zone, do nothing
            if (!over) return;

            const taskId = active.id as string;
            const overId = over.id as string;

            // No movement
            if (taskId === overId) return;

            const task = tasks.find((t) => t.id === taskId);
            if (!task) return;

            // Determine new status from the over item's data
            const overData = over.data.current;
            const newStatus: TaskStatus = overData?.status ?? task.status;

            // Get all tasks in the destination column sorted by position
            const columnTasks = tasks
                .filter((t) => t.status === newStatus)
                .sort((a, b) => a.position - b.position);

            // Find where the dragged item lands in the destination list 
            // (over could be a task id or a column id)
            let newPosition: number;

            if (overId.startsWith('column-')) {
                // Dropped onto an empty column area — place at the end
                if (columnTasks.length === 0) {
                    newPosition = 1000;
                } else {
                    newPosition = columnTasks[columnTasks.length - 1]!.position + 1000;
                }
            } else {
                // Dropped onto a specific task card
                // Build the ordered array as it will appear after the drop
                // Remove the dragged task first
                const filteredColumn = columnTasks.filter((t) => t.id !== taskId);
                const overIndex = filteredColumn.findIndex((t) => t.id === overId);

                if (overIndex === -1) {
                    // overId not found in column — put at end
                    newPosition = filteredColumn.length > 0
                        ? filteredColumn[filteredColumn.length - 1]!.position + 1000
                        : 1000;
                } else {
                    // The dragged item is dropped BEFORE overIndex
                    // (SortableContext with verticalListSortingStrategy inserts above the hovered item)
                    const before = filteredColumn[overIndex - 1];
                    const after = filteredColumn[overIndex]!;

                    if (!before) {
                        // Inserting at the very top
                        newPosition = after.position / 2;
                    } else {
                        // Inserting between before and after
                        newPosition = (before.position + after.position) / 2;
                    }
                }
            }

            // Call reorder mutation
            try {
                await reorderTaskMutation.mutateAsync({
                    taskId,
                    newPosition,
                    newStatus: newStatus !== task.status ? newStatus : undefined,
                });

                if (newStatus !== task.status) {
                    announce(`Task "${task.title}" moved to ${newStatus.replace('-', ' ')}`);
                } else {
                    announce(`Task "${task.title}" reordered`);
                }

                toast.success('Task reordered successfully');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to reorder task';
                announce(`Error: ${errorMessage}`);
                toast.error(errorMessage);
            }
        },
        [tasks, reorderTaskMutation, announce]
    );

    // Handle task update
    const handleTaskUpdate = useCallback(
        async (taskId: string, updates: Partial<Task>) => {
            try {
                // Convert Task updates to TaskFormData format
                const formData: Partial<{ title: string; description?: string; status?: TaskStatus }> = {
                    ...(updates.title && { title: updates.title }),
                    ...(updates.description !== undefined && { description: updates.description || undefined }),
                    ...(updates.status && { status: updates.status }),
                };
                await updateTaskMutation.mutateAsync({ taskId, updates: formData });
                announce('Task updated successfully');
                toast.success('Task updated successfully');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to update task';
                announce(`Error: ${errorMessage}`);
                toast.error(errorMessage, {
                    action: {
                        label: 'Retry',
                        onClick: () => handleTaskUpdate(taskId, updates),
                    },
                });
            }
        },
        [updateTaskMutation, announce]
    );

    // Handle task delete
    const handleTaskDelete = useCallback(
        async (taskId: string) => {
            try {
                await deleteTaskMutation.mutateAsync(taskId);
                setDeletingTask(null);
                announce('Task deleted successfully');
                toast.success('Task deleted successfully');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to delete task';
                announce(`Error: ${errorMessage}`);
                toast.error(errorMessage, {
                    action: {
                        label: 'Retry',
                        onClick: () => handleTaskDelete(taskId),
                    },
                });
            }
        },
        [deleteTaskMutation, announce]
    );

    // Handle create task
    const handleCreateTask = useCallback(
        async (data: { title: string; description?: string; status?: TaskStatus }) => {
            try {
                await createTaskMutation.mutateAsync(data);
                setIsCreateDialogOpen(false);
                announce(`Task "${data.title}" created successfully`);
                toast.success('Task created successfully');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to create task';
                announce(`Error: ${errorMessage}`);
                toast.error(errorMessage, {
                    action: {
                        label: 'Retry',
                        onClick: () => handleCreateTask(data),
                    },
                });
            }
        },
        [createTaskMutation, announce]
    );

    // Handle edit task
    const handleEditTask = useCallback(
        async (data: { title: string; description?: string; status?: TaskStatus }) => {
            if (!editingTask) return;

            try {
                await updateTaskMutation.mutateAsync({
                    taskId: editingTask.id,
                    updates: data,
                });
                setEditingTask(null);
                announce(`Task "${data.title}" updated successfully`);
                toast.success('Task updated successfully');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to update task';
                announce(`Error: ${errorMessage}`);
                toast.error(errorMessage, {
                    action: {
                        label: 'Retry',
                        onClick: () => handleEditTask(data),
                    },
                });
            }
        },
        [editingTask, updateTaskMutation, announce]
    );

    if (isLoading) {
        return <div>Loading tasks...</div>;
    }

    if (error) {
        return <div>Error loading tasks: {error.message}</div>;
    }

    return (
        <>
            {/* ARIA live region for screen reader announcements */}
            <AriaLiveAnnouncer message={ariaMessage} />

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className="space-y-4 md:space-y-5">
                    {/* Sleek Header with create button */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/50 pb-3 md:pb-4">
                        <div className="space-y-1">
                            <h2 className="text-lg md:text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                                Current Board
                                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                                    {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                                </span>
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Manage and track your progress intuitively.
                            </p>
                        </div>
                        <Button
                            onClick={() => setIsCreateDialogOpen(true)}
                            className="min-h-[40px] w-full sm:w-auto shadow-sm hover:shadow-md transition-all duration-300"
                            size="sm"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            <span>Create Task</span>
                        </Button>
                    </div>

                    {/* Status columns - stacked vertically on mobile, side-by-side on desktop */}
                    <div className="flex flex-col md:grid md:grid-cols-3 gap-3 md:gap-4">
                        <StatusColumn
                            status="todo"
                            tasks={todoTasks}
                            onTaskUpdate={handleTaskUpdate}
                            onTaskEdit={(task) => setEditingTask(task)}
                            onTaskDelete={(taskId) => {
                                const task = tasks.find(t => t.id === taskId);
                                if (task) setDeletingTask(task);
                            }}
                            onTaskReorder={async (taskId, newPosition, newStatus) => {
                                await reorderTaskMutation.mutateAsync({ taskId, newPosition, newStatus });
                            }}
                        />
                        <StatusColumn
                            status="in-progress"
                            tasks={inProgressTasks}
                            onTaskUpdate={handleTaskUpdate}
                            onTaskEdit={(task) => setEditingTask(task)}
                            onTaskDelete={(taskId) => {
                                const task = tasks.find(t => t.id === taskId);
                                if (task) setDeletingTask(task);
                            }}
                            onTaskReorder={async (taskId, newPosition, newStatus) => {
                                await reorderTaskMutation.mutateAsync({ taskId, newPosition, newStatus });
                            }}
                        />
                        <StatusColumn
                            status="done"
                            tasks={doneTasks}
                            onTaskUpdate={handleTaskUpdate}
                            onTaskEdit={(task) => setEditingTask(task)}
                            onTaskDelete={(taskId) => {
                                const task = tasks.find(t => t.id === taskId);
                                if (task) setDeletingTask(task);
                            }}
                            onTaskReorder={async (taskId, newPosition, newStatus) => {
                                await reorderTaskMutation.mutateAsync({ taskId, newPosition, newStatus });
                            }}
                        />
                    </div>
                </div>

                {/* Drag overlay - shows the task being dragged */}
                <DragOverlay>
                    {activeTask ? (
                        <div className="opacity-80">
                            <TaskCard
                                task={activeTask}
                                onUpdate={() => Promise.resolve()}
                                onEdit={() => { }}
                                onDelete={() => Promise.resolve()}
                                isDragging
                            />
                        </div>
                    ) : null}
                </DragOverlay>
            </DndContext>

            {/* Create task dialog */}
            <Suspense fallback={null}>
                <TaskDialog
                    open={isCreateDialogOpen}
                    onOpenChange={setIsCreateDialogOpen}
                    onSave={handleCreateTask}
                />
            </Suspense>

            {/* Edit task dialog */}
            <Suspense fallback={null}>
                <TaskDialog
                    task={editingTask || undefined}
                    open={!!editingTask}
                    onOpenChange={(open) => !open && setEditingTask(null)}
                    onSave={handleEditTask}
                />
            </Suspense>

            {/* Delete confirmation dialog */}
            <Suspense fallback={null}>
                <DeleteConfirmDialog
                    open={!!deletingTask}
                    onOpenChange={(open) => !open && setDeletingTask(null)}
                    onConfirm={() => deletingTask ? handleTaskDelete(deletingTask.id) : Promise.resolve()}
                    taskTitle={deletingTask?.title || ''}
                />
            </Suspense>
        </>
    );
}

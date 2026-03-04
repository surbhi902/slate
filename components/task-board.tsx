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
    closestCorners,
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
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8, // 8px movement required to start drag (prevents accidental drags)
            },
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 200, // 200ms hold required for touch (prevents scroll conflicts)
                tolerance: 5, // 5px movement tolerance during delay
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
        // This is where we could add drop indicator logic
        // For now, we'll keep it simple and handle everything in onDragEnd
    }, []);

    // Handle drag end
    const handleDragEnd = useCallback(
        async (event: DragEndEvent) => {
            const { active, over } = event;

            // Clear active task
            setActiveTask(null);

            // If dropped outside a valid drop zone, do nothing
            if (!over) {
                return;
            }

            const taskId = active.id as string;
            const task = tasks.find((t) => t.id === taskId);

            if (!task) {
                return;
            }

            // Determine the new status based on the drop zone
            const overData = over.data.current;
            const newStatus = overData?.status as TaskStatus | undefined;

            // If no valid status, do nothing
            if (!newStatus) {
                return;
            }

            // If status didn't change and we're not reordering, do nothing
            if (newStatus === task.status && over.id === active.id) {
                return;
            }

            // Calculate new position
            // Get all tasks in the target column
            const targetColumnTasks = tasks
                .filter((t) => t.status === newStatus)
                .sort((a, b) => a.position - b.position);

            let newPosition: number;

            if (targetColumnTasks.length === 0) {
                // Empty column - use position 1000
                newPosition = 1000;
            } else if (over.id.toString().startsWith('column-')) {
                // Dropped on the column itself (not on a specific task)
                // Place at the end of the column
                const maxPosition = Math.max(...targetColumnTasks.map((t) => t.position));
                newPosition = maxPosition + 1000;
            } else {
                // Dropped on a specific task
                const overTaskId = over.id as string;
                const overTask = tasks.find((t) => t.id === overTaskId);

                if (!overTask) {
                    // Fallback: place at end
                    const maxPosition = Math.max(...targetColumnTasks.map((t) => t.position));
                    newPosition = maxPosition + 1000;
                } else {
                    // Find the position of the task we dropped on
                    const overIndex = targetColumnTasks.findIndex((t) => t.id === overTaskId);

                    if (overIndex === 0) {
                        // Dropped on first task - place before it
                        newPosition = overTask.position / 2;
                    } else {
                        // Dropped on a task in the middle or end
                        // Place between the previous task and this task
                        const prevTask = targetColumnTasks[overIndex - 1];
                        if (!prevTask) {
                            // Fallback: place at end
                            const maxPosition = Math.max(...targetColumnTasks.map((t) => t.position));
                            newPosition = maxPosition + 1000;
                        } else {
                            newPosition = (prevTask.position + overTask.position) / 2;
                        }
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

                // Announce the reorder operation
                if (newStatus !== task.status) {
                    announce(`Task "${task.title}" moved to ${newStatus.replace('-', ' ')}`);
                } else {
                    announce(`Task "${task.title}" reordered`);
                }

                toast.success('Task reordered successfully');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to reorder task';
                announce(`Error: ${errorMessage}`);
                toast.error(errorMessage, {
                    action: {
                        label: 'Retry',
                        onClick: () => {
                            // Retry the reorder operation
                            reorderTaskMutation.mutate({
                                taskId,
                                newPosition,
                                newStatus: newStatus !== task.status ? newStatus : undefined,
                            });
                        },
                    },
                });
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
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className="space-y-4 md:space-y-6">
                    {/* Header with create button - adjusted spacing for mobile */}
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl md:text-2xl font-semibold">Tasks</h2>
                            <p className="text-xs md:text-sm text-muted-foreground">
                                {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} total
                            </p>
                        </div>
                        <Button onClick={() => setIsCreateDialogOpen(true)} className="min-h-[44px]">
                            <Plus className="mr-2 size-4" />
                            <span className="hidden sm:inline">Create Task</span>
                            <span className="sm:hidden">Create</span>
                        </Button>
                    </div>

                    {/* Status columns - stacked vertically on mobile, side-by-side on desktop */}
                    <div className="flex flex-col md:grid md:grid-cols-3 gap-4 md:gap-6">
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

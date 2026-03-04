'use client';

import { useMemo, useRef, useCallback } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Task, TaskStatus } from '@/lib/types/database';
import { TaskCard } from '@/components/task-card';
import { TaskContextMenu } from '@/components/task-context-menu';

interface StatusColumnProps {
    status: TaskStatus;
    tasks: Task[];
    onTaskUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
    onTaskEdit: (task: Task) => void;
    onTaskDelete: (taskId: string) => void;
    onTaskReorder?: (taskId: string, newPosition: number, newStatus?: TaskStatus) => Promise<void>;
}

/**
 * Status labels for display
 */
const STATUS_LABELS: Record<TaskStatus, string> = {
    'todo': 'To Do',
    'in-progress': 'In Progress',
    'done': 'Done',
};

/**
 * StatusColumn component displays tasks for a specific status
 * 
 * Features:
 * - Displays tasks filtered by status
 * - Provides drop zone for drag-and-drop
 * - Implements virtual scrolling for >50 tasks
 * - Full accessibility with ARIA labels
 * - Drop indicator when dragging over
 * - Arrow key navigation for task lists
 * - Keyboard reordering with Ctrl/Cmd + Arrow keys
 * - Context menu for reordering
 * 
 * Requirements: 3.2, 3.4, 4.3, 4.4, 9.6, 11.1, 11.2, 11.4
 */
export function StatusColumn({ status, tasks, onTaskUpdate, onTaskEdit, onTaskDelete, onTaskReorder }: StatusColumnProps) {
    // Sort tasks by position
    const sortedTasks = useMemo(() => {
        return [...tasks].sort((a, b) => a.position - b.position);
    }, [tasks]);

    // Ref for managing focus
    const taskRefs = useRef<Map<string, HTMLDivElement>>(new Map());

    // Set up droppable functionality
    const { setNodeRef, isOver } = useDroppable({
        id: `column-${status}`,
        data: {
            status,
        },
    });

    // Handle arrow key navigation
    const handleKeyDown = useCallback((e: React.KeyboardEvent, currentIndex: number) => {
        const task = sortedTasks[currentIndex];
        if (!task) return;

        // Ctrl/Cmd + Arrow keys for reordering
        if ((e.ctrlKey || e.metaKey) && onTaskReorder) {
            if (e.key === 'ArrowUp' && currentIndex > 0) {
                e.preventDefault();
                // Move task up (swap positions with previous task)
                const prevTask = sortedTasks[currentIndex - 1];
                if (prevTask) {
                    const newPosition = (prevTask.position + (sortedTasks[currentIndex - 2]?.position || 0)) / 2;
                    onTaskReorder(task.id, newPosition);
                }
            } else if (e.key === 'ArrowDown' && currentIndex < sortedTasks.length - 1) {
                e.preventDefault();
                // Move task down (swap positions with next task)
                const nextTask = sortedTasks[currentIndex + 1];
                if (nextTask) {
                    const newPosition = (nextTask.position + (sortedTasks[currentIndex + 2]?.position || nextTask.position + 1000)) / 2;
                    onTaskReorder(task.id, newPosition);
                }
            }
            return;
        }

        // Regular arrow key navigation
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            const nextIndex = Math.min(currentIndex + 1, sortedTasks.length - 1);
            const nextTask = sortedTasks[nextIndex];
            if (nextTask) {
                const nextElement = taskRefs.current.get(nextTask.id);
                const firstFocusable = nextElement?.querySelector<HTMLElement>('button, [tabindex="0"]');
                firstFocusable?.focus();
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            const prevIndex = Math.max(currentIndex - 1, 0);
            const prevTask = sortedTasks[prevIndex];
            if (prevTask) {
                const prevElement = taskRefs.current.get(prevTask.id);
                const firstFocusable = prevElement?.querySelector<HTMLElement>('button, [tabindex="0"]');
                firstFocusable?.focus();
            }
        }
    }, [sortedTasks, onTaskReorder]);

    // Handle context menu actions
    const handleMoveUp = useCallback((taskId: string, currentIndex: number) => {
        if (!onTaskReorder || currentIndex === 0) return;
        const task = sortedTasks[currentIndex];
        const prevTask = sortedTasks[currentIndex - 1];
        if (task && prevTask) {
            const newPosition = (prevTask.position + (sortedTasks[currentIndex - 2]?.position || 0)) / 2;
            onTaskReorder(taskId, newPosition);
        }
    }, [sortedTasks, onTaskReorder]);

    const handleMoveDown = useCallback((taskId: string, currentIndex: number) => {
        if (!onTaskReorder || currentIndex === sortedTasks.length - 1) return;
        const task = sortedTasks[currentIndex];
        const nextTask = sortedTasks[currentIndex + 1];
        if (task && nextTask) {
            const newPosition = (nextTask.position + (sortedTasks[currentIndex + 2]?.position || nextTask.position + 1000)) / 2;
            onTaskReorder(taskId, newPosition);
        }
    }, [sortedTasks, onTaskReorder]);

    const handleMoveToStatus = useCallback((taskId: string, newStatus: TaskStatus) => {
        if (!onTaskReorder) return;
        // Move to the end of the target column
        onTaskReorder(taskId, 999999, newStatus);
    }, [onTaskReorder]);

    // Use virtual scrolling if more than 50 tasks
    const parentRef = useRef<HTMLDivElement>(null);

    const virtualizer = useVirtualizer({
        count: sortedTasks.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 120, // Estimated height of a task card
        overscan: 5, // Render 5 extra items above and below viewport
    });

    const handleTaskUpdate = async (taskId: string, updates: Partial<Task>) => {
        await onTaskUpdate(taskId, updates);
    };

    const handleTaskDelete = async (taskId: string) => {
        // Trigger the delete confirmation dialog in the parent component
        onTaskDelete(taskId);
    };

    return (
        <div
            className="flex flex-col h-full bg-muted/20 border border-border/40 rounded-xl p-3 relative transition-all duration-300 hover:shadow-sm"
            role="region"
            aria-label={`${STATUS_LABELS[status]} tasks`}
        >
            {/* Column header - adjusted spacing for mobile */}
            <div className="mb-3 pb-2 border-b border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-2 relative">
                    {/* Decorative accent based on status */}
                    <div className={`absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-r-md ${status === 'todo' ? 'bg-primary/60' :
                        status === 'in-progress' ? 'bg-yellow-500/60' :
                            'bg-purple-500/60'
                        }`}></div>

                    <h2 className="text-sm md:text-base font-bold tracking-tight text-foreground">
                        {STATUS_LABELS[status]}
                    </h2>
                </div>
                <div className="flex items-center justify-center bg-background border shadow-sm rounded-full px-2 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">
                    {sortedTasks.length}
                </div>
            </div>

            {/* Drop zone for drag-and-drop - adjusted spacing for mobile */}
            <div
                ref={setNodeRef}
                className={`flex-1 min-h-[200px] rounded-lg border-2 border-dashed p-1.5 overflow-auto transition-all duration-200 ${isOver
                    ? 'border-primary/50 bg-primary/5 shadow-inner'
                    : 'border-transparent bg-transparent'
                    }`}
                data-status={status}
                role="list"
                aria-label={`${STATUS_LABELS[status]} task list`}
            >
                <SortableContext items={sortedTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    {sortedTasks.length === 0 ? (
                        <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
                            {isOver ? 'Drop here' : 'No tasks yet'}
                        </div>
                    ) : sortedTasks.length > 50 ? (
                        // Virtual scrolling for large lists
                        <div
                            ref={parentRef}
                            className="h-full overflow-auto"
                            style={{ contain: 'strict' }}
                        >
                            <div
                                style={{
                                    height: `${virtualizer.getTotalSize()}px`,
                                    width: '100%',
                                    position: 'relative',
                                }}
                            >
                                {virtualizer.getVirtualItems().map((virtualItem) => {
                                    const task = sortedTasks[virtualItem.index];
                                    const index = virtualItem.index;
                                    if (!task) return null;
                                    return (
                                        <div
                                            key={task.id}
                                            data-index={index}
                                            ref={virtualizer.measureElement}
                                            style={{
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                width: '100%',
                                                transform: `translateY(${virtualItem.start}px)`,
                                            }}
                                            role="listitem"
                                        >
                                            <div className="mb-2 md:mb-3">
                                                <TaskContextMenu
                                                    task={task}
                                                    onMoveUp={() => handleMoveUp(task.id, index)}
                                                    onMoveDown={() => handleMoveDown(task.id, index)}
                                                    onMoveToStatus={(newStatus) => handleMoveToStatus(task.id, newStatus)}
                                                    canMoveUp={index > 0}
                                                    canMoveDown={index < sortedTasks.length - 1}
                                                >
                                                    <div
                                                        ref={(el) => {
                                                            if (el) {
                                                                taskRefs.current.set(task.id, el);
                                                            } else {
                                                                taskRefs.current.delete(task.id);
                                                            }
                                                        }}
                                                        onKeyDown={(e) => handleKeyDown(e, index)}
                                                    >
                                                        <TaskCard
                                                            task={task}
                                                            onUpdate={(updates) => handleTaskUpdate(task.id, updates)}
                                                            onEdit={() => onTaskEdit(task)}
                                                            onDelete={() => handleTaskDelete(task.id)}
                                                        />
                                                    </div>
                                                </TaskContextMenu>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        // Regular rendering for smaller lists - adjusted spacing for mobile
                        <div className="space-y-2 md:space-y-3">
                            {sortedTasks.map((task, index) => (
                                <TaskContextMenu
                                    key={task.id}
                                    task={task}
                                    onMoveUp={() => handleMoveUp(task.id, index)}
                                    onMoveDown={() => handleMoveDown(task.id, index)}
                                    onMoveToStatus={(newStatus) => handleMoveToStatus(task.id, newStatus)}
                                    canMoveUp={index > 0}
                                    canMoveDown={index < sortedTasks.length - 1}
                                >
                                    <div
                                        role="listitem"
                                        ref={(el) => {
                                            if (el) {
                                                taskRefs.current.set(task.id, el);
                                            } else {
                                                taskRefs.current.delete(task.id);
                                            }
                                        }}
                                        onKeyDown={(e) => handleKeyDown(e, index)}
                                    >
                                        <TaskCard
                                            task={task}
                                            onUpdate={(updates) => handleTaskUpdate(task.id, updates)}
                                            onEdit={() => onTaskEdit(task)}
                                            onDelete={() => handleTaskDelete(task.id)}
                                        />
                                    </div>
                                </TaskContextMenu>
                            ))}
                        </div>
                    )}
                </SortableContext>
            </div>
        </div>
    );
}


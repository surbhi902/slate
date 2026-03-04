'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '@/lib/types/database';
import { Card, CardHeader, CardTitle, CardDescription, CardAction } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, GripVertical } from 'lucide-react';

interface TaskCardProps {
    task: Task;
    onUpdate: (updates: Partial<Task>) => Promise<void>;
    onEdit: () => void;
    onDelete: () => Promise<void>;
    isDragging?: boolean;
}

/**
 * TaskCard component displays an individual task with edit and delete actions
 * 
 * Features:
 * - Displays task title, description, and status
 * - Edit and delete action buttons
 * - Drag handle for drag-and-drop reordering
 * - Full accessibility with ARIA labels
 * - Draggable with @dnd-kit
 * - Keyboard navigation support (Tab, Enter, Space)
 * 
 * Requirements: 3.3, 4.1, 4.2, 11.1, 11.2
 */
export function TaskCard({ task, onUpdate, onEdit, onDelete, isDragging = false }: TaskCardProps) {
    // Set up draggable functionality
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging: isBeingDragged,
    } = useDraggable({
        id: task.id,
        data: {
            task,
        },
    });

    // Apply transform for drag feedback
    const style = {
        transform: CSS.Translate.toString(transform),
        opacity: isBeingDragged ? 0.5 : 1,
        cursor: isBeingDragged ? 'grabbing' : 'default',
    };

    // Handle keyboard events for drag handle
    const handleDragHandleKeyDown = (e: React.KeyboardEvent) => {
        // Space or Enter to activate drag mode (handled by dnd-kit)
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            // dnd-kit handles keyboard drag automatically through listeners
        }
    };

    return (
        <Card
            ref={setNodeRef}
            style={style}
            className={`transition-opacity ${isDragging || isBeingDragged ? 'opacity-50' : 'opacity-100'}`}
            role="article"
            aria-label={`Task: ${task.title}`}
        >
            <CardHeader>
                <div className="flex items-start gap-2">
                    {/* Drag handle - optimized for touch (min 44x44px) */}
                    <button
                        type="button"
                        className="cursor-grab active:cursor-grabbing touch-none p-2 md:p-1 -ml-2 md:-ml-1 hover:bg-muted rounded focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 flex items-center justify-center"
                        aria-label="Drag to reorder task"
                        onKeyDown={handleDragHandleKeyDown}
                        {...listeners}
                        {...attributes}
                    >
                        <GripVertical className="size-5 md:size-4 text-muted-foreground" aria-hidden="true" />
                    </button>

                    <div className="flex-1 min-w-0">
                        <CardTitle className="break-words">{task.title}</CardTitle>
                        {task.description && (
                            <CardDescription className="mt-1 break-words">
                                {task.description}
                            </CardDescription>
                        )}
                    </div>
                </div>

                <CardAction>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={onEdit}
                            aria-label={`Edit task: ${task.title}`}
                            className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0"
                        >
                            <Pencil className="size-4 md:size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                            variant="destructive"
                            size="icon-sm"
                            onClick={onDelete}
                            aria-label={`Delete task: ${task.title}`}
                            className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0"
                        >
                            <Trash2 className="size-4 md:size-3.5" aria-hidden="true" />
                        </Button>
                    </div>
                </CardAction>
            </CardHeader>
        </Card>
    );
}

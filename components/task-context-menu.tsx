'use client';

import { Task, TaskStatus } from '@/lib/types/database';
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuSeparator,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { ArrowUp, ArrowDown, MoveHorizontal } from 'lucide-react';

interface TaskContextMenuProps {
    children: React.ReactNode;
    task: Task;
    onMoveUp: () => void;
    onMoveDown: () => void;
    onMoveToStatus: (status: TaskStatus) => void;
    canMoveUp: boolean;
    canMoveDown: boolean;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
    'todo': 'To Do',
    'in-progress': 'In Progress',
    'done': 'Done',
};

/**
 * TaskContextMenu provides keyboard-accessible drag-and-drop alternative
 * 
 * Features:
 * - Context menu for reordering tasks
 * - Move up/down within column
 * - Move to different status columns
 * - Full keyboard accessibility
 * 
 * Requirements: 11.4
 */
export function TaskContextMenu({
    children,
    task,
    onMoveUp,
    onMoveDown,
    onMoveToStatus,
    canMoveUp,
    canMoveDown,
}: TaskContextMenuProps) {
    const statuses: TaskStatus[] = ['todo', 'in-progress', 'done'];
    const otherStatuses = statuses.filter((s) => s !== task.status);

    return (
        <ContextMenu>
            <ContextMenuTrigger asChild>
                {children}
            </ContextMenuTrigger>
            <ContextMenuContent className="w-56">
                <ContextMenuItem
                    disabled={!canMoveUp}
                    onSelect={onMoveUp}
                >
                    <ArrowUp className="mr-2 size-4" />
                    Move Up
                </ContextMenuItem>
                <ContextMenuItem
                    disabled={!canMoveDown}
                    onSelect={onMoveDown}
                >
                    <ArrowDown className="mr-2 size-4" />
                    Move Down
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuSub>
                    <ContextMenuSubTrigger>
                        <MoveHorizontal className="mr-2 size-4" />
                        Move to Status
                    </ContextMenuSubTrigger>
                    <ContextMenuSubContent>
                        {otherStatuses.map((status) => (
                            <ContextMenuItem
                                key={status}
                                onSelect={() => onMoveToStatus(status)}
                            >
                                {STATUS_LABELS[status]}
                            </ContextMenuItem>
                        ))}
                    </ContextMenuSubContent>
                </ContextMenuSub>
            </ContextMenuContent>
        </ContextMenu>
    );
}

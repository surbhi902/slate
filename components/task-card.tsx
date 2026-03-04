import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '@/lib/types/database';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, GripVertical, CheckCircle2, Clock, Circle } from 'lucide-react';
import {
    ResponsiveDialog,
    ResponsiveDialogContent,
    ResponsiveDialogHeader,
    ResponsiveDialogFooter,
    ResponsiveDialogTitle,
    ResponsiveDialogDescription,
} from '@/components/ui/responsive-dialog';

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
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    // Set up sortable functionality
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging: isBeingDragged,
    } = useSortable({
        id: task.id,
        data: {
            task,
            status: task.status, // needed for cross-column detection in handleDragEnd
        },
    });

    // Apply transform for drag feedback
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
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

    const StatusIcon = task.status === 'todo' ? Circle : task.status === 'in-progress' ? Clock : CheckCircle2;
    const statusColor = task.status === 'todo' ? 'text-primary' : task.status === 'in-progress' ? 'text-yellow-500' : 'text-purple-500';

    return (
        <>
            <Card
                ref={setNodeRef}
                style={style}
                className={`group relative overflow-hidden transition-all duration-200 border border-border/60 hover:border-primary/40 hover:shadow-md rounded-xl ${isDragging || isBeingDragged ? 'opacity-50 ring-2 ring-primary/50' : 'opacity-100 bg-background/80 backdrop-blur-sm'}`}
                role="article"
                aria-label={`Task: ${task.title}`}
                onClick={() => setIsDetailsOpen(true)}
            >
                {/* Status accent line indicator */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${task.status === 'todo' ? 'bg-primary/60 group-hover:bg-primary' :
                    task.status === 'in-progress' ? 'bg-yellow-500/60 group-hover:bg-yellow-500' :
                        'bg-purple-500/60 group-hover:bg-purple-500'
                    } transition-colors`}></div>

                <CardHeader className="p-3 sm:p-4 cursor-pointer">
                    <div className="flex items-start gap-2.5">
                        {/* Drag handle */}
                        <button
                            type="button"
                            className="cursor-grab active:cursor-grabbing touch-none p-1.5 -ml-1 mt-0.5 shrink-0 text-muted-foreground/50 hover:text-foreground hover:bg-muted/80 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
                            aria-label="Drag to reorder task"
                            onKeyDown={handleDragHandleKeyDown}
                            onClick={(e) => {
                                e.stopPropagation();
                            }}
                            {...listeners}
                            {...attributes}
                        >
                            <GripVertical className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <div className="flex flex-col gap-1.5 flex-1 min-w-0 mt-0.5">
                            <CardTitle className="text-base font-semibold leading-none tracking-tight truncate text-foreground/90 group-hover:text-foreground transition-colors">
                                {task.title}
                            </CardTitle>
                            {task.description && (
                                <CardDescription className="text-sm leading-snug truncate text-muted-foreground/80">
                                    {task.description}
                                </CardDescription>
                            )}
                        </div>
                    </div>

                    {/* Quick actions that appear on hover via absolute positioning to not take up space */}
                    <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity focus-within:opacity-100 bg-background/90 backdrop-blur-md rounded-lg p-0.5 shadow-sm border border-border/50">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit();
                            }}
                            aria-label={`Edit task: ${task.title}`}
                            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/80"
                        >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete();
                            }}
                            aria-label={`Delete task: ${task.title}`}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                    </div>
                </CardHeader>
            </Card>

            <ResponsiveDialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <ResponsiveDialogContent className="sm:max-w-[500px] p-0 overflow-hidden">
                    <div className="p-6 pb-2">
                        <ResponsiveDialogHeader className="text-left space-y-3">
                            <div className="flex items-center justify-between">
                                <div className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${task.status === 'todo' ? 'bg-primary/10 text-primary' :
                                    task.status === 'in-progress' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-500' :
                                        'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                                    }`}>
                                    <StatusIcon className="mr-1.5 h-3.5 w-3.5" />
                                    {task.status === 'todo' ? 'To Do' : task.status === 'in-progress' ? 'In Progress' : 'Done'}
                                </div>
                                <span className="text-xs text-muted-foreground mr-6 sm:mr-8">
                                    {new Date(task.createdAt || Date.now()).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </span>
                            </div>
                            <ResponsiveDialogTitle className="text-xl sm:text-2xl font-semibold leading-tight text-foreground">
                                {task.title}
                            </ResponsiveDialogTitle>
                        </ResponsiveDialogHeader>
                    </div>

                    <div className="px-6 py-4 bg-muted/30 border-y border-border/50">
                        <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-align-left"><line x1="21" x2="3" y1="6" y2="6" /><line x1="15" x2="3" y1="12" y2="12" /><line x1="17" x2="3" y1="18" y2="18" /></svg>
                            Description
                        </h4>
                        {task.description ? (
                            <ResponsiveDialogDescription className="text-sm sm:text-base leading-relaxed text-foreground/90 whitespace-pre-wrap">
                                {task.description}
                            </ResponsiveDialogDescription>
                        ) : (
                            <p className="text-sm italic text-muted-foreground/60 p-4 bg-background/50 rounded-lg border border-dashed border-border/50 text-center">
                                No description provided.
                            </p>
                        )}
                    </div>

                    <ResponsiveDialogFooter className="p-4 sm:p-6 pt-2 sm:pt-4 bg-background/50 backdrop-blur-sm">
                        <div className="flex w-full sm:justify-end gap-2">
                            <Button
                                variant="secondary"
                                className="flex-1 sm:flex-none shadow-sm"
                                onClick={() => {
                                    setIsDetailsOpen(false);
                                    onEdit();
                                }}
                            >
                                <Pencil className="h-4 w-4 mr-2 text-muted-foreground" />
                                Edit Task
                            </Button>
                            <Button
                                variant="destructive"
                                className="flex-1 sm:flex-none shadow-sm"
                                onClick={() => {
                                    setIsDetailsOpen(false);
                                    onDelete();
                                }}
                            >
                                <Trash2 className="h-4 w-4 mr-2 outline-destructive" />
                                Delete
                            </Button>
                        </div>
                    </ResponsiveDialogFooter>
                </ResponsiveDialogContent>
            </ResponsiveDialog>
        </>
    );
}

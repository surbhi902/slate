"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Task, TaskFormData, VALIDATION_CONSTRAINTS } from "@/lib/types/database";
import {
    ResponsiveDialog,
    ResponsiveDialogContent,
    ResponsiveDialogHeader,
    ResponsiveDialogFooter,
    ResponsiveDialogTitle,
    ResponsiveDialogDescription,
} from "@/components/ui/responsive-dialog";
import { Pencil, Plus, CheckCircle2, Clock, Circle } from "lucide-react";

export interface TaskDialogProps {
    task?: Task; // undefined for create, Task for edit
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: TaskFormData) => Promise<void>;
}

interface FormErrors {
    title?: string;
    description?: string;
}

export function TaskDialog({ task, open, onOpenChange, onSave }: TaskDialogProps) {
    const [title, setTitle] = React.useState(task?.title || "");
    const [description, setDescription] = React.useState(task?.description || "");
    const [errors, setErrors] = React.useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const titleInputRef = React.useRef<HTMLInputElement>(null);

    const isEditMode = !!task;

    const StatusIcon = task?.status === "todo" ? Circle
        : task?.status === "in-progress" ? Clock
            : task?.status === "done" ? CheckCircle2
                : null;

    const statusLabel = task?.status === "todo" ? "To Do"
        : task?.status === "in-progress" ? "In Progress"
            : task?.status === "done" ? "Done"
                : null;

    const statusColor = task?.status === "todo" ? "text-primary bg-primary/10"
        : task?.status === "in-progress" ? "text-yellow-500 bg-yellow-500/10"
            : "text-purple-500 bg-purple-500/10";

    // Reset form when dialog opens/closes or task changes
    React.useEffect(() => {
        if (open) {
            setTitle(task?.title || "");
            setDescription(task?.description || "");
            setErrors({});
            setTimeout(() => {
                titleInputRef.current?.focus();
            }, 50);
        }
    }, [open, task]);

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        if (!title.trim()) {
            newErrors.title = "Title is required";
        } else if (title.length < VALIDATION_CONSTRAINTS.TITLE_MIN_LENGTH) {
            newErrors.title = `Title must be at least ${VALIDATION_CONSTRAINTS.TITLE_MIN_LENGTH} character`;
        } else if (title.length > VALIDATION_CONSTRAINTS.TITLE_MAX_LENGTH) {
            newErrors.title = `Title must be at most ${VALIDATION_CONSTRAINTS.TITLE_MAX_LENGTH} characters`;
        }

        if (description.length > VALIDATION_CONSTRAINTS.DESCRIPTION_MAX_LENGTH) {
            newErrors.description = `Description must be at most ${VALIDATION_CONSTRAINTS.DESCRIPTION_MAX_LENGTH} characters`;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);
        try {
            await onSave({
                title: title.trim(),
                description: description.trim() || undefined,
                status: task?.status,
            });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to save task:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
            <ResponsiveDialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
                {/* Accent bar matching status */}
                <div className={`h-1 w-full ${task?.status === "todo" ? "bg-primary/70"
                        : task?.status === "in-progress" ? "bg-yellow-500/70"
                            : task?.status === "done" ? "bg-purple-500/70"
                                : "bg-primary/70"
                    }`} />

                <div className="px-6 pt-5 pb-2">
                    <ResponsiveDialogHeader className="p-0 space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className={`p-1.5 rounded-lg ${isEditMode ? "bg-primary/10" : "bg-emerald-500/10"}`}>
                                {isEditMode
                                    ? <Pencil className="h-4 w-4 text-primary" />
                                    : <Plus className="h-4 w-4 text-emerald-500" />
                                }
                            </div>
                            <ResponsiveDialogTitle className="text-base font-semibold">
                                {isEditMode ? "Edit Task" : "Create Task"}
                            </ResponsiveDialogTitle>
                            {isEditMode && StatusIcon && (
                                <span className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor}`}>
                                    <StatusIcon className="h-3 w-3" />
                                    {statusLabel}
                                </span>
                            )}
                        </div>
                        <ResponsiveDialogDescription className="text-xs text-muted-foreground">
                            {isEditMode
                                ? "Update the task details below."
                                : "Fill in the details to create a new task."}
                        </ResponsiveDialogDescription>
                    </ResponsiveDialogHeader>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="px-6 py-4 space-y-4">
                        {/* Title */}
                        <div className="space-y-1.5">
                            <Label htmlFor="task-title" className="text-xs font-medium text-foreground">
                                Title <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                ref={titleInputRef}
                                id="task-title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Implement authentication flow"
                                aria-label="Task title"
                                aria-required="true"
                                aria-invalid={!!errors.title}
                                aria-describedby={errors.title ? "title-error" : undefined}
                                maxLength={VALIDATION_CONSTRAINTS.TITLE_MAX_LENGTH}
                                disabled={isSubmitting}
                                className={`text-sm transition-colors ${errors.title ? "border-destructive focus-visible:ring-destructive" : ""}`}
                            />
                            <div className="flex items-center justify-between">
                                {errors.title ? (
                                    <p id="title-error" className="text-xs text-destructive" role="alert">
                                        {errors.title}
                                    </p>
                                ) : <span />}
                                <p className="text-xs text-muted-foreground tabular-nums">
                                    {title.length}/{VALIDATION_CONSTRAINTS.TITLE_MAX_LENGTH}
                                </p>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-1.5">
                            <Label htmlFor="task-description" className="text-xs font-medium text-foreground">
                                Description <span className="text-muted-foreground font-normal">(optional)</span>
                            </Label>
                            <Textarea
                                id="task-description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Add more context or details about this task…"
                                aria-label="Task description"
                                aria-invalid={!!errors.description}
                                aria-describedby={errors.description ? "description-error" : undefined}
                                maxLength={VALIDATION_CONSTRAINTS.DESCRIPTION_MAX_LENGTH}
                                rows={4}
                                disabled={isSubmitting}
                                className={`text-sm resize-none transition-colors ${errors.description ? "border-destructive focus-visible:ring-destructive" : ""}`}
                            />
                            <div className="flex items-center justify-between">
                                {errors.description ? (
                                    <p id="description-error" className="text-xs text-destructive" role="alert">
                                        {errors.description}
                                    </p>
                                ) : <span />}
                                <p className="text-xs text-muted-foreground tabular-nums">
                                    {description.length}/{VALIDATION_CONSTRAINTS.DESCRIPTION_MAX_LENGTH}
                                </p>
                            </div>
                        </div>
                    </div>

                    <ResponsiveDialogFooter className="px-6 py-4 bg-muted/30 border-t border-border/50 flex flex-row gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                            className="flex-1 sm:flex-none text-sm"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 sm:flex-none text-sm shadow-sm"
                        >
                            {isSubmitting
                                ? "Saving…"
                                : isEditMode ? "Save Changes" : "Create Task"}
                        </Button>
                    </ResponsiveDialogFooter>
                </form>
            </ResponsiveDialogContent>
        </ResponsiveDialog>
    );
}

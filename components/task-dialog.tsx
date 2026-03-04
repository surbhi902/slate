"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Task, TaskFormData, VALIDATION_CONSTRAINTS } from "@/lib/types/database";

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

    // Reset form when dialog opens/closes or task changes
    React.useEffect(() => {
        if (open) {
            setTitle(task?.title || "");
            setDescription(task?.description || "");
            setErrors({});
            // Focus title input when dialog opens
            setTimeout(() => {
                titleInputRef.current?.focus();
            }, 0);
        }
    }, [open, task]);

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Validate title
        if (!title.trim()) {
            newErrors.title = "Title is required";
        } else if (title.length < VALIDATION_CONSTRAINTS.TITLE_MIN_LENGTH) {
            newErrors.title = `Title must be at least ${VALIDATION_CONSTRAINTS.TITLE_MIN_LENGTH} character`;
        } else if (title.length > VALIDATION_CONSTRAINTS.TITLE_MAX_LENGTH) {
            newErrors.title = `Title must be at most ${VALIDATION_CONSTRAINTS.TITLE_MAX_LENGTH} characters`;
        }

        // Validate description
        if (description.length > VALIDATION_CONSTRAINTS.DESCRIPTION_MAX_LENGTH) {
            newErrors.description = `Description must be at most ${VALIDATION_CONSTRAINTS.DESCRIPTION_MAX_LENGTH} characters`;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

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
            // Error handling is done by the parent component
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent aria-describedby="task-dialog-description">
                <DialogHeader>
                    <DialogTitle>{isEditMode ? "Edit Task" : "Create Task"}</DialogTitle>
                    <DialogDescription id="task-dialog-description">
                        {isEditMode
                            ? "Update the task details below."
                            : "Fill in the details to create a new task."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        {/* Title Input */}
                        <div className="grid gap-2">
                            <Label htmlFor="task-title">
                                Title <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                ref={titleInputRef}
                                id="task-title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter task title"
                                aria-label="Task title"
                                aria-required="true"
                                aria-invalid={!!errors.title}
                                aria-describedby={errors.title ? "title-error" : undefined}
                                maxLength={VALIDATION_CONSTRAINTS.TITLE_MAX_LENGTH}
                                disabled={isSubmitting}
                            />
                            {errors.title && (
                                <p id="title-error" className="text-sm text-red-500" role="alert">
                                    {errors.title}
                                </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                                {title.length}/{VALIDATION_CONSTRAINTS.TITLE_MAX_LENGTH} characters
                            </p>
                        </div>

                        {/* Description Textarea */}
                        <div className="grid gap-2">
                            <Label htmlFor="task-description">Description</Label>
                            <Textarea
                                id="task-description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Enter task description (optional)"
                                aria-label="Task description"
                                aria-invalid={!!errors.description}
                                aria-describedby={errors.description ? "description-error" : undefined}
                                maxLength={VALIDATION_CONSTRAINTS.DESCRIPTION_MAX_LENGTH}
                                rows={4}
                                disabled={isSubmitting}
                            />
                            {errors.description && (
                                <p id="description-error" className="text-sm text-red-500" role="alert">
                                    {errors.description}
                                </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                                {description.length}/{VALIDATION_CONSTRAINTS.DESCRIPTION_MAX_LENGTH} characters
                            </p>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            disabled={isSubmitting}
                            aria-label="Cancel"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            aria-label={isEditMode ? "Save changes" : "Create task"}
                        >
                            {isSubmitting ? "Saving..." : isEditMode ? "Save Changes" : "Create Task"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

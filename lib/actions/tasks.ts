'use server';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { retryWithBackoff, sanitizeInput, validateTaskData, validateAuth } from '@/lib/utils';
import {
    Task,
    TaskFormData,
    TaskRow,
    TaskStatus,
    Result,
    taskRowToTask,
} from '@/lib/types/database';

/**
 * Get all tasks for the authenticated user
 * 
 * Fetches tasks from the database with retry logic for resilience.
 * Tasks are returned ordered by position.
 * 
 * @returns Result<Task[]> - Array of tasks or error message
 * 
 * @example
 * const result = await getTasks();
 * if (result.success) {
 *   console.log(result.data); // Task[]
 * }
 */
export async function getTasks(): Promise<Result<Task[]>> {
    try {
        // Validate authentication token
        const session = await getServerSession(authOptions);
        const auth = validateAuth(session);

        if (!auth.isValid) {
            return { success: false, error: auth.error! };
        }

        // Fetch tasks with retry logic
        const tasks = await retryWithBackoff(async () => {
            const { data, error } = await supabaseAdmin
                .from('tasks')
                .select('*')
                .eq('user_id', auth.userId)
                .order('position', { ascending: true });

            if (error) {
                throw new Error(`Database error: ${error.message}`);
            }

            return data as TaskRow[];
        });

        // Convert database rows to application models
        const taskModels = tasks.map(taskRowToTask);

        return { success: true, data: taskModels };
    } catch (error) {
        console.error('getTasks error:', error);
        return {
            success: false,
            error: 'Failed to fetch tasks. Please try again.',
        };
    }
}

/**
 * Helper function to calculate the next position for a new task
 * 
 * @param userId - The user ID
 * @param status - The task status
 * @returns The next position value
 */
async function getNextPosition(userId: string, status: TaskStatus): Promise<number> {
    const { data, error } = await supabaseAdmin
        .from('tasks')
        .select('position')
        .eq('user_id', userId)
        .eq('status', status)
        .order('position', { ascending: false })
        .limit(1);

    if (error) {
        throw new Error(`Failed to calculate position: ${error.message}`);
    }

    // If no tasks exist, start at position 1000
    if (!data || data.length === 0) {
        return 1000;
    }

    // Add 1000 to the highest position
    const highestPosition = data[0]?.position ?? 0;
    return highestPosition + 1000;
}

/**
 * Create a new task
 * 
 * Validates input, sanitizes data, and creates a task with default status "todo".
 * Automatically calculates the position for the new task.
 * 
 * @param formData - Task form data with title and optional description
 * @returns Result<Task> - Created task or error message
 * 
 * @example
 * const result = await createTask({ title: 'My Task', description: 'Details' });
 * if (result.success) {
 *   console.log(result.data); // Task
 * }
 */
export async function createTask(formData: TaskFormData): Promise<Result<Task>> {
    try {
        // Validate authentication token
        const session = await getServerSession(authOptions);
        const auth = validateAuth(session);

        if (!auth.isValid) {
            return { success: false, error: auth.error! };
        }

        // Validate input
        const validation = validateTaskData({
            title: formData.title,
            description: formData.description,
            status: formData.status,
        });

        if (!validation.valid) {
            return {
                success: false,
                error: 'Validation failed',
                details: validation.errors,
            };
        }

        // Sanitize input
        const sanitizedTitle = sanitizeInput(formData.title);
        const sanitizedDescription = formData.description
            ? sanitizeInput(formData.description)
            : null;

        // Determine status (default to 'todo')
        const status = formData.status || 'todo';

        // Create task with retry logic
        const taskRow = await retryWithBackoff(async () => {
            // Calculate next position
            const position = await getNextPosition(auth.userId!, status);

            // Insert task
            const { data, error } = await supabaseAdmin
                .from('tasks')
                .insert({
                    user_id: auth.userId,
                    title: sanitizedTitle,
                    description: sanitizedDescription,
                    status,
                    position,
                })
                .select()
                .single();

            if (error) {
                throw new Error(`Database error: ${error.message}`);
            }

            return data as TaskRow;
        });

        // Convert to application model
        const task = taskRowToTask(taskRow);

        return { success: true, data: task };
    } catch (error) {
        console.error('createTask error:', error);
        return {
            success: false,
            error: 'Failed to create task. Please try again.',
        };
    }
}

/**
 * Update an existing task
 * 
 * Validates ownership, validates input, and updates task properties.
 * Only the authenticated user who owns the task can update it.
 * 
 * @param taskId - The ID of the task to update
 * @param updates - Partial task data to update
 * @returns Result<Task> - Updated task or error message
 * 
 * @example
 * const result = await updateTask('task-id', { title: 'Updated Title' });
 * if (result.success) {
 *   console.log(result.data); // Task
 * }
 */
export async function updateTask(
    taskId: string,
    updates: Partial<TaskFormData>
): Promise<Result<Task>> {
    try {
        // Validate authentication token
        const session = await getServerSession(authOptions);
        const auth = validateAuth(session);

        if (!auth.isValid) {
            return { success: false, error: auth.error! };
        }

        // Validate input if provided
        if (Object.keys(updates).length > 0) {
            const validation = validateTaskData({
                title: updates.title,
                description: updates.description,
                status: updates.status,
            });

            if (!validation.valid) {
                return {
                    success: false,
                    error: 'Validation failed',
                    details: validation.errors,
                };
            }
        }

        // Prepare sanitized updates
        const sanitizedUpdates: Record<string, any> = {
            updated_at: new Date().toISOString(),
        };

        if (updates.title !== undefined) {
            sanitizedUpdates.title = sanitizeInput(updates.title);
        }

        if (updates.description !== undefined) {
            sanitizedUpdates.description = updates.description
                ? sanitizeInput(updates.description)
                : null;
        }

        if (updates.status !== undefined) {
            sanitizedUpdates.status = updates.status;
        }

        // Update task with retry logic
        const taskRow = await retryWithBackoff(async () => {
            // First verify ownership
            const { data: existingTask, error: fetchError } = await supabaseAdmin
                .from('tasks')
                .select('user_id')
                .eq('id', taskId)
                .single();

            if (fetchError) {
                throw new Error(`Task not found: ${fetchError.message}`);
            }

            if (existingTask.user_id !== auth.userId) {
                throw new Error('Unauthorized: You do not own this task');
            }

            // Update the task
            const { data, error } = await supabaseAdmin
                .from('tasks')
                .update(sanitizedUpdates)
                .eq('id', taskId)
                .eq('user_id', auth.userId)
                .select()
                .single();

            if (error) {
                throw new Error(`Database error: ${error.message}`);
            }

            return data as TaskRow;
        });

        // Convert to application model
        const task = taskRowToTask(taskRow);

        return { success: true, data: task };
    } catch (error) {
        console.error('updateTask error:', error);

        // Check for specific error messages
        const errorMessage = error instanceof Error ? error.message : '';
        if (errorMessage.includes('Unauthorized')) {
            return { success: false, error: errorMessage };
        }
        if (errorMessage.includes('not found')) {
            return { success: false, error: 'Task not found.' };
        }

        return {
            success: false,
            error: 'Failed to update task. Please try again.',
        };
    }
}

/**
 * Delete a task
 * 
 * Validates ownership and deletes the task from the database.
 * Only the authenticated user who owns the task can delete it.
 * 
 * @param taskId - The ID of the task to delete
 * @returns Result<void> - Success or error message
 * 
 * @example
 * const result = await deleteTask('task-id');
 * if (result.success) {
 *   console.log('Task deleted');
 * }
 */
export async function deleteTask(taskId: string): Promise<Result<void>> {
    try {
        // Validate authentication token
        const session = await getServerSession(authOptions);
        const auth = validateAuth(session);

        if (!auth.isValid) {
            return { success: false, error: auth.error! };
        }

        // Delete task with retry logic
        await retryWithBackoff(async () => {
            // First verify ownership
            const { data: existingTask, error: fetchError } = await supabaseAdmin
                .from('tasks')
                .select('user_id')
                .eq('id', taskId)
                .single();

            if (fetchError) {
                throw new Error(`Task not found: ${fetchError.message}`);
            }

            if (existingTask.user_id !== auth.userId) {
                throw new Error('Unauthorized: You do not own this task');
            }

            // Delete the task
            const { error } = await supabaseAdmin
                .from('tasks')
                .delete()
                .eq('id', taskId)
                .eq('user_id', auth.userId);

            if (error) {
                throw new Error(`Database error: ${error.message}`);
            }
        });

        return { success: true, data: undefined };
    } catch (error) {
        console.error('deleteTask error:', error);

        // Check for specific error messages
        const errorMessage = error instanceof Error ? error.message : '';
        if (errorMessage.includes('Unauthorized')) {
            return { success: false, error: errorMessage };
        }
        if (errorMessage.includes('not found')) {
            return { success: false, error: 'Task not found.' };
        }

        return {
            success: false,
            error: 'Failed to delete task. Please try again.',
        };
    }
}

/**
 * Reorder a task by updating its position and optionally its status
 * 
 * Calculates the new position value and updates the task atomically.
 * If the task is moved to a different status column, the status is also updated.
 * 
 * @param taskId - The ID of the task to reorder
 * @param newPosition - The new position value
 * @param newStatus - Optional new status if moving between columns
 * @returns Result<void> - Success or error message
 * 
 * @example
 * // Reorder within same status
 * const result = await reorderTasks('task-id', 1500);
 * 
 * // Move to different status column
 * const result = await reorderTasks('task-id', 2000, 'in-progress');
 */
export async function reorderTasks(
    taskId: string,
    newPosition: number,
    newStatus?: TaskStatus
): Promise<Result<void>> {
    try {
        // Validate authentication token
        const session = await getServerSession(authOptions);
        const auth = validateAuth(session);

        if (!auth.isValid) {
            return { success: false, error: auth.error! };
        }

        // Validate status if provided
        if (newStatus !== undefined) {
            const validation = validateTaskData({ status: newStatus });
            if (!validation.valid) {
                return {
                    success: false,
                    error: 'Validation failed',
                    details: validation.errors,
                };
            }
        }

        // Update task with retry logic
        await retryWithBackoff(async () => {
            // First verify ownership
            const { data: existingTask, error: fetchError } = await supabaseAdmin
                .from('tasks')
                .select('user_id, status')
                .eq('id', taskId)
                .single();

            if (fetchError) {
                throw new Error(`Task not found: ${fetchError.message}`);
            }

            if (existingTask.user_id !== auth.userId) {
                throw new Error('Unauthorized: You do not own this task');
            }

            // Prepare updates
            const updates: Record<string, any> = {
                position: newPosition,
                updated_at: new Date().toISOString(),
            };

            // Update status if provided
            if (newStatus !== undefined) {
                updates.status = newStatus;
            }

            // Update the task atomically
            const { error } = await supabaseAdmin
                .from('tasks')
                .update(updates)
                .eq('id', taskId)
                .eq('user_id', auth.userId);

            if (error) {
                throw new Error(`Database error: ${error.message}`);
            }
        });

        return { success: true, data: undefined };
    } catch (error) {
        console.error('reorderTasks error:', error);

        // Check for specific error messages
        const errorMessage = error instanceof Error ? error.message : '';
        if (errorMessage.includes('Unauthorized')) {
            return { success: false, error: errorMessage };
        }
        if (errorMessage.includes('not found')) {
            return { success: false, error: 'Task not found.' };
        }

        return {
            success: false,
            error: 'Failed to reorder task. Please try again.',
        };
    }
}

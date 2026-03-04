import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask } from '@/lib/actions/tasks';
import { Task, TaskFormData } from '@/lib/types/database';

/**
 * Custom hook for creating tasks with optimistic updates
 * 
 * Uses TanStack Query mutations to create tasks with:
 * - Optimistic UI updates (instant feedback)
 * - Automatic cache rollback on error
 * - Cache invalidation on success
 * 
 * @param userId - The authenticated user's ID for cache management
 * @returns Mutation object with mutate, mutateAsync, and status
 * 
 * @example
 * const createTaskMutation = useCreateTaskMutation(userId);
 * 
 * const handleCreate = async (data: TaskFormData) => {
 *   try {
 *     await createTaskMutation.mutateAsync(data);
 *     toast.success('Task created');
 *   } catch (error) {
 *     toast.error('Failed to create task');
 *   }
 * };
 */
export function useCreateTaskMutation(userId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: TaskFormData) => {
            const result = await createTask(data);
            if (!result.success) {
                throw new Error(result.error);
            }
            return result.data;
        },
        onMutate: async (newTaskData) => {
            // Cancel any outgoing refetches to avoid overwriting optimistic update
            await queryClient.cancelQueries({ queryKey: ['tasks', userId] });

            // Snapshot the previous value for rollback
            const previousTasks = queryClient.getQueryData<Task[]>(['tasks', userId]);

            // Optimistically update the cache with the new task
            queryClient.setQueryData<Task[]>(['tasks', userId], (old = []) => {
                // Create optimistic task with temporary ID
                const optimisticTask: Task = {
                    id: `temp-${crypto.randomUUID()}`, // Temporary ID
                    userId,
                    title: newTaskData.title,
                    description: newTaskData.description || null,
                    status: newTaskData.status || 'todo',
                    position: old.length > 0 ? Math.max(...old.map((t) => t.position)) + 1000 : 1000,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };

                return [...old, optimisticTask];
            });

            // Return context with previous value for rollback
            return { previousTasks };
        },
        onError: (err, newTaskData, context) => {
            // Rollback to previous state on error
            if (context?.previousTasks) {
                queryClient.setQueryData(['tasks', userId], context.previousTasks);
            }
        },
        onSettled: () => {
            // Refetch tasks after mutation completes (success or error)
            // This ensures the cache is in sync with the server
            queryClient.invalidateQueries({ queryKey: ['tasks', userId] });
        },
    });
}

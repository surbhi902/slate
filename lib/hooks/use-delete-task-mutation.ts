import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteTask } from '@/lib/actions/tasks';
import { Task } from '@/lib/types/database';

/**
 * Custom hook for deleting tasks with optimistic updates
 * 
 * Uses TanStack Query mutations to delete tasks with:
 * - Optimistic UI updates (instant removal)
 * - Automatic cache rollback on error
 * - Cache invalidation on success
 * 
 * @param userId - The authenticated user's ID for cache management
 * @returns Mutation object with mutate, mutateAsync, and status
 * 
 * @example
 * const deleteTaskMutation = useDeleteTaskMutation(userId);
 * 
 * const handleDelete = async (taskId: string) => {
 *   try {
 *     await deleteTaskMutation.mutateAsync(taskId);
 *     toast.success('Task deleted');
 *   } catch (error) {
 *     toast.error('Failed to delete task');
 *   }
 * };
 */
export function useDeleteTaskMutation(userId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (taskId: string) => {
            const result = await deleteTask(taskId);
            if (!result.success) {
                throw new Error(result.error);
            }
        },
        onMutate: async (taskId) => {
            // Cancel any outgoing refetches
            await queryClient.cancelQueries({ queryKey: ['tasks', userId] });

            // Snapshot the previous value
            const previousTasks = queryClient.getQueryData<Task[]>(['tasks', userId]);

            // Optimistically remove the task from cache
            queryClient.setQueryData<Task[]>(['tasks', userId], (old = []) =>
                old.filter((task) => task.id !== taskId)
            );

            // Return context for rollback
            return { previousTasks };
        },
        onError: (err, taskId, context) => {
            // Rollback on error
            if (context?.previousTasks) {
                queryClient.setQueryData(['tasks', userId], context.previousTasks);
            }
        },
        onSettled: () => {
            // Refetch to ensure cache is in sync with server
            queryClient.invalidateQueries({ queryKey: ['tasks', userId] });
        },
    });
}

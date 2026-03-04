import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTask } from '@/lib/actions/tasks';
import { Task, TaskFormData } from '@/lib/types/database';

/**
 * Custom hook for updating tasks with optimistic updates
 * 
 * Uses TanStack Query mutations to update tasks with:
 * - Optimistic UI updates (instant feedback)
 * - Automatic cache rollback on error
 * - Cache invalidation on success
 * 
 * @param userId - The authenticated user's ID for cache management
 * @returns Mutation object with mutate, mutateAsync, and status
 * 
 * @example
 * const updateTaskMutation = useUpdateTaskMutation(userId);
 * 
 * const handleUpdate = async (taskId: string, updates: Partial<TaskFormData>) => {
 *   try {
 *     await updateTaskMutation.mutateAsync({ taskId, updates });
 *     toast.success('Task updated');
 *   } catch (error) {
 *     toast.error('Failed to update task');
 *   }
 * };
 */
export function useUpdateTaskMutation(userId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            taskId,
            updates,
        }: {
            taskId: string;
            updates: Partial<TaskFormData>;
        }) => {
            const result = await updateTask(taskId, updates);
            if (!result.success) {
                throw new Error(result.error);
            }
            return result.data;
        },
        onMutate: async ({ taskId, updates }) => {
            // Cancel any outgoing refetches
            await queryClient.cancelQueries({ queryKey: ['tasks', userId] });

            // Snapshot the previous value
            const previousTasks = queryClient.getQueryData<Task[]>(['tasks', userId]);

            // Optimistically update the cache
            queryClient.setQueryData<Task[]>(['tasks', userId], (old = []) =>
                old.map((task) =>
                    task.id === taskId
                        ? {
                            ...task,
                            ...(updates.title !== undefined && { title: updates.title }),
                            ...(updates.description !== undefined && {
                                description: updates.description || null,
                            }),
                            ...(updates.status !== undefined && { status: updates.status }),
                            updatedAt: new Date(),
                        }
                        : task
                )
            );

            // Return context for rollback
            return { previousTasks };
        },
        onError: (err, variables, context) => {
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

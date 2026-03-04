import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reorderTasks } from '@/lib/actions/tasks';
import { Task, TaskStatus } from '@/lib/types/database';

/**
 * Custom hook for reordering tasks with optimistic updates
 * 
 * Uses TanStack Query mutations to reorder tasks with:
 * - Optimistic UI updates (instant reordering)
 * - Automatic cache rollback on error
 * - Cache invalidation on success
 * - Support for changing status during reorder (drag between columns)
 * 
 * @param userId - The authenticated user's ID for cache management
 * @returns Mutation object with mutate, mutateAsync, and status
 * 
 * @example
 * const reorderTaskMutation = useReorderTaskMutation(userId);
 * 
 * const handleReorder = async (taskId: string, newPosition: number, newStatus?: TaskStatus) => {
 *   try {
 *     await reorderTaskMutation.mutateAsync({ taskId, newPosition, newStatus });
 *     toast.success('Task reordered');
 *   } catch (error) {
 *     toast.error('Failed to reorder task');
 *   }
 * };
 */
export function useReorderTaskMutation(userId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            taskId,
            newPosition,
            newStatus,
        }: {
            taskId: string;
            newPosition: number;
            newStatus?: TaskStatus;
        }) => {
            const result = await reorderTasks(taskId, newPosition, newStatus);
            if (!result.success) {
                throw new Error(result.error);
            }
        },
        onMutate: async ({ taskId, newPosition, newStatus }) => {
            // Cancel any outgoing refetches
            await queryClient.cancelQueries({ queryKey: ['tasks', userId] });

            // Snapshot the previous value
            const previousTasks = queryClient.getQueryData<Task[]>(['tasks', userId]);

            // Optimistically update the cache
            queryClient.setQueryData<Task[]>(['tasks', userId], (old = []) => {
                const taskIndex = old.findIndex((t) => t.id === taskId);
                if (taskIndex === -1) return old;

                // Get the task to update
                const task = old[taskIndex];
                if (!task) return old;

                // Create updated task with new position and optionally new status
                const updatedTask: Task = {
                    id: task.id,
                    userId: task.userId,
                    title: task.title,
                    description: task.description,
                    status: newStatus || task.status,
                    position: newPosition,
                    createdAt: task.createdAt,
                    updatedAt: new Date(),
                };

                // Create new array with updated task
                const newTasks = [...old];
                newTasks[taskIndex] = updatedTask;

                // Re-sort by position to maintain order
                return newTasks.sort((a, b) => a.position - b.position);
            });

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

import { useQuery } from '@tanstack/react-query';
import { getTasks } from '@/lib/actions/tasks';
import { Task } from '@/lib/types/database';

/**
 * Custom hook for fetching tasks
 * 
 * Uses TanStack Query to fetch tasks with automatic caching,
 * loading states, and error handling.
 * 
 * @param userId - The authenticated user's ID
 * @returns Query result with tasks data, loading state, and error
 * 
 * @example
 * const { data: tasks, isLoading, error } = useTasksQuery(userId);
 * 
 * if (isLoading) return <div>Loading...</div>;
 * if (error) return <div>Error: {error.message}</div>;
 * return <TaskList tasks={tasks} />;
 */
export function useTasksQuery(userId: string) {
    return useQuery<Task[], Error>({
        queryKey: ['tasks', userId],
        queryFn: async () => {
            const result = await getTasks();
            if (!result.success) {
                throw new Error(result.error);
            }
            return result.data;
        },
        enabled: !!userId, // Only run query if userId is provided
    });
}

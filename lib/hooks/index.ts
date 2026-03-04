/**
 * TanStack Query hooks for task management
 * 
 * These hooks provide a consistent interface for data fetching and mutations
 * with built-in optimistic updates, caching, and error handling.
 */

export { useTasksQuery } from './use-tasks-query';
export { useCreateTaskMutation } from './use-create-task-mutation';
export { useUpdateTaskMutation } from './use-update-task-mutation';
export { useDeleteTaskMutation } from './use-delete-task-mutation';
export { useReorderTaskMutation } from './use-reorder-task-mutation';

/**
 * Database types and models for the Slate task manager application
 * 
 * These types match the database schema and provide type safety
 * throughout the application.
 */

/**
 * Task status enum
 * Represents the three possible states of a task
 */
export type TaskStatus = 'todo' | 'in-progress' | 'done';

/**
 * User entity
 * Represents a user account in the system
 */
export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Task entity
 * Represents a task in the system
 */
export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Task form data
 * Used for creating and updating tasks
 */
export interface TaskFormData {
  title: string;
  description?: string;
  status?: TaskStatus;
}

/**
 * Result type for operations
 * Provides a consistent way to handle success and error states
 */
export type Result<T> =
  | { success: true; data: T }
  | { success: false; error: string; details?: Record<string, string> };

/**
 * Validation result
 * Used for input validation
 */
export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Database row types (as returned from Supabase)
 * These use snake_case to match the database schema
 */
export interface UserRow {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  position: number;
  created_at: string;
  updated_at: string;
}

/**
 * Helper functions to convert between database rows and application models
 */

export function userRowToUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    image: row.image,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

function decodeHtmlEntities(text: string | null): string | null {
  if (!text) return text;
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/ig, '/');
}

export function taskRowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    userId: row.user_id,
    title: decodeHtmlEntities(row.title) as string,
    description: decodeHtmlEntities(row.description),
    status: row.status,
    position: row.position,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

/**
 * Validation constraints
 * These match the database constraints
 */
export const VALIDATION_CONSTRAINTS = {
  TITLE_MIN_LENGTH: 1,
  TITLE_MAX_LENGTH: 200,
  DESCRIPTION_MAX_LENGTH: 2000,
  VALID_STATUSES: ['todo', 'in-progress', 'done'] as const,
} as const;

-- Rollback script for 001_initial_schema.sql
-- Use this to undo the initial schema migration if needed

-- Drop triggers
DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
DROP TRIGGER IF EXISTS update_users_updated_at ON users;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies on tasks table
DROP POLICY IF EXISTS "Users can delete own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can insert own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can view own tasks" ON tasks;

-- Drop RLS policies on users table
DROP POLICY IF EXISTS "Users can read own data" ON users;

-- Drop indexes
DROP INDEX IF EXISTS idx_tasks_user_status_position;

-- Drop tables (CASCADE will drop foreign key constraints)
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Note: We don't drop the UUID extension as it might be used by other tables
-- If you need to drop it, uncomment the following line:
-- DROP EXTENSION IF EXISTS "uuid-ossp";

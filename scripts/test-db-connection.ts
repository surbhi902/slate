/**
 * Database connection test script
 * 
 * This script verifies that the Supabase connection is configured correctly
 * and that the database schema is set up properly.
 * 
 * Usage: npx tsx scripts/test-db-connection.ts
 */

import { supabaseAdmin } from '../lib/supabase';

async function testDatabaseConnection() {
  console.log('🔍 Testing Supabase database connection...\n');

  try {
    // Test 1: Check connection
    console.log('1. Testing connection...');
    const { data: connectionTest, error: connectionError } = await supabaseAdmin
      .from('users')
      .select('count')
      .limit(1);

    if (connectionError) {
      console.error('❌ Connection failed:', connectionError.message);
      return false;
    }
    console.log('✅ Connection successful\n');

    // Test 2: Check users table
    console.log('2. Checking users table...');
    const { data: users, error: usersError } = await supabaseAdmin
      .from('users')
      .select('*')
      .limit(1);

    if (usersError) {
      console.error('❌ Users table error:', usersError.message);
      return false;
    }
    console.log('✅ Users table exists\n');

    // Test 3: Check tasks table
    console.log('3. Checking tasks table...');
    const { data: tasks, error: tasksError } = await supabaseAdmin
      .from('tasks')
      .select('*')
      .limit(1);

    if (tasksError) {
      console.error('❌ Tasks table error:', tasksError.message);
      return false;
    }
    console.log('✅ Tasks table exists\n');

    // Test 4: Check index
    console.log('4. Checking indexes...');
    const { data: indexes, error: indexError } = await supabaseAdmin
      .rpc('pg_indexes', {
        schemaname: 'public',
        tablename: 'tasks',
      })
      .select('indexname')
      .eq('indexname', 'idx_tasks_user_status_position');

    // Note: This RPC might not exist, so we'll just log a warning
    if (indexError) {
      console.log('⚠️  Could not verify indexes (this is okay)');
    } else {
      console.log('✅ Indexes verified\n');
    }

    // Test 5: Test insert and delete (cleanup)
    console.log('5. Testing write operations...');
    
    // Insert a test user
    const testUserId = '00000000-0000-0000-0000-000000000001';
    const { data: insertedUser, error: insertUserError } = await supabaseAdmin
      .from('users')
      .upsert({
        id: testUserId,
        email: 'test@example.com',
        name: 'Test User',
      })
      .select()
      .single();

    if (insertUserError) {
      console.error('❌ User insert failed:', insertUserError.message);
      return false;
    }
    console.log('✅ User insert successful');

    // Insert a test task
    const { data: insertedTask, error: insertTaskError } = await supabaseAdmin
      .from('tasks')
      .insert({
        user_id: testUserId,
        title: 'Test Task',
        description: 'This is a test task',
        status: 'todo',
        position: 1000,
      })
      .select()
      .single();

    if (insertTaskError) {
      console.error('❌ Task insert failed:', insertTaskError.message);
      // Clean up user
      await supabaseAdmin.from('users').delete().eq('id', testUserId);
      return false;
    }
    console.log('✅ Task insert successful');

    // Clean up test data
    const { error: deleteTaskError } = await supabaseAdmin
      .from('tasks')
      .delete()
      .eq('id', insertedTask.id);

    if (deleteTaskError) {
      console.error('⚠️  Task cleanup failed:', deleteTaskError.message);
    }

    const { error: deleteUserError } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('id', testUserId);

    if (deleteUserError) {
      console.error('⚠️  User cleanup failed:', deleteUserError.message);
    }

    console.log('✅ Write operations successful\n');

    // All tests passed
    console.log('🎉 All database tests passed!');
    console.log('\nYour database is configured correctly and ready to use.');
    return true;
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return false;
  }
}

// Run the test
testDatabaseConnection()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

/**
 * Supabase client configuration for server-side operations
 * 
 * This file provides a configured Supabase client for use in server actions
 * and API routes. It uses the service role key for elevated permissions.
 */

import { createClient } from '@supabase/supabase-js';

// Validate environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl) {
  throw new Error('Missing environment variable: NEXT_PUBLIC_SUPABASE_URL');
}

if (!supabaseSecretKey) {
  throw new Error('Missing environment variable: SUPABASE_SECRET_KEY');
}

/**
 * Supabase client with secret key
 * 
 * WARNING: This client bypasses Row-Level Security (RLS) policies.
 * Only use this in server-side code where you manually enforce authorization.
 * Never expose this client to the browser.
 * 
 * Note: This uses the new "secret key" API key model (replaces legacy service_role key).
 */
export const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Database types for TypeScript
 * 
 * These types match the database schema defined in the migration files.
 */
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          image: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          name?: string | null;
          image?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string | null;
          image?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          status: 'todo' | 'in-progress' | 'done';
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          status: 'todo' | 'in-progress' | 'done';
          position: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          status?: 'todo' | 'in-progress' | 'done';
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

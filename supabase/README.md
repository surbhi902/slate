# Supabase Database

This directory contains database migrations and setup documentation for the Slate task manager application.

## Quick Start

1. **Create a Supabase project**: Follow the instructions in [SETUP.md](./SETUP.md)
2. **Configure environment variables**: Add your Supabase credentials to `.env.local`
3. **Run migrations**: Execute the SQL migration files in order

⚠️ **Important**: Supabase has migrated to a new API key model. Use `publishable` and `secret` keys instead of legacy `anon`/`service_role` keys. See [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) for details.

## Directory Structure

```
supabase/
├── README.md                    # This file
├── SETUP.md                     # Detailed setup instructions
└── migrations/
    └── 001_initial_schema.sql   # Initial database schema
```

## Migrations

Migrations are numbered sequentially and should be run in order:

1. **001_initial_schema.sql**: Creates the initial database schema
   - Creates `users` table
   - Creates `tasks` table
   - Sets up Row-Level Security (RLS) policies
   - Creates indexes for performance
   - Sets up automatic timestamp updates

## Database Schema

### Tables

- **users**: Stores user account information
- **tasks**: Stores task data with user association

### Security

- Row-Level Security (RLS) is enabled on all tables
- Users can only access their own data
- Policies enforce data isolation at the database level

### Performance

- Composite index on `tasks(user_id, status, position)` for efficient querying
- Automatic timestamp updates via triggers

## Environment Variables

Required environment variables (add to `.env.local`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
SUPABASE_SECRET_KEY=sb_secret_xxx
```

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Setup Guide](./SETUP.md)
- [Environment Variables Guide](./ENV_VARIABLES.md)
- [Migration Guide (Legacy to New Keys)](./MIGRATION_GUIDE.md)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

# Slate - Task Manager Application

A high-performance, accessible task management application built with Next.js 16, TypeScript 5, and modern web technologies.

## Features

- 🔐 **Google OAuth Authentication** - Secure sign-in with NextAuth.js
- ✅ **Task Management** - Create, edit, delete, and organize tasks
- 🎯 **Drag-and-Drop** - Intuitive task reordering with visual feedback
- 📊 **Status Workflow** - Three-column board (Todo, In Progress, Done)
- ⚡ **Optimistic Updates** - Instant UI feedback (<100ms response time)
- 📱 **Responsive Design** - Works seamlessly on mobile, tablet, and desktop
- ♿ **Accessibility** - WCAG 2.1 AA compliant with full keyboard navigation
- 🎨 **Theme Support** - Automatic light/dark mode based on system preference
- 🔒 **Data Security** - Row-level security with Supabase
- 🚀 **Performance Optimized** - Code splitting, virtual scrolling, and React Server Components

## Technology Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript 5 (strict mode)
- **UI Library:** React 19 with Server Components
- **Styling:** Tailwind CSS + shadcn/ui
- **Authentication:** NextAuth.js v5 with Google Provider
- **Database:** Supabase (PostgreSQL with Row-Level Security)
- **Drag-and-Drop:** @dnd-kit/core
- **State Management:** @tanstack/react-query
- **Testing:** Vitest + React Testing Library + fast-check

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Google OAuth credentials

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd slate
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
# NextAuth.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>

# Google OAuth Provider
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
SUPABASE_SECRET_KEY=<your-secret-key>
```

4. Set up the database:
```bash
# Follow instructions in supabase/SETUP.md
# Run migrations in supabase/migrations/
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Documentation

- [Deployment Readiness Report](DEPLOYMENT_READINESS.md) - Complete deployment guide and status
- [Authentication Setup](docs/AUTHENTICATION_SETUP.md) - Google OAuth configuration
- [Database Setup](docs/DATABASE_SETUP.md) - Supabase setup and migrations
- [Accessibility Implementation](docs/ACCESSIBILITY_IMPLEMENTATION.md) - Accessibility features
- [Performance Verification](docs/PERFORMANCE_VERIFICATION.md) - Performance optimizations
- [Supabase Setup](supabase/SETUP.md) - Detailed Supabase configuration

## Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with coverage:
```bash
npm run test:coverage
```

### Test Results
- **Test Pass Rate:** 98.7% (75/76 tests passing)
- **Coverage:** Unit tests, property-based tests, and integration tests
- **Frameworks:** Vitest, React Testing Library, fast-check

## Project Structure

```
app/                    # Next.js App Router pages
├── api/               # API routes (NextAuth)
├── dashboard/         # Dashboard page and layouts
├── layout.tsx         # Root layout
├── page.tsx           # Landing page
└── providers.tsx      # React Query and Theme providers

components/            # React components
├── ui/               # shadcn/ui components
├── task-board.tsx    # Main task board
├── status-column.tsx # Status column with drag-and-drop
├── task-card.tsx     # Individual task card
└── ...               # Other components

lib/                   # Utilities and business logic
├── actions/          # Server actions (CRUD operations)
├── hooks/            # TanStack Query hooks
├── types/            # TypeScript types
├── auth.ts           # NextAuth configuration
├── supabase.ts       # Supabase client
└── utils.ts          # Utility functions

supabase/             # Database configuration
├── migrations/       # SQL migration files
└── SETUP.md         # Setup instructions
```

## Key Features Implementation

### Authentication
- Google OAuth integration via NextAuth.js v5
- Session persistence across browser refreshes
- Protected routes with middleware

### Task Management
- Create, read, update, delete (CRUD) operations
- Input validation (title: 1-200 chars, description: 0-2000 chars)
- Automatic data persistence with retry logic

### Drag-and-Drop
- @dnd-kit for smooth drag-and-drop interactions
- Visual feedback during drag operations
- Support for both mouse and touch inputs
- Keyboard alternatives for accessibility

### Performance
- Code splitting with dynamic imports
- Optimistic updates for instant UI feedback
- Virtual scrolling for large task lists (>50 items)
- React Server Components for faster initial load

### Accessibility
- Full keyboard navigation (Tab, Enter, Space, Arrow keys)
- ARIA labels and live regions for screen readers
- Focus indicators on all interactive elements
- Color contrast ratios ≥4.5:1

### Security
- Row-Level Security (RLS) in Supabase
- Authentication token validation
- Input sanitization (XSS prevention)
- CSRF protection via NextAuth.js

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

See [DEPLOYMENT_READINESS.md](DEPLOYMENT_READINESS.md) for detailed deployment instructions.

### Environment Variables for Production

Ensure all environment variables are set in your deployment platform:
- `NEXTAUTH_URL` - Your production domain
- `NEXTAUTH_SECRET` - Generate with `openssl rand -base64 32`
- `GOOGLE_CLIENT_ID` - Production Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Production Google OAuth client secret
- `NEXT_PUBLIC_SUPABASE_URL` - Production Supabase URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` - Production publishable key
- `SUPABASE_SECRET_KEY` - Production secret key

## Contributing

This project follows strict TypeScript and Next.js best practices:
- TypeScript strict mode enabled
- ESLint configuration for code quality
- Comprehensive test coverage required
- Accessibility compliance (WCAG 2.1 AA)

## License

[Your License Here]

## Support

For issues and questions, please refer to the documentation in the `docs/` directory or open an issue on GitHub.

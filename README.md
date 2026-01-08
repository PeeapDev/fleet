# Fleet Management System

A production-grade fleet management system for bus operations. Built with Next.js 14, Supabase, and TypeScript.

## Features

- **Dashboard** - Overview of fleet statistics, assignments, and maintenance
- **Bus Management** - Track and manage your entire bus fleet
- **Driver Management** - Manage driver profiles, licenses, and assignments
- **Route Management** - Create and manage bus routes with stops
- **Assignment Scheduling** - Assign drivers to buses and routes
- **Maintenance Tracking** - Track service history and schedule maintenance
- **Live GPS Tracking** - Real-time bus location tracking on maps
- **Analytics** - Fleet performance metrics and reporting
- **Multi-role Access** - Admin, dispatcher, driver, and mechanic roles

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Styling:** Tailwind CSS
- **State Management:** TanStack React Query, Zustand
- **Forms:** React Hook Form + Zod validation
- **Maps:** Leaflet / React Leaflet
- **Charts:** Recharts

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone https://github.com/PeeapDev/fleet.git
cd fleet
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Configure your `.env.local` with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

5. Set up the database:
   - Go to your Supabase project
   - Run the SQL from `supabase/schema.sql` in the SQL Editor
   - (Optional) Run `supabase/seed.sql` for demo data

6. Start the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000)

### Demo Accounts

The application includes demo accounts for testing:

| Role       | Email              | Password   |
|------------|-------------------|------------|
| Admin      | admin@fleet.demo  | admin123   |
| Dispatcher | dispatch@fleet.demo | dispatch123 |
| Driver     | driver@fleet.demo | driver123  |
| Mechanic   | mechanic@fleet.demo | mechanic123 |

## Project Structure

```
fleet/
├── src/
│   ├── app/                 # Next.js app router pages
│   │   ├── (auth)/         # Authentication pages
│   │   ├── (dashboard)/    # Protected dashboard pages
│   │   └── api/            # API routes
│   ├── components/         # React components
│   │   ├── layout/        # Layout components (header, sidebar)
│   │   └── ui/            # Reusable UI components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utilities and configurations
│   │   └── supabase/      # Supabase client setup
│   ├── stores/            # Zustand state stores
│   └── types/             # TypeScript type definitions
├── supabase/              # Database schema and migrations
└── public/                # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## API Endpoints

### Health Check
- `GET /api/health` - Returns system health status

## Security

This application includes:
- Security headers (HSTS, X-Frame-Options, CSP, etc.)
- Row-Level Security (RLS) on all database tables
- JWT-based authentication via Supabase
- Environment variable validation
- Input validation with Zod schemas

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is private and proprietary.

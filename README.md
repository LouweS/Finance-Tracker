# Finance Tracker

A modern, production-ready Personal Finance Tracker web application built with Next.js 15, React 19, TypeScript, and Supabase. Features real-time updates, beautiful UI, and comprehensive financial management tools.

## Features

- **Dashboard** - Overview of balance, income, expenses, savings, and interactive charts
- **Transaction Management** - Full CRUD operations for income and expenses
- **Budget Planner** - Set monthly spending limits per category with progress tracking
- **Financial Goals** - Create and track savings goals with deadlines
- **Recurring Transactions** - Automate regular income and expenses
- **Reports & Analytics** - Monthly/yearly reports with CSV and PDF export
- **Real-time Updates** - Live data sync using Supabase Realtime
- **Dark Mode** - Light, dark, and system theme support
- **Responsive Design** - Fully optimized for desktop, tablet, and mobile

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Lucide Icons, Framer Motion
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **Charts**: Recharts
- **Forms**: React Hook Form, Zod Validation
- **Data Tables**: TanStack Table
- **Export**: jsPDF, jspdf-autotable

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase account (free tier works)

### 1. Clone and Install

```bash
git clone <repository-url>
cd finance-tracker
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API and copy your URL and anon key
3. Run the SQL schema in the Supabase SQL Editor:
   - Open `supabase/schema.sql` 
   - Copy and execute the entire contents in Supabase SQL Editor

### 3. Configure Environment

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Enable Realtime (Optional but Recommended)

In Supabase Dashboard:
1. Go to Database > Replication
2. Enable replication for tables: `transactions`, `budgets`, `goals`

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Dashboard pages
│   ├── actions/           # Server Actions
│   └── auth/              # Auth callback routes
├── components/            # Reusable components
│   ├── layout/            # Layout components (sidebar, header, nav)
│   ├── providers/         # Context providers
│   └── ui/                # UI primitives (shadcn/ui)
├── features/              # Feature-based components
│   ├── auth/              # Login, register, forgot password forms
│   ├── budgets/           # Budget planner
│   ├── dashboard/         # Dashboard cards and charts
│   ├── goals/             # Financial goals
│   ├── profile/           # Profile settings
│   ├── recurring/         # Recurring transactions
│   ├── reports/           # Reports and analytics
│   └── transactions/      # Transaction management
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and configurations
│   ├── constants/         # App constants (categories, currencies)
│   ├── supabase/          # Supabase client configuration
│   └── validations/       # Zod schemas
├── types/                 # TypeScript type definitions
└── utils/                 # Utility functions
```

## Database Schema

The application uses the following tables:

- `profiles` - User profile data (auto-created on signup)
- `transactions` - Income and expense records
- `budgets` - Monthly budget limits per category
- `goals` - Financial savings goals
- `recurring_transactions` - Recurring transaction templates

All tables have Row Level Security (RLS) enabled for data isolation.

## Features Overview

### Authentication
- Email/password registration with email verification
- Login with session persistence
- Password reset via email
- Protected routes with middleware

### Dashboard
- Current balance, total income/expenses
- Monthly savings and savings rate
- Income vs expenses chart
- Spending by category pie chart
- Expense and income trend lines
- Recent transactions table

### Transactions
- Add income or expense with categories
- Edit and delete transactions
- Filter by type, category, date range, amount
- Search by description
- Sort by date or amount
- Pagination with 10 items per page

### Budgets
- Set monthly spending limits per category
- Real-time spending tracking
- Visual progress bars
- Over-budget warnings

### Goals
- Create savings goals with target amounts
- Track progress with visual indicators
- Add funds to goals
- Set optional deadlines

### Reports
- Monthly and yearly summaries
- Category spending breakdown
- Highest income/expense tracking
- Average daily spending
- Export to CSV or PDF

### Profile
- Update name, currency, theme
- Change password
- Delete account
- Seed demo data for testing

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` (your production URL)
4. Deploy

### Production Checklist

- [ ] Set up Supabase project
- [ ] Run database schema
- [ ] Enable RLS policies
- [ ] Enable Realtime replication
- [ ] Configure email templates in Supabase
- [ ] Set up production environment variables
- [ ] Update email redirect URLs in Supabase Auth settings

## License

MIT License - feel free to use for personal or commercial projects.

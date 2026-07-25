# 💰 Finance Tracker

A modern, production-ready **Personal Finance Tracker** web application built with Next.js 15, React 19, TypeScript, Tailwind CSS, and Supabase. Features real-time updates, beautiful UI, and comprehensive financial management tools.

![Finance Tracker](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=for-the-badge&logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase)

---

## 🚀 Quick Start (Demo Mode - No Supabase Required)

Want to test the app immediately without setting up Supabase?

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/finance-tracker.git
cd finance-tracker

# 2. Install dependencies
npm install

# 3. Run development server
npm run dev

# 4. Open http://localhost:3000 and login with:
#    Email: demo
#    Password: demo123
```

That's it! The app will work with demo data automatically.

---

## ✨ Features

### 📊 Dashboard
- **Real-time financial overview** - Balance, income, expenses, savings
- **Interactive charts** - Monthly income vs expenses, spending by category
- **Trend analysis** - Expense and income trends over time
- **Quick actions** - Add income/expense with one click

### 💳 Transaction Management
- **Full CRUD operations** - Create, read, update, delete transactions
- **Smart categorization** - Pre-defined categories for income and expenses
- **Advanced filtering** - Filter by type, category, date range, amount
- **Search** - Real-time search across all transactions
- **Responsive table** - Works perfectly on desktop and mobile

### 💵 Budget Planner
- **Monthly budgets** - Set spending limits per category
- **Visual progress** - Progress bars showing budget usage
- **Over-budget warnings** - Get notified when you exceed limits
- **Real-time tracking** - See spending update instantly

### 🎯 Financial Goals
- **Create savings goals** - Track progress toward targets
- **Add funds** - Incrementally save toward your goals
- **Deadlines** - Set target completion dates
- **Progress visualization** - See percentage completion

### 🔄 Recurring Transactions
- **Automate regular payments** - Daily, weekly, monthly, yearly
- **Auto-generate transactions** - Never forget a recurring payment
- **Pause/resume** - Control when transactions are generated

### 📈 Reports & Analytics
- **Monthly/Yearly reports** - Comprehensive financial summaries
- **Category breakdown** - See where your money goes
- **Key metrics** - Highest income/expense, average daily spending
- **Export options** - Download as CSV or PDF

### 🔐 Authentication
- **Secure login** - Email/password with Supabase Auth
- **Email verification** - Confirm your email address
- **Password reset** - Forgot password functionality
- **Protected routes** - Secure access to all features

### 🌓 User Experience
- **Dark mode** - Light, dark, and system theme support
- **Responsive design** - Works on desktop, tablet, and mobile
- **Real-time updates** - Changes reflect instantly via Supabase Realtime
- **Toast notifications** - Feedback for all actions
- **Smooth animations** - Powered by Framer Motion

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 15 (App Router) |
| **UI** | React 19, TypeScript, Tailwind CSS |
| **Components** | shadcn/ui, Lucide Icons |
| **Animations** | Framer Motion |
| **Backend** | Supabase (PostgreSQL, Auth, Realtime) |
| **Charts** | Recharts |
| **Forms** | React Hook Form, Zod Validation |
| **Data Tables** | TanStack Table |
| **Export** | jsPDF, jspdf-autotable |
| **Toasts** | Sonner |

---

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (free tier works)

### Full Setup with Supabase

1. **Clone and install**
   ```bash
   git clone https://github.com/YOUR_USERNAME/finance-tracker.git
   cd finance-tracker
   npm install
   ```

2. **Set up Supabase**
   - Create a project at [supabase.com](https://supabase.com)
   - Go to Settings → API and copy your URL and anon key
   - Run the SQL schema in Supabase SQL Editor (see `supabase/schema.sql`)

3. **Configure environment**
   ```env
   # Create .env.local file
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Run the app**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 🗄️ Database Schema

The application uses the following tables:

```
profiles          - User profile data
transactions      - Income and expense records
budgets           - Monthly budget limits
goals             - Financial savings goals
recurring_transactions - Recurring transaction templates
```

All tables have **Row Level Security (RLS)** enabled for data isolation.

See `supabase/schema.sql` for the complete schema.

---

## 🎨 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Dashboard pages
│   ├── actions/           # Server Actions
│   └── auth/              # Auth callback routes
├── components/            # Reusable components
│   ├── layout/            # Sidebar, header, navigation
│   ├── providers/         # Context providers
│   └── ui/                # UI components (shadcn/ui)
├── features/              # Feature-based components
│   ├── auth/              # Login, register forms
│   ├── budgets/           # Budget planner
│   ├── dashboard/         # Dashboard widgets
│   ├── goals/             # Financial goals
│   ├── profile/           # User profile
│   ├── recurring/         # Recurring transactions
│   ├── reports/           # Reports & analytics
│   └── transactions/      # Transaction management
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and configurations
│   ├── auth/              # Demo authentication
│   ├── constants/         # App constants
│   ├── supabase/          # Supabase client
│   └── validations/       # Zod schemas
├── types/                 # TypeScript definitions
└── utils/                 # Helper functions
```

---

## 🔧 Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run start     # Start production server
npm run lint      # Run ESLint
```

---

## 📱 Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Transactions
![Transactions](screenshots/transactions.png)

### Budgets
![Budgets](screenshots/budgets.png)

### Reports
![Reports](screenshots/reports.png)

---

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL`
4. Deploy! 🎉

### Production Checklist

- [ ] Set up Supabase project
- [ ] Run database schema
- [ ] Enable RLS policies
- [ ] Enable Realtime replication
- [ ] Configure email templates
- [ ] Set environment variables
- [ ] Update email redirect URLs

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

MIT License - feel free to use for personal or commercial projects.

---

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for beautiful components
- [Supabase](https://supabase.com/) for backend infrastructure
- [Recharts](https://recharts.org/) for charts
- [Framer Motion](https://www.framer.com/motion/) for animations

---

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

**Made with ❤️ by [Your Name]**

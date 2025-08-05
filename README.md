# Company Expense Tracker

A modern web application for tracking company expenses with split-wise functionality. Built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Features

- **User Authentication**: Secure email/password authentication with Supabase
- **Add Expenses**: Add expenses with details including who paid, reason, date, and amount
- **Monthly Summary**: View detailed monthly summaries with balances
- **Split-wise Logic**: Automatically calculate balances between Thrisha, Rinshad, and Ameen
- **Company Expenses**: Separate tracking for company-paid expenses
- **Modern UI**: Clean, responsive design with Tailwind CSS
- **Real-time Updates**: Instant updates when expenses are added

## Tech Stack

- **Frontend**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **Authentication**: Supabase Auth
- **Database**: Supabase PostgreSQL
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd expense-tracker
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 3. Set up Database

1. Go to your Supabase dashboard
2. Navigate to SQL Editor
3. Run the following SQL to create the expenses table:

```sql
-- Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  paid_by TEXT NOT NULL CHECK (paid_by IN ('Thrisha', 'Rinshad', 'Ameen', 'Company')),
  reason TEXT NOT NULL,
  date DATE NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own expenses" ON expenses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own expenses" ON expenses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expenses" ON expenses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expenses" ON expenses
  FOR DELETE USING (auth.uid() = user_id);
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### 5. Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your environment variables in Vercel dashboard
4. Deploy!

## Usage

### Adding Expenses

1. Sign in with your email and password
2. Navigate to "Add Expense" tab
3. Fill in the details:
   - **Paid By**: Select from Thrisha, Rinshad, Ameen, or Company
   - **Date**: Choose the expense date
   - **Reason**: Enter the expense reason
   - **Amount**: Enter the expense amount
4. Click "Add Expense"

### Viewing Monthly Summary

1. Navigate to "Monthly Summary" tab
2. Select the month you want to view
3. View:
   - Total spent for the month
   - Individual vs Company expenses
   - Balance calculations for each person
   - Complete list of expenses

### Balance Logic

- **Individual Expenses**: When someone receives money, it's split equally among all three people
- **Company Expenses**: Not included in individual splits
- **Balance Calculation**: Shows how much each person owes or should receive
- **Positive Balance**: Person owes money to others (red arrow down)
- **Negative Balance**: Person should receive money from others (green arrow up)
- **Currency**: All amounts are displayed in Indian Rupees (₹)

## Project Structure

```
src/
├── app/                    # Next.js app router
├── components/             # React components
│   ├── auth/              # Authentication components
│   ├── expenses/          # Expense-related components
│   └── layout/            # Layout components
├── contexts/              # React contexts
├── lib/                   # Utility functions
└── types/                 # TypeScript type definitions
```

## Environment Variables

- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License

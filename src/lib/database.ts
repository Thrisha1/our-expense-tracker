import { createClientComponentClient } from './supabase'
import { Expense, Person, MonthlySummary, Balance } from '@/types'

// Database schema (to be created in Supabase)
export const createTables = `
-- Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  paid_by TEXT NOT NULL CHECK (paid_by IN ('Thrisha', 'Rinshad', 'Ameen', 'Company')),
  reason TEXT NOT NULL,
  date DATE NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount != 0),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create company balance table
CREATE TABLE IF NOT EXISTS company_balance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  balance DECIMAL(10,2) NOT NULL DEFAULT 0,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create opening balance table
CREATE TABLE IF NOT EXISTS opening_balance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL,
  balance DECIMAL(10,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, year, month)
);

-- Create RLS policies
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_balance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own expenses" ON expenses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own expenses" ON expenses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expenses" ON expenses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expenses" ON expenses
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own company balance" ON company_balance
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own company balance" ON company_balance
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own company balance" ON company_balance
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Opening balance policies
ALTER TABLE opening_balance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own opening balance" ON opening_balance
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own opening balance" ON opening_balance
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own opening balance" ON opening_balance
  FOR INSERT WITH CHECK (auth.uid() = user_id);
`

export const addExpense = async (expense: Omit<Expense, 'id' | 'created_at'>) => {
  const supabase = createClientComponentClient()
  
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      paid_by: expense.paid_by,
      reason: expense.reason,
      date: expense.date,
      amount: expense.amount,
      user_id: expense.user_id
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export const addExpenseAndUpdateBalance = async (expense: Omit<Expense, 'id' | 'created_at'>) => {
  const supabase = createClientComponentClient()
  
  // Add the expense
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      paid_by: expense.paid_by,
      reason: expense.reason,
      date: expense.date,
      amount: expense.amount,
      user_id: expense.user_id
    })
    .select()
    .single()

  if (error) throw error

  // Decrease company balance for all expenses (individual and company)
  if (expense.amount > 0) {
    const currentBalance = await getCompanyBalance(expense.user_id)
    const newBalance = currentBalance - expense.amount
    await updateCompanyBalance(expense.user_id, newBalance)
  }

  return data
}

export const updateExpense = async (id: string, updates: Partial<Omit<Expense, 'id' | 'created_at' | 'user_id'>>) => {
  const supabase = createClientComponentClient()
  
  const { data, error } = await supabase
    .from('expenses')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export const deleteExpense = async (id: string) => {
  const supabase = createClientComponentClient()
  
  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', id)

  if (error) throw error
}



export const getCompanyBalance = async (userId: string) => {
  const supabase = createClientComponentClient()
  
  console.log('getCompanyBalance called for userId:', userId)
  
  const { data, error } = await supabase
    .from('company_balance')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(1)

  if (error) {
    console.error('Error in getCompanyBalance:', error)
    throw error
  }

  const balance = data && data.length > 0 ? data[0].balance : 0
  console.log('getCompanyBalance result:', balance)
  return balance
}

export const updateCompanyBalance = async (userId: string, newBalance: number) => {
  const supabase = createClientComponentClient()
  
  console.log('updateCompanyBalance called:', { userId, newBalance })
  
  // First, try to delete any existing records for this user
  await supabase
    .from('company_balance')
    .delete()
    .eq('user_id', userId)
  
  // Then insert a new record
  const { data, error } = await supabase
    .from('company_balance')
    .insert({
      user_id: userId,
      balance: newBalance,
      updated_at: new Date().toISOString()
    })
    .select()
    .single()

  if (error) {
    console.error('Error in updateCompanyBalance:', error)
    throw error
  }

  console.log('Company balance updated successfully:', data)
  return data
}

export const getOpeningBalance = async (userId: string, year: number, month: number) => {
  const supabase = createClientComponentClient()
  
  const { data, error } = await supabase
    .from('opening_balance')
    .select('*')
    .eq('user_id', userId)
    .eq('year', year)
    .eq('month', month)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
    console.error('Error in getOpeningBalance:', error)
    throw error
  }

  return data ? data.balance : 0
}

export const updateOpeningBalance = async (userId: string, year: number, month: number, balance: number) => {
  const supabase = createClientComponentClient()
  
  // First try to update existing record
  const { data: updateData, error: updateError } = await supabase
    .from('opening_balance')
    .update({
      balance,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId)
    .eq('year', year)
    .eq('month', month)
    .select()
    .single()

  // If update failed (no existing record), insert new one
  if (updateError && updateError.code === 'PGRST116') {
    const { data: insertData, error: insertError } = await supabase
      .from('opening_balance')
      .insert({
        user_id: userId,
        year,
        month,
        balance,
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error in updateOpeningBalance (insert):', insertError)
      throw insertError
    }

    return insertData
  }

  if (updateError) {
    console.error('Error in updateOpeningBalance (update):', updateError)
    throw updateError
  }

  return updateData
}

export const addCompanyIncome = async (userId: string, amount: number, reason: string, date: string) => {
  const supabase = createClientComponentClient()
  
  // Add income to company balance
  const currentBalance = await getCompanyBalance(userId)
  const newBalance = currentBalance + amount
  
  // Update company balance
  await updateCompanyBalance(userId, newBalance)
  
  // Add income record to expenses table
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      paid_by: 'Company',
      reason: `Income: ${reason}`,
      date,
      amount: -amount, // Negative amount for income
      user_id: userId
    })
    .select()
    .single()

  if (error) throw error
  return data
}



export const getExpensesByMonth = async (userId: string, year: number, month: number) => {
  const supabase = createClientComponentClient()
  
  const startDate = `${year}-${month.toString().padStart(2, '0')}-01`
  const endDate = `${year}-${month.toString().padStart(2, '0')}-${new Date(year, month, 0).getDate()}`
  
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: false })

  if (error) throw error
  return data as Expense[]
}

export const calculateMonthlySummary = (expenses: Expense[]): MonthlySummary => {
  const individualExpenses = expenses.filter(e => e.paid_by !== 'Company')
  const companyExpenses = expenses.filter(e => e.paid_by === 'Company')
  
  const totalSpent = expenses.reduce((sum, expense) => sum + Math.abs(expense.amount), 0)
  
  // Calculate company payments to each person
  const companyPayments: Record<Exclude<Person, 'Company'>, number> = {
    Thrisha: 0,
    Rinshad: 0,
    Ameen: 0
  }
  
  // Company expenses with positive amounts are payments to individuals
  companyExpenses.forEach(expense => {
    if (expense.amount > 0) {
      // This is a company payment to someone (we need to determine who)
      // For now, we'll need to add a "paid_to" field or infer from reason
      // For simplicity, let's assume it's split equally if not specified
    }
  })
  
  // Calculate individual expenses (money received by each person)
  individualExpenses.forEach(expense => {
    companyPayments[expense.paid_by as Exclude<Person, 'Company'>] += expense.amount
  })
  
  return {
    month: `${expenses[0]?.date.substring(0, 7) || ''}`,
    total_spent: totalSpent,
    balances: companyPayments, // Now represents company payments to each person
    expenses,
    company_expenses: companyExpenses,
    individual_expenses: individualExpenses
  }
}

export const calculateCompanyBalance = (expenses: Expense[]): number => {
  // Company balance = Sum of all company transactions (positive = expenses, negative = income)
  const companyExpenses = expenses.filter(e => e.paid_by === 'Company')
  
  const balance = companyExpenses.reduce((sum, e) => sum + e.amount, 0)
  
  return balance
}

export const calculateBalances = (summary: MonthlySummary): Balance[] => {
  const balances: Balance[] = []
  
  Object.entries(summary.balances).forEach(([person, amount]) => {
    const balance: Balance = {
      person: person as Exclude<Person, 'Company'>,
      amount,
      to_give: 0, // Not used in new logic
      to_receive: amount // Company payment to this person
    }
    balances.push(balance)
  })
  
  return balances.sort((a, b) => b.amount - a.amount)
} 
export type Person = 'Thrisha' | 'Rinshad' | 'Ameen' | 'Company'

export interface Expense {
  id: string
  paid_by: Person
  reason: string
  date: string
  amount: number
  user_id: string
  created_at: string
}

export interface MonthlySummary {
  month: string
  total_spent: number
  balances: {
    [key in Exclude<Person, 'Company'>]: number
  }
  expenses: Expense[]
  company_expenses: Expense[]
  individual_expenses: Expense[]
}

export interface Balance {
  person: Exclude<Person, 'Company'>
  amount: number
  to_give: number
  to_receive: number
} 
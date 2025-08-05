'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getExpensesByMonth, calculateMonthlySummary, calculateBalances, getCompanyBalance, getOpeningBalance } from '@/lib/database'
import { Expense, type MonthlySummary, type Balance } from '@/types'
import { format } from 'date-fns'
import { Calendar, DollarSign, TrendingUp, TrendingDown, Building, Edit2 } from 'lucide-react'
import EditExpenseModal from './EditExpenseModal'
import { formatCurrency } from '@/lib/utils'

export default function MonthlySummary() {
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [summary, setSummary] = useState<MonthlySummary | null>(null)
  const [balances, setBalances] = useState<Balance[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [companyBalance, setCompanyBalance] = useState(0)
  const [openingBalance, setOpeningBalance] = useState(0)

  const loadExpenses = useCallback(async () => {
    if (!user) return

    setIsLoading(true)
    try {
      const year = selectedDate.getFullYear()
      const month = selectedDate.getMonth() + 1
      const expensesData = await getExpensesByMonth(user.id, year, month)
      setExpenses(expensesData)
      
      // Get current company balance
      const balance = await getCompanyBalance(user.id)
      setCompanyBalance(balance)
      
      // Get opening balance for the selected month
      const opening = await getOpeningBalance(user.id, year, month)
      setOpeningBalance(opening)
      
      if (expensesData.length > 0) {
        const summaryData = calculateMonthlySummary(expensesData)
        setSummary(summaryData)
        setBalances(calculateBalances(summaryData))
      } else {
        setSummary(null)
        setBalances([])
      }
    } catch (error) {
      console.error('Error loading expenses:', error)
    } finally {
      setIsLoading(false)
    }
  }, [user, selectedDate])

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense)
    setIsEditModalOpen(true)
  }

  const handleExpenseUpdated = () => {
    loadExpenses()
  }

  const handleBalanceUpdated = () => {
    loadExpenses()
  }

  useEffect(() => {
    loadExpenses()
  }, [loadExpenses])



  const getBalanceColor = (amount: number) => {
    if (amount > 0) return 'text-green-600' // Positive means company paid them
    return 'text-gray-600'
  }

  const getBalanceIcon = (amount: number) => {
    if (amount > 0) return <TrendingUp className="w-4 h-4" /> // Company paid them
    return null
  }



  return (
    <div className="space-y-6">
      {/* Month Selector */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Monthly Summary</h3>
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input
              type="month"
              value={format(selectedDate, 'yyyy-MM')}
              onChange={(e) => {
                const [year, month] = e.target.value.split('-')
                setSelectedDate(new Date(parseInt(year), parseInt(month) - 1))
              }}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : summary ? (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-indigo-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Opening Balance</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatCurrency(openingBalance)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingDown className="h-8 w-8 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Company Expenses</p>
                  <p className="text-2xl font-semibold text-red-600">
                    {formatCurrency(expenses.filter(e => e.amount > 0).reduce((sum, e) => sum + e.amount, 0))}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Company Income</p>
                  <p className="text-2xl font-semibold text-green-600">
                    {formatCurrency(expenses.filter(e => e.amount < 0).reduce((sum, e) => sum + Math.abs(e.amount), 0))}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Building className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Company Balance</p>
                  <p className={`text-2xl font-semibold ${companyBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(companyBalance)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Company Payments */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Company Payments This Month</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {balances.map((balance) => (
                <div key={balance.person} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{balance.person}</span>
                    <div className={`flex items-center space-x-1 ${getBalanceColor(balance.amount)}`}>
                      {getBalanceIcon(balance.amount)}
                      <span className="font-semibold">{formatCurrency(balance.amount)}</span>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">
                    {balance.to_receive > 0 && (
                      <p>Company paid: {formatCurrency(balance.to_receive)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Income Section */}
          {expenses.filter(e => e.amount < 0).length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                Company Income
              </h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reason
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {expenses
                      .filter(expense => expense.amount < 0)
                      .map((expense) => (
                        <tr key={expense.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {format(new Date(expense.date), 'MMM dd, yyyy')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {expense.reason.replace('Income: ', '')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                            +{formatCurrency(Math.abs(expense.amount))}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <button
                              onClick={() => handleEditExpense(expense)}
                              className="text-indigo-600 hover:text-indigo-900 p-1 rounded"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Expenses Section */}
          {expenses.filter(e => e.amount > 0).length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingDown className="w-5 h-5 mr-2 text-red-600" />
                Company Expenses
              </h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Paid By
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reason
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {expenses
                      .filter(expense => expense.amount > 0)
                      .map((expense) => (
                        <tr key={expense.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {format(new Date(expense.date), 'MMM dd, yyyy')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              expense.paid_by === 'Company' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-green-100 text-green-800'
                            }`}>
                              {expense.paid_by}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {expense.reason}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                            {formatCurrency(expense.amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <button
                              onClick={() => handleEditExpense(expense)}
                              className="text-indigo-600 hover:text-indigo-900 p-1 rounded"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Calendar className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions</h3>
          <p className="mt-1 text-sm text-gray-500">
            No income or expenses found for {format(selectedDate, 'MMMM yyyy')}.
          </p>
        </div>
      )}

      {/* Edit Expense Modal */}
      <EditExpenseModal
        expense={editingExpense}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setEditingExpense(null)
        }}
        onExpenseUpdated={handleExpenseUpdated}
      />

      {/* Force refresh when balance is updated */}
      <div style={{ display: 'none' }}>
        <button onClick={handleBalanceUpdated} id="balance-refresh-trigger" />
      </div>
    </div>
  )
} 
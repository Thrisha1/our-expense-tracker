'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { addCompanyIncome, getCompanyBalance, getOpeningBalance, updateOpeningBalance } from '@/lib/database'
import { formatCurrency } from '@/lib/utils'
import { DollarSign, Plus, AlertCircle, TrendingUp, Calendar, FileText, Edit2 } from 'lucide-react'

interface CompanyIncomeManagerProps {
  onIncomeAdded: () => void
}

export default function CompanyIncomeManager({ onIncomeAdded }: CompanyIncomeManagerProps) {
  const { user } = useAuth()
  const [incomeAmount, setIncomeAmount] = useState('')
  const [incomeReason, setIncomeReason] = useState('')
  const [incomeDate, setIncomeDate] = useState(new Date().toISOString().split('T')[0])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [currentBalance, setCurrentBalance] = useState(0)
  const [openingBalance, setOpeningBalance] = useState(0)
  const [isEditingOpeningBalance, setIsEditingOpeningBalance] = useState(false)
  const [newOpeningBalance, setNewOpeningBalance] = useState('')

  const loadOpeningBalance = useCallback(async () => {
    if (!user) return
    try {
      const currentDate = new Date()
      const year = currentDate.getFullYear()
      const month = currentDate.getMonth() + 1
      const balance = await getOpeningBalance(user.id, year, month)
      setOpeningBalance(balance)
      setNewOpeningBalance(balance.toString())
    } catch (error) {
      console.error('Error loading opening balance:', error)
    }
  }, [user])

  const loadBalance = useCallback(async () => {
    if (!user) return
    try {
      const balance = await getCompanyBalance(user.id)
      setCurrentBalance(balance)
    } catch (error) {
      console.error('Error loading balance:', error)
    }
  }, [user])

  useEffect(() => {
    loadBalance()
    loadOpeningBalance()
  }, [loadBalance, loadOpeningBalance])

  const handleAddIncome = async () => {
    if (!user) return

    setIsLoading(true)
    setError('')
    setMessage('')

    try {
      const amount = parseFloat(incomeAmount)
      if (isNaN(amount) || amount <= 0) {
        setError('Please enter a valid amount')
        return
      }

      if (!incomeReason.trim()) {
        setError('Please enter a reason for the income')
        return
      }

      await addCompanyIncome(user.id, amount, incomeReason, incomeDate)
      
      // Update local balance
      setCurrentBalance(prev => prev + amount)
      
      // Reset form
      setIncomeAmount('')
      setIncomeReason('')
      setIncomeDate(new Date().toISOString().split('T')[0])
      
      setMessage('Income added successfully!')
      onIncomeAdded()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to add income')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Income Manager</h3>
      
      {error && (
        <div className="flex items-center p-4 text-sm text-red-800 border border-red-200 rounded-lg bg-red-50 mb-4">
          <AlertCircle className="w-4 h-4 mr-2" />
          {error}
        </div>
      )}

      {message && (
        <div className="flex items-center p-4 text-sm text-green-800 border border-green-200 rounded-lg bg-green-50 mb-4">
          <TrendingUp className="w-4 h-4 mr-2" />
          {message}
        </div>
      )}

      {/* Balance Displays */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Current Balance Display */}
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Current Company Balance</p>
              <p className={`text-2xl font-bold ${currentBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(currentBalance)}
              </p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        {/* Opening Balance Display */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Opening Balance</p>
              {isEditingOpeningBalance ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    value={newOpeningBalance}
                    onChange={(e) => setNewOpeningBalance(e.target.value)}
                    className="text-2xl font-bold bg-white border border-blue-300 rounded px-2 py-1 w-32"
                    step="0.01"
                    min="0"
                  />
                  <button
                    onClick={async () => {
                      if (!user) return
                      try {
                        const currentDate = new Date()
                        const year = currentDate.getFullYear()
                        const month = currentDate.getMonth() + 1
                        const amount = parseFloat(newOpeningBalance)
                        await updateOpeningBalance(user.id, year, month, amount)
                        setOpeningBalance(amount)
                        setIsEditingOpeningBalance(false)
                        setMessage('Opening balance updated successfully!')
                      } catch {
                        setError('Failed to update opening balance')
                      }
                    }}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditingOpeningBalance(false)
                      setNewOpeningBalance(openingBalance.toString())
                    }}
                    className="text-gray-600 hover:text-gray-800 text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(openingBalance)}
                  </p>
                  <button
                    onClick={() => setIsEditingOpeningBalance(true)}
                    className="text-blue-600 hover:text-blue-800 p-1 rounded"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Add Income Form */}
      <div className="mb-6">
        <h4 className="text-md font-semibold text-gray-900 mb-3">Add New Income</h4>
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="number"
                  value={incomeAmount}
                  onChange={(e) => setIncomeAmount(e.target.value)}
                  className="w-full px-3 py-2 pl-10 pr-8 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">₹</span>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  value={incomeDate}
                  onChange={(e) => setIncomeDate(e.target.value)}
                  className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FileText className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={incomeReason}
                onChange={(e) => setIncomeReason(e.target.value)}
                className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="e.g., Client payment, Investment return, Sale"
                required
              />
            </div>
          </div>
          <button
            onClick={handleAddIncome}
            disabled={isLoading}
            className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <>
                <Plus className="w-5 h-5 mr-2" />
                Add Income
              </>
            )}
          </button>
        </div>
      </div>


    </div>
  )
} 
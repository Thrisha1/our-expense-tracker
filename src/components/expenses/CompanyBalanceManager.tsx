'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getCompanyBalance, updateCompanyBalance, addCompanyIncome } from '@/lib/database'
import { formatCurrency } from '@/lib/utils'
import { DollarSign, Plus, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react'

interface CompanyBalanceManagerProps {
  onBalanceUpdated: () => void
}

export default function CompanyBalanceManager({ onBalanceUpdated }: CompanyBalanceManagerProps) {
  const { user } = useAuth()
  const [currentBalance, setCurrentBalance] = useState(0)
  const [newBalance, setNewBalance] = useState('')
  const [incomeAmount, setIncomeAmount] = useState('')
  const [incomeReason, setIncomeReason] = useState('')
  const [incomeDate, setIncomeDate] = useState(new Date().toISOString().split('T')[0])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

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
  }, [loadBalance])

  const handleUpdateBalance = async () => {
    if (!user) return

    setIsLoading(true)
    setError('')
    setMessage('')

    try {
      const newBalanceValue = parseFloat(newBalance)
      if (isNaN(newBalanceValue)) {
        setError('Please enter a valid amount')
        return
      }

      console.log('Updating company balance:', { userId: user.id, newBalance: newBalanceValue })
      await updateCompanyBalance(user.id, newBalanceValue)
      
      // Reload balance to confirm it was updated
      await loadBalance()
      
      setNewBalance('')
      setMessage('Company balance updated successfully!')
      onBalanceUpdated()
    } catch (error) {
      console.error('Error updating balance:', error)
      setError(error instanceof Error ? error.message : 'Failed to update balance')
    } finally {
      setIsLoading(false)
    }
  }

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
      onBalanceUpdated()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to add income')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Balance Manager</h3>
      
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

      {/* Current Balance Display */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Current Company Balance</p>
            <p className={`text-2xl font-bold ${currentBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(currentBalance)}
            </p>
          </div>
          <div className={`p-3 rounded-full ${currentBalance >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
            {currentBalance >= 0 ? (
              <TrendingUp className="w-6 h-6 text-green-600" />
            ) : (
              <TrendingDown className="w-6 h-6 text-red-600" />
            )}
          </div>
        </div>
      </div>

      {/* Manual Balance Update */}
      <div className="mb-6">
        <h4 className="text-md font-semibold text-gray-900 mb-3">Set Initial Balance</h4>
        <div className="flex space-x-3">
          <input
            type="number"
            value={newBalance}
            onChange={(e) => setNewBalance(e.target.value)}
            placeholder="Enter initial balance"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            step="0.01"
          />
          <button
            onClick={handleUpdateBalance}
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {isLoading ? 'Updating...' : 'Set Balance'}
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Use this to set your initial company balance. After that, only add income to increase it.
        </p>
      </div>

      {/* Add Income */}
      <div>
        <h4 className="text-md font-semibold text-gray-900 mb-3">Add Company Income</h4>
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
                  className="w-full px-3 py-2 pl-10 pr-8 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
              <input
                type="date"
                value={incomeDate}
                onChange={(e) => setIncomeDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <input
              type="text"
              value={incomeReason}
              onChange={(e) => setIncomeReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g., Client payment, Investment return"
              required
            />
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
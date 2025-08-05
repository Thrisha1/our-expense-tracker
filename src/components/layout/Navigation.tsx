'use client'

import { useAuth } from '@/contexts/AuthContext'
import { LogOut, User, Plus, BarChart3, DollarSign, TrendingUp } from 'lucide-react'

interface NavigationProps {
  activeTab: 'add' | 'balance' | 'income' | 'summary'
  onTabChange: (tab: 'add' | 'balance' | 'income' | 'summary') => void
}

export default function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const { user, signOut } = useAuth()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-gray-900">Expense Tracker</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Navigation Tabs */}
            <div className="flex space-x-1">
              <button
                onClick={() => onTabChange('add')}
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-2 ${
                  activeTab === 'add'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>Add Expense</span>
              </button>
              <button
                onClick={() => onTabChange('balance')}
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-2 ${
                  activeTab === 'balance'
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>Company Balance</span>
              </button>
              <button
                onClick={() => onTabChange('income')}
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-2 ${
                  activeTab === 'income'
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Company Income</span>
              </button>
              <button
                onClick={() => onTabChange('summary')}
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-2 ${
                  activeTab === 'summary'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Monthly Summary</span>
              </button>
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-700">
                <User className="w-4 h-4" />
                <span>{user?.email}</span>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
} 
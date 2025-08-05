'use client'

import { useState } from 'react'
import Navigation from './layout/Navigation'
import ExpenseForm from './expenses/ExpenseForm'
import CompanyBalanceManager from './expenses/CompanyBalanceManager'
import CompanyIncomeManager from './expenses/CompanyIncomeManager'
import MonthlySummary from './expenses/MonthlySummary'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'add' | 'balance' | 'income' | 'summary'>('add')
  const [refreshKey, setRefreshKey] = useState(0)

  const handleExpenseAdded = () => {
    // Only refresh if we're on summary tab
    if (activeTab === 'summary') {
      setRefreshKey(prev => prev + 1)
    }
  }

  const handleBalanceUpdated = () => {
    // Always refresh summary when balance is updated
    setRefreshKey(prev => prev + 1)
    
    // Force refresh the monthly summary component
    setTimeout(() => {
      const trigger = document.getElementById('balance-refresh-trigger')
      if (trigger) {
        trigger.click()
      }
    }, 100)
  }

  const handleIncomeAdded = () => {
    // Always refresh summary when income is added
    setRefreshKey(prev => prev + 1)
    
    // Force refresh the monthly summary component
    setTimeout(() => {
      const trigger = document.getElementById('balance-refresh-trigger')
      if (trigger) {
        trigger.click()
      }
    }, 100)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {activeTab === 'add' ? (
          <div className="max-w-2xl mx-auto">
            <ExpenseForm onExpenseAdded={handleExpenseAdded} />
          </div>
        ) : activeTab === 'balance' ? (
          <div className="max-w-2xl mx-auto">
            <CompanyBalanceManager onBalanceUpdated={handleBalanceUpdated} />
          </div>
        ) : activeTab === 'income' ? (
          <div className="max-w-4xl mx-auto">
            <CompanyIncomeManager onIncomeAdded={handleIncomeAdded} />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
            <MonthlySummary key={refreshKey} />
          </div>
        )}
      </main>
    </div>
  )
} 
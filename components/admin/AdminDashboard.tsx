'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { Session } from 'next-auth'
import ItemManager from './ItemManager'
import CategoryManager from './CategoryManager'

interface DashboardData {
  categories: any[]
  recentItems: any[]
  stats: {
    totalItems: number
    totalCategories: number
    availableItems: number
    unavailableItems: number
  }
}

interface AdminDashboardProps {
  data: DashboardData
  session: Session
}

export default function AdminDashboard({ data, session }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'items' | 'categories'>('overview')

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-light text-gray-900">Bakedealers Admin</h1>
              <p className="text-gray-600">Welcome back, {session.user.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.open('/', '_blank')}
                className="btn-secondary"
              >
                View Website
              </button>
              <button
                onClick={handleSignOut}
                className="btn-primary"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'items', label: 'Menu Items' },
              { id: 'categories', label: 'Categories' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="card p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <div className="w-6 h-6 text-primary-600">🍽️</div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Items</p>
                    <p className="text-2xl font-semibold text-gray-900">{data.stats.totalItems}</p>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <div className="w-6 h-6 text-green-600">✅</div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Available</p>
                    <p className="text-2xl font-semibold text-gray-900">{data.stats.availableItems}</p>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <div className="w-6 h-6 text-red-600">❌</div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Unavailable</p>
                    <p className="text-2xl font-semibold text-gray-900">{data.stats.unavailableItems}</p>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <div className="w-6 h-6 text-blue-600">📂</div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Categories</p>
                    <p className="text-2xl font-semibold text-gray-900">{data.stats.totalCategories}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Items */}
            <div className="card">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Recent Items</h3>
              </div>
              <div className="p-6">
                {data.recentItems.length > 0 ? (
                  <div className="space-y-4">
                    {data.recentItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                        <div>
                          <h4 className="font-medium text-gray-900">{item.name}</h4>
                          <p className="text-sm text-gray-600">{item.category?.name || 'Unknown Category'} • AED {item.price.toFixed(2)}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          item.available 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {item.available ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No items yet. Start by adding some menu items!</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'items' && <ItemManager categories={data.categories} />}
        {activeTab === 'categories' && <CategoryManager categories={data.categories} />}
      </main>
    </div>
  )
}
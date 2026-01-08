'use client'

import {
  Bus,
  Users,
  Route,
  Wrench,
  Fuel,
  TrendingUp,
  CheckCircle,
  DollarSign,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts'
import { formatCurrency, formatNumber } from '@/lib/utils'

interface AnalyticsData {
  summary: {
    totalBuses: number
    activeBuses: number
    totalDrivers: number
    totalRoutes: number
    completedAssignments: number
    completionRate: number
    totalFuelCost: number
    totalFuelLiters: number
    totalMaintenanceCost: number
    pendingMaintenance: number
  }
  charts: {
    monthlyFuel: { month: string; value: number }[]
    monthlyMaintenance: { month: string; value: number }[]
    maintenanceByType: Record<string, number>
  }
}

interface AnalyticsDashboardProps {
  data: AnalyticsData
}

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444']

export function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const { summary, charts } = data

  const maintenanceTypeData = Object.entries(charts.maintenanceByType).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }))

  const statCards = [
    {
      title: 'Fleet Utilization',
      value: `${((summary.activeBuses / (summary.totalBuses || 1)) * 100).toFixed(0)}%`,
      subtitle: `${summary.activeBuses} of ${summary.totalBuses} buses active`,
      icon: Bus,
      color: 'bg-blue-500',
    },
    {
      title: 'Trip Completion Rate',
      value: `${summary.completionRate}%`,
      subtitle: `${summary.completedAssignments} trips completed`,
      icon: CheckCircle,
      color: 'bg-green-500',
    },
    {
      title: 'Total Fuel Cost',
      value: formatCurrency(summary.totalFuelCost),
      subtitle: `${formatNumber(summary.totalFuelLiters)} liters consumed`,
      icon: Fuel,
      color: 'bg-orange-500',
    },
    {
      title: 'Maintenance Cost',
      value: formatCurrency(summary.totalMaintenanceCost),
      subtitle: `${summary.pendingMaintenance} pending`,
      icon: Wrench,
      color: 'bg-purple-500',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="card p-6">
            <div className="flex items-center gap-4">
              <div className={`rounded-lg ${stat.color} p-3`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.subtitle}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Fuel Cost Trend */}
        <div className="card p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Fuel Cost Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthlyFuel}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Maintenance Cost Trend */}
        <div className="card p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Maintenance Cost Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthlyMaintenance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Maintenance by Type */}
        <div className="card p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Maintenance by Type</h3>
          <div className="h-64">
            {maintenanceTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={maintenanceTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {maintenanceTypeData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">
                No maintenance data
              </div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-4">
            {maintenanceTypeData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-sm text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Fleet Overview */}
        <div className="card p-6 lg:col-span-2">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Fleet Overview</h3>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <Bus className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{summary.totalBuses}</p>
              <p className="text-sm text-gray-500">Total Buses</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{summary.totalDrivers}</p>
              <p className="text-sm text-gray-500">Drivers</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                <Route className="h-6 w-6 text-purple-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{summary.totalRoutes}</p>
              <p className="text-sm text-gray-500">Active Routes</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{summary.completedAssignments}</p>
              <p className="text-sm text-gray-500">Trips Completed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

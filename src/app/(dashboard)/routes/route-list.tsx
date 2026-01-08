'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Route as RouteIcon, Clock, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Modal } from '@/components/ui/modal'
import { RouteForm } from './route-form'
import { getStatusColor } from '@/lib/utils'
import type { Tables } from '@/types/database.types'

type Route = Tables<'routes'> & {
  depot: { name: string } | null
  stops: { count: number }[]
}

interface RouteListProps {
  initialRoutes: Route[]
  depots: { id: string; name: string }[]
}

export function RouteList({ initialRoutes, depots }: RouteListProps) {
  const router = useRouter()
  const [routes] = useState(initialRoutes)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const filteredRoutes = filter === 'all'
    ? routes
    : routes.filter(route => route.status === filter)

  const columns = [
    {
      key: 'route_number',
      header: 'Route',
      render: (route: Route) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
            <RouteIcon className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <p className="font-medium">{route.route_number}</p>
            <p className="text-xs text-gray-500">{route.name}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'stops',
      header: 'Stops',
      render: (route: Route) => (
        <div className="flex items-center gap-1">
          <MapPin className="h-4 w-4 text-gray-400" />
          {route.stops?.[0]?.count || 0} stops
        </div>
      ),
    },
    {
      key: 'distance',
      header: 'Distance',
      render: (route: Route) => `${route.distance_km} km`,
    },
    {
      key: 'duration',
      header: 'Duration',
      render: (route: Route) => (
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4 text-gray-400" />
          {route.estimated_duration} min
        </div>
      ),
    },
    {
      key: 'depot',
      header: 'Depot',
      render: (route: Route) => route.depot?.name || '-',
    },
    {
      key: 'status',
      header: 'Status',
      render: (route: Route) => (
        <span className={`badge ${getStatusColor(route.status)}`}>
          {route.status}
        </span>
      ),
    },
  ]

  const handleSuccess = () => {
    setShowForm(false)
    router.refresh()
  }

  return (
    <div>
      {/* Actions */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex gap-2">
          {['all', 'active', 'suspended', 'discontinued'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {status === 'all' ? 'All' : status}
            </button>
          ))}
        </div>

        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4" />
          Add Route
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        {[
          { label: 'Total Routes', value: routes.length, color: 'bg-gray-100' },
          { label: 'Active', value: routes.filter(r => r.status === 'active').length, color: 'bg-green-100' },
          { label: 'Total Distance', value: `${routes.reduce((sum, r) => sum + r.distance_km, 0).toFixed(0)} km`, color: 'bg-blue-100' },
          { label: 'Avg Duration', value: `${Math.round(routes.reduce((sum, r) => sum + r.estimated_duration, 0) / (routes.length || 1))} min`, color: 'bg-purple-100' },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-lg ${stat.color} p-4`}>
            <p className="text-sm text-gray-600">{stat.label}</p>
            <p className="text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredRoutes}
        onRowClick={(route) => router.push(`/routes/${route.id}`)}
        emptyMessage="No routes found"
      />

      {/* Add Route Modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="Add New Route"
        size="lg"
      >
        <RouteForm depots={depots} onSuccess={handleSuccess} onCancel={() => setShowForm(false)} />
      </Modal>
    </div>
  )
}

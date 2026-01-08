'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Bus as BusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Modal } from '@/components/ui/modal'
import { BusForm } from './bus-form'
import { getStatusColor, formatNumber } from '@/lib/utils'
import type { Tables } from '@/types/database.types'

type Bus = Tables<'buses'> & { depot: { name: string } | null }

interface BusListProps {
  initialBuses: Bus[]
  depots: { id: string; name: string }[]
}

export function BusList({ initialBuses, depots }: BusListProps) {
  const router = useRouter()
  const [buses, setBuses] = useState(initialBuses)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const filteredBuses = filter === 'all'
    ? buses
    : buses.filter(bus => bus.status === filter)

  const columns = [
    {
      key: 'bus_number',
      header: 'Bus #',
      render: (bus: Bus) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
            <BusIcon className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <p className="font-medium">{bus.bus_number}</p>
            <p className="text-xs text-gray-500">{bus.license_plate}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'make_model',
      header: 'Make / Model',
      render: (bus: Bus) => (
        <div>
          <p>{bus.make} {bus.model}</p>
          <p className="text-xs text-gray-500">{bus.year}</p>
        </div>
      ),
    },
    {
      key: 'capacity',
      header: 'Capacity',
      render: (bus: Bus) => `${bus.capacity} seats`,
    },
    {
      key: 'fuel_type',
      header: 'Fuel',
      render: (bus: Bus) => (
        <span className="capitalize">{bus.fuel_type}</span>
      ),
    },
    {
      key: 'current_mileage',
      header: 'Mileage',
      render: (bus: Bus) => `${formatNumber(bus.current_mileage)} km`,
    },
    {
      key: 'depot',
      header: 'Depot',
      render: (bus: Bus) => bus.depot?.name || '-',
    },
    {
      key: 'status',
      header: 'Status',
      render: (bus: Bus) => (
        <span className={`badge ${getStatusColor(bus.status)}`}>
          {bus.status.replace('_', ' ')}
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
          {['all', 'active', 'maintenance', 'out_of_service'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ')}
            </button>
          ))}
        </div>

        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4" />
          Add Bus
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        {[
          { label: 'Total', value: buses.length, color: 'bg-gray-100' },
          { label: 'Active', value: buses.filter(b => b.status === 'active').length, color: 'bg-green-100' },
          { label: 'Maintenance', value: buses.filter(b => b.status === 'maintenance').length, color: 'bg-yellow-100' },
          { label: 'Out of Service', value: buses.filter(b => b.status === 'out_of_service').length, color: 'bg-red-100' },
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
        data={filteredBuses}
        onRowClick={(bus) => router.push(`/buses/${bus.id}`)}
        emptyMessage="No buses found"
      />

      {/* Add Bus Modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="Add New Bus"
        size="lg"
      >
        <BusForm depots={depots} onSuccess={handleSuccess} onCancel={() => setShowForm(false)} />
      </Modal>
    </div>
  )
}

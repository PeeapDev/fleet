'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { getStatusColor, formatDate } from '@/lib/utils'
import type { Tables } from '@/types/database.types'

type Driver = Tables<'drivers'> & {
  profile: {
    id: string
    first_name: string
    last_name: string
    email: string
    phone: string | null
  } | null
}

interface DriverListProps {
  initialDrivers: Driver[]
}

export function DriverList({ initialDrivers }: DriverListProps) {
  const router = useRouter()
  const [drivers] = useState(initialDrivers)
  const [filter, setFilter] = useState<string>('all')

  const filteredDrivers = filter === 'all'
    ? drivers
    : drivers.filter(driver => driver.status === filter)

  const columns = [
    {
      key: 'name',
      header: 'Driver',
      render: (driver: Driver) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
            <User className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <p className="font-medium">
              {driver.profile?.first_name} {driver.profile?.last_name}
            </p>
            <p className="text-xs text-gray-500">{driver.profile?.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (driver: Driver) => driver.profile?.phone || '-',
    },
    {
      key: 'license_number',
      header: 'License #',
      render: (driver: Driver) => driver.license_number,
    },
    {
      key: 'license_expiry',
      header: 'License Expiry',
      render: (driver: Driver) => {
        const expiry = new Date(driver.license_expiry)
        const isExpiringSoon = expiry <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        return (
          <span className={isExpiringSoon ? 'text-red-600 font-medium' : ''}>
            {formatDate(driver.license_expiry)}
          </span>
        )
      },
    },
    {
      key: 'hire_date',
      header: 'Hire Date',
      render: (driver: Driver) => formatDate(driver.hire_date),
    },
    {
      key: 'status',
      header: 'Status',
      render: (driver: Driver) => (
        <span className={`badge ${getStatusColor(driver.status)}`}>
          {driver.status.replace('_', ' ')}
        </span>
      ),
    },
  ]

  return (
    <div>
      {/* Actions */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex gap-2">
          {['all', 'available', 'on_duty', 'off_duty', 'on_leave'].map((status) => (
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

        <Button onClick={() => router.push('/settings?tab=users')}>
          <Plus className="h-4 w-4" />
          Add Driver
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        {[
          { label: 'Total', value: drivers.length, color: 'bg-gray-100' },
          { label: 'Available', value: drivers.filter(d => d.status === 'available').length, color: 'bg-green-100' },
          { label: 'On Duty', value: drivers.filter(d => d.status === 'on_duty').length, color: 'bg-blue-100' },
          { label: 'On Leave', value: drivers.filter(d => d.status === 'on_leave').length, color: 'bg-yellow-100' },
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
        data={filteredDrivers}
        onRowClick={(driver) => router.push(`/drivers/${driver.id}`)}
        emptyMessage="No drivers found"
      />
    </div>
  )
}

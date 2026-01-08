'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Wrench, Bus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Modal } from '@/components/ui/modal'
import { MaintenanceForm } from './maintenance-form'
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils'
import type { Tables } from '@/types/database.types'

type MaintenanceRecord = Tables<'maintenance_records'> & {
  bus: { id: string; bus_number: string } | null
}

interface MaintenanceListProps {
  initialRecords: MaintenanceRecord[]
  buses: { id: string; bus_number: string }[]
}

export function MaintenanceList({ initialRecords, buses }: MaintenanceListProps) {
  const router = useRouter()
  const [records] = useState(initialRecords)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const filteredRecords = filter === 'all'
    ? records
    : records.filter(r => r.status === filter)

  const columns = [
    {
      key: 'bus',
      header: 'Bus',
      render: (record: MaintenanceRecord) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
            <Bus className="h-5 w-5 text-orange-600" />
          </div>
          <span className="font-medium">{record.bus?.bus_number}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (record: MaintenanceRecord) => (
        <span className="capitalize font-medium">{record.type}</span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (record: MaintenanceRecord) => (
        <p className="max-w-xs truncate">{record.description}</p>
      ),
    },
    {
      key: 'scheduled_date',
      header: 'Scheduled',
      render: (record: MaintenanceRecord) => formatDate(record.scheduled_date),
    },
    {
      key: 'cost',
      header: 'Cost',
      render: (record: MaintenanceRecord) => formatCurrency(Number(record.cost)),
    },
    {
      key: 'status',
      header: 'Status',
      render: (record: MaintenanceRecord) => (
        <span className={`badge ${getStatusColor(record.status)}`}>
          {record.status}
        </span>
      ),
    },
  ]

  const handleSuccess = () => {
    setShowForm(false)
    router.refresh()
  }

  const totalCost = records.reduce((sum, r) => sum + Number(r.cost), 0)
  const pendingCost = records
    .filter(r => r.status === 'scheduled')
    .reduce((sum, r) => sum + Number(r.cost), 0)

  return (
    <div>
      {/* Actions */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex gap-2">
          {['all', 'scheduled', 'in_progress', 'completed'].map((status) => (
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
          Schedule Maintenance
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: records.length, color: 'bg-gray-100' },
          { label: 'Scheduled', value: records.filter(r => r.status === 'scheduled').length, color: 'bg-blue-100' },
          { label: 'Total Cost', value: formatCurrency(totalCost), color: 'bg-green-100' },
          { label: 'Pending Cost', value: formatCurrency(pendingCost), color: 'bg-orange-100' },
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
        data={filteredRecords}
        onRowClick={(record) => router.push(`/maintenance/${record.id}`)}
        emptyMessage="No maintenance records found"
      />

      {/* Add Modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="Schedule Maintenance"
        size="lg"
      >
        <MaintenanceForm
          buses={buses}
          onSuccess={handleSuccess}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  )
}

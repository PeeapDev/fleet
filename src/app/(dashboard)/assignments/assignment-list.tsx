'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Calendar, Bus, User, Route } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Modal } from '@/components/ui/modal'
import { AssignmentForm } from './assignment-form'
import { formatDateTime, getStatusColor } from '@/lib/utils'

interface Assignment {
  id: string
  scheduled_start: string
  scheduled_end: string
  actual_start: string | null
  actual_end: string | null
  status: string
  bus: { id: string; bus_number: string } | null
  driver: { id: string; profiles: { first_name: string; last_name: string } | null } | null
  route: { id: string; name: string; route_number: string } | null
}

interface AssignmentListProps {
  initialAssignments: Assignment[]
  buses: { id: string; bus_number: string }[]
  drivers: { id: string; profiles: { first_name: string; last_name: string } | null }[]
  routes: { id: string; name: string; route_number: string }[]
}

export function AssignmentList({ initialAssignments, buses, drivers, routes }: AssignmentListProps) {
  const router = useRouter()
  const [assignments] = useState(initialAssignments)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const filteredAssignments = filter === 'all'
    ? assignments
    : assignments.filter(a => a.status === filter)

  const columns = [
    {
      key: 'schedule',
      header: 'Schedule',
      render: (assignment: Assignment) => (
        <div>
          <p className="font-medium">{formatDateTime(assignment.scheduled_start)}</p>
          <p className="text-xs text-gray-500">to {formatDateTime(assignment.scheduled_end)}</p>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'Route',
      render: (assignment: Assignment) => (
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-gray-400" />
          <div>
            <p className="font-medium">{assignment.route?.route_number}</p>
            <p className="text-xs text-gray-500">{assignment.route?.name}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'bus',
      header: 'Bus',
      render: (assignment: Assignment) => (
        <div className="flex items-center gap-2">
          <Bus className="h-4 w-4 text-gray-400" />
          <span>{assignment.bus?.bus_number}</span>
        </div>
      ),
    },
    {
      key: 'driver',
      header: 'Driver',
      render: (assignment: Assignment) => (
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-gray-400" />
          <span>
            {assignment.driver?.profiles?.first_name} {assignment.driver?.profiles?.last_name}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (assignment: Assignment) => (
        <span className={`badge ${getStatusColor(assignment.status)}`}>
          {assignment.status.replace('_', ' ')}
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
          {['all', 'scheduled', 'in_progress', 'completed', 'cancelled'].map((status) => (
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
          New Assignment
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        {[
          { label: 'Total', value: assignments.length, color: 'bg-gray-100' },
          { label: 'Scheduled', value: assignments.filter(a => a.status === 'scheduled').length, color: 'bg-blue-100' },
          { label: 'In Progress', value: assignments.filter(a => a.status === 'in_progress').length, color: 'bg-yellow-100' },
          { label: 'Completed', value: assignments.filter(a => a.status === 'completed').length, color: 'bg-green-100' },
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
        data={filteredAssignments}
        emptyMessage="No assignments found"
      />

      {/* Add Assignment Modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="Create Assignment"
        size="lg"
      >
        <AssignmentForm
          buses={buses}
          drivers={drivers}
          routes={routes}
          onSuccess={handleSuccess}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  )
}

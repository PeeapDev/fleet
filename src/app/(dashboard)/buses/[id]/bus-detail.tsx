'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Edit,
  Trash2,
  Wrench,
  Fuel,
  MapPin,
  Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { BusForm } from '../bus-form'
import { FuelForm } from './fuel-form'
import { createClient } from '@/lib/supabase/client'
import { formatDate, formatNumber, formatCurrency, getStatusColor } from '@/lib/utils'
import type { Tables } from '@/types/database.types'

type Bus = Tables<'buses'> & { depot: { id: string; name: string; address: string } | null }

interface BusDetailProps {
  bus: Bus
  maintenanceHistory: Tables<'maintenance_records'>[]
  fuelHistory: Tables<'fuel_records'>[]
  depots: { id: string; name: string }[]
}

export function BusDetail({ bus, maintenanceHistory, fuelHistory, depots }: BusDetailProps) {
  const router = useRouter()
  const supabase = createClient()
  const [showEditForm, setShowEditForm] = useState(false)
  const [showFuelForm, setShowFuelForm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this bus?')) return

    setDeleting(true)
    const { error } = await supabase.from('buses').delete().eq('id', bus.id)

    if (!error) {
      router.push('/buses')
    } else {
      alert('Failed to delete bus: ' + error.message)
    }
    setDeleting(false)
  }

  const handleEditSuccess = () => {
    setShowEditForm(false)
    router.refresh()
  }

  const handleFuelSuccess = () => {
    setShowFuelForm(false)
    router.refresh()
  }

  return (
    <div>
      {/* Back button and actions */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/buses"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Buses
        </Link>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setShowEditForm(true)}>
            <Edit className="h-4 w-4" />
            Edit
          </Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting}>
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Bus info grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Main info */}
        <div className="col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{bus.bus_number}</h2>
                <p className="text-gray-500">{bus.license_plate}</p>
              </div>
              <span className={`badge ${getStatusColor(bus.status)}`}>
                {bus.status.replace('_', ' ')}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500">Make / Model</p>
                <p className="font-medium">{bus.make} {bus.model}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Year</p>
                <p className="font-medium">{bus.year}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Capacity</p>
                <p className="font-medium">{bus.capacity} seats</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Fuel Type</p>
                <p className="font-medium capitalize">{bus.fuel_type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Current Mileage</p>
                <p className="font-medium">{formatNumber(bus.current_mileage)} km</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Depot</p>
                <p className="font-medium">{bus.depot?.name || '-'}</p>
              </div>
            </div>
          </div>

          {/* Maintenance History */}
          <div className="card">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="font-semibold text-gray-900">Maintenance History</h3>
              <Button size="sm" variant="secondary">
                <Wrench className="h-4 w-4" />
                Schedule
              </Button>
            </div>
            <div className="divide-y divide-gray-200">
              {maintenanceHistory.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">
                  No maintenance records
                </div>
              ) : (
                maintenanceHistory.map((record) => (
                  <div key={record.id} className="flex items-center justify-between px-6 py-4">
                    <div>
                      <p className="font-medium capitalize">{record.type}</p>
                      <p className="text-sm text-gray-500">{record.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{formatDate(record.scheduled_date)}</p>
                      <span className={`badge ${getStatusColor(record.status)}`}>
                        {record.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Fuel History */}
          <div className="card">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="font-semibold text-gray-900">Fuel Records</h3>
              <Button size="sm" variant="secondary" onClick={() => setShowFuelForm(true)}>
                <Fuel className="h-4 w-4" />
                Add Record
              </Button>
            </div>
            <div className="divide-y divide-gray-200">
              {fuelHistory.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">
                  No fuel records
                </div>
              ) : (
                fuelHistory.map((record) => (
                  <div key={record.id} className="flex items-center justify-between px-6 py-4">
                    <div>
                      <p className="font-medium">{record.liters} liters</p>
                      <p className="text-sm text-gray-500">
                        @ {formatCurrency(Number(record.cost_per_liter))}/L
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(Number(record.total_cost))}</p>
                      <p className="text-sm text-gray-500">{formatDate(record.fueled_at)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="card p-6">
            <h3 className="mb-4 font-semibold text-gray-900">Quick Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Added</p>
                  <p className="font-medium">{formatDate(bus.created_at)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                  <Wrench className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Maintenance Records</p>
                  <p className="font-medium">{maintenanceHistory.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                  <Fuel className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Fuel Records</p>
                  <p className="font-medium">{fuelHistory.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Depot Info */}
          {bus.depot && (
            <div className="card p-6">
              <h3 className="mb-4 font-semibold text-gray-900">Depot</h3>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                  <MapPin className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium">{bus.depot.name}</p>
                  <p className="text-sm text-gray-500">{bus.depot.address}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        open={showEditForm}
        onClose={() => setShowEditForm(false)}
        title="Edit Bus"
        size="lg"
      >
        <BusForm
          bus={bus}
          depots={depots}
          onSuccess={handleEditSuccess}
          onCancel={() => setShowEditForm(false)}
        />
      </Modal>

      {/* Fuel Form Modal */}
      <Modal
        open={showFuelForm}
        onClose={() => setShowFuelForm(false)}
        title="Add Fuel Record"
      >
        <FuelForm
          busId={bus.id}
          currentMileage={bus.current_mileage}
          onSuccess={handleFuelSuccess}
          onCancel={() => setShowFuelForm(false)}
        />
      </Modal>
    </div>
  )
}

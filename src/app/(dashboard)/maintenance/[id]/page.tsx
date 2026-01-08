import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ArrowLeft, Wrench, Bus, Calendar, DollarSign } from 'lucide-react'
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils'

async function getMaintenanceRecord(id: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('maintenance_records')
    .select(`
      *,
      bus:buses(id, bus_number, make, model)
    `)
    .eq('id', id)
    .single()

  if (error || !data) return null
  return data
}

export default async function MaintenanceDetailPage({ params }: { params: { id: string } }) {
  const record = await getMaintenanceRecord(params.id)

  if (!record) {
    notFound()
  }

  return (
    <>
      <Header title="Maintenance Details" />
      <div className="p-6">
        {/* Back button */}
        <Link
          href="/maintenance"
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Maintenance
        </Link>

        <div className="grid grid-cols-3 gap-6">
          {/* Main info */}
          <div className="col-span-2 space-y-6">
            {/* Record Card */}
            <div className="card p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-orange-100">
                    <Wrench className="h-7 w-7 text-orange-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 capitalize">{record.type} Maintenance</h2>
                    <p className="text-gray-500">Bus {record.bus?.bus_number}</p>
                  </div>
                </div>
                <span className={`badge ${getStatusColor(record.status)}`}>
                  {record.status}
                </span>
              </div>

              <div className="mt-6">
                <h3 className="mb-2 font-medium text-gray-900">Description</h3>
                <p className="text-gray-600">{record.description}</p>
              </div>

              {record.notes && (
                <div className="mt-6">
                  <h3 className="mb-2 font-medium text-gray-900">Notes</h3>
                  <p className="text-gray-600">{record.notes}</p>
                </div>
              )}

              <div className="mt-6 grid grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Scheduled Date</p>
                    <p className="font-medium">{formatDate(record.scheduled_date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Cost</p>
                    <p className="font-medium">{formatCurrency(Number(record.cost))}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                    <Bus className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Mileage</p>
                    <p className="font-medium">{record.mileage_at_service.toLocaleString()} km</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Bus Info */}
            {record.bus && (
              <div className="card p-6">
                <h3 className="mb-4 font-semibold text-gray-900">Vehicle</h3>
                <Link href={`/buses/${record.bus.id}`} className="block hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
                      <Bus className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium">{record.bus.bus_number}</p>
                      <p className="text-sm text-gray-500">{record.bus.make} {record.bus.model}</p>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* Timeline */}
            <div className="card p-6">
              <h3 className="mb-4 font-semibold text-gray-900">Timeline</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Created</span>
                  <span className="font-medium">{formatDate(record.created_at)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Scheduled</span>
                  <span className="font-medium">{formatDate(record.scheduled_date)}</span>
                </div>
                {record.completed_date && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Completed</span>
                    <span className="font-medium">{formatDate(record.completed_date)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

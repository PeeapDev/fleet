import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ArrowLeft, User, Calendar, Car, Award } from 'lucide-react'
import { formatDate, getStatusColor } from '@/lib/utils'

async function getDriver(id: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('drivers')
    .select(`
      *,
      profile:profiles(*)
    `)
    .eq('id', id)
    .single()

  if (error || !data) return null
  return data
}

async function getAssignments(driverId: string) {
  const supabase = createClient()

  const { data } = await supabase
    .from('assignments')
    .select(`
      *,
      bus:buses(bus_number),
      route:routes(name, route_number)
    `)
    .eq('driver_id', driverId)
    .order('scheduled_start', { ascending: false })
    .limit(10)

  return data || []
}

export default async function DriverDetailPage({ params }: { params: { id: string } }) {
  const [driver, assignments] = await Promise.all([
    getDriver(params.id),
    getAssignments(params.id),
  ])

  if (!driver) {
    notFound()
  }

  const profile = driver.profile

  return (
    <>
      <Header title={`${profile?.first_name} ${profile?.last_name}`} />
      <div className="p-6">
        {/* Back button */}
        <Link
          href="/drivers"
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Drivers
        </Link>

        <div className="grid grid-cols-3 gap-6">
          {/* Main info */}
          <div className="col-span-2 space-y-6">
            {/* Profile Card */}
            <div className="card p-6">
              <div className="flex items-start gap-6">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100">
                  <User className="h-10 w-10 text-primary-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {profile?.first_name} {profile?.last_name}
                      </h2>
                      <p className="text-gray-500">{profile?.email}</p>
                    </div>
                    <span className={`badge ${getStatusColor(driver.status)}`}>
                      {driver.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium">{profile?.phone || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">License Number</p>
                      <p className="font-medium">{driver.license_number}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">License Expiry</p>
                      <p className="font-medium">{formatDate(driver.license_expiry)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Assignments */}
            <div className="card">
              <div className="border-b border-gray-200 px-6 py-4">
                <h3 className="font-semibold text-gray-900">Recent Assignments</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {assignments.length === 0 ? (
                  <div className="px-6 py-8 text-center text-gray-500">
                    No assignments yet
                  </div>
                ) : (
                  assignments.map((assignment: any) => (
                    <div key={assignment.id} className="flex items-center justify-between px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                          <Car className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {assignment.route?.name} ({assignment.route?.route_number})
                          </p>
                          <p className="text-sm text-gray-500">
                            Bus {assignment.bus?.bus_number}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">{formatDate(assignment.scheduled_start)}</p>
                        <span className={`badge ${getStatusColor(assignment.status)}`}>
                          {assignment.status}
                        </span>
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
              <h3 className="mb-4 font-semibold text-gray-900">Information</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Hire Date</p>
                    <p className="font-medium">{formatDate(driver.hire_date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                    <Award className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Assignments</p>
                    <p className="font-medium">{assignments.length}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                    <Car className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Completed Trips</p>
                    <p className="font-medium">
                      {assignments.filter((a: any) => a.status === 'completed').length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Role */}
            <div className="card p-6">
              <h3 className="mb-4 font-semibold text-gray-900">Account</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">Role</span>
                  <span className="font-medium capitalize">{profile?.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <span className="font-medium capitalize">{profile?.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

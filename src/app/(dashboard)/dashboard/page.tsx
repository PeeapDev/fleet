import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import {
  Bus,
  Users,
  Route,
  Wrench,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react'

async function getStats() {
  const supabase = createClient()

  const [
    { count: busCount },
    { count: activeBusCount },
    { count: driverCount },
    { count: routeCount },
    { count: pendingMaintenance },
    { count: todayAssignments },
  ] = await Promise.all([
    supabase.from('buses').select('*', { count: 'exact', head: true }),
    supabase.from('buses').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('drivers').select('*', { count: 'exact', head: true }),
    supabase.from('routes').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('maintenance_records').select('*', { count: 'exact', head: true }).eq('status', 'scheduled'),
    supabase.from('assignments').select('*', { count: 'exact', head: true }).eq('status', 'scheduled'),
  ])

  return {
    totalBuses: busCount || 0,
    activeBuses: activeBusCount || 0,
    totalDrivers: driverCount || 0,
    activeRoutes: routeCount || 0,
    pendingMaintenance: pendingMaintenance || 0,
    todayAssignments: todayAssignments || 0,
  }
}

async function getRecentAssignments() {
  const supabase = createClient()

  const { data } = await supabase
    .from('assignments')
    .select(`
      *,
      bus:buses(bus_number),
      driver:drivers(user_id, profiles:profiles(first_name, last_name)),
      route:routes(name)
    `)
    .order('scheduled_start', { ascending: false })
    .limit(5)

  return data || []
}

async function getUpcomingMaintenance() {
  const supabase = createClient()

  const { data } = await supabase
    .from('maintenance_records')
    .select(`
      *,
      bus:buses(bus_number)
    `)
    .eq('status', 'scheduled')
    .order('scheduled_date', { ascending: true })
    .limit(5)

  return data || []
}

export default async function DashboardPage() {
  const stats = await getStats()
  const recentAssignments = await getRecentAssignments()
  const upcomingMaintenance = await getUpcomingMaintenance()

  const statCards = [
    {
      name: 'Total Buses',
      value: stats.totalBuses,
      subtext: `${stats.activeBuses} active`,
      icon: Bus,
      color: 'bg-blue-500',
    },
    {
      name: 'Drivers',
      value: stats.totalDrivers,
      subtext: 'Available',
      icon: Users,
      color: 'bg-green-500',
    },
    {
      name: 'Active Routes',
      value: stats.activeRoutes,
      subtext: 'In operation',
      icon: Route,
      color: 'bg-purple-500',
    },
    {
      name: 'Pending Maintenance',
      value: stats.pendingMaintenance,
      subtext: 'Scheduled',
      icon: Wrench,
      color: 'bg-orange-500',
    },
  ]

  return (
    <>
      <Header title="Dashboard" />

      <div className="p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <div key={stat.name} className="card p-6">
              <div className="flex items-center gap-4">
                <div className={`rounded-lg ${stat.color} p-3`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-400">{stat.subtext}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Two column layout */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Recent Assignments */}
          <div className="card">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">Recent Assignments</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {recentAssignments.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">
                  No assignments yet
                </div>
              ) : (
                recentAssignments.map((assignment: any) => (
                  <div key={assignment.id} className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                        <Bus className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          Bus {assignment.bus?.bus_number}
                        </p>
                        <p className="text-sm text-gray-500">
                          {assignment.route?.name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`badge ${
                        assignment.status === 'completed' ? 'badge-success' :
                        assignment.status === 'in_progress' ? 'badge-info' :
                        assignment.status === 'cancelled' ? 'badge-danger' :
                        'badge-gray'
                      }`}>
                        {assignment.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming Maintenance */}
          <div className="card">
            <div className="border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">Upcoming Maintenance</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {upcomingMaintenance.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">
                  No scheduled maintenance
                </div>
              ) : (
                upcomingMaintenance.map((record: any) => (
                  <div key={record.id} className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                        <Wrench className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          Bus {record.bus?.bus_number}
                        </p>
                        <p className="text-sm text-gray-500 capitalize">
                          {record.type} - {record.description}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(record.scheduled_date).toLocaleDateString()}
                      </p>
                      <span className="badge badge-warning">Scheduled</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

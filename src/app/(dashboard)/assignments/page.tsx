import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { AssignmentList } from './assignment-list'

async function getAssignments() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('assignments')
    .select(`
      *,
      bus:buses(id, bus_number),
      driver:drivers(id, user_id, profiles:profiles(first_name, last_name)),
      route:routes(id, name, route_number)
    `)
    .order('scheduled_start', { ascending: false })

  if (error) throw error
  return data || []
}

async function getBuses() {
  const supabase = createClient()
  const { data } = await supabase
    .from('buses')
    .select('id, bus_number')
    .eq('status', 'active')
    .order('bus_number')
  return data || []
}

async function getDrivers() {
  const supabase = createClient()
  const { data } = await supabase
    .from('drivers')
    .select('id, profiles:profiles(first_name, last_name)')
    .in('status', ['available', 'on_duty'])
  return data || []
}

async function getRoutes() {
  const supabase = createClient()
  const { data } = await supabase
    .from('routes')
    .select('id, name, route_number')
    .eq('status', 'active')
    .order('route_number')
  return data || []
}

export default async function AssignmentsPage() {
  const [assignments, buses, drivers, routes] = await Promise.all([
    getAssignments(),
    getBuses(),
    getDrivers(),
    getRoutes(),
  ])

  return (
    <>
      <Header title="Assignments" />
      <div className="p-6">
        <AssignmentList
          initialAssignments={assignments}
          buses={buses}
          drivers={drivers}
          routes={routes}
        />
      </div>
    </>
  )
}

import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { TrackingMap } from './tracking-map'

async function getActiveBuses() {
  const supabase = createClient()

  const { data } = await supabase
    .from('buses')
    .select(`
      id,
      bus_number,
      status,
      assignments!inner(
        id,
        status,
        route:routes(name, route_number)
      )
    `)
    .eq('status', 'active')
    .eq('assignments.status', 'in_progress')

  return data || []
}

async function getLatestLocations() {
  const supabase = createClient()

  // Get latest location for each bus
  const { data } = await supabase
    .from('bus_locations')
    .select('*')
    .order('recorded_at', { ascending: false })

  // Group by bus_id and get only the latest
  const latestByBus = new Map()
  for (const loc of data || []) {
    if (!latestByBus.has(loc.bus_id)) {
      latestByBus.set(loc.bus_id, loc)
    }
  }

  return Array.from(latestByBus.values())
}

export default async function TrackingPage() {
  const [activeBuses, locations] = await Promise.all([
    getActiveBuses(),
    getLatestLocations(),
  ])

  return (
    <>
      <Header title="Live Tracking" />
      <div className="h-[calc(100vh-4rem)]">
        <TrackingMap initialBuses={activeBuses} initialLocations={locations} />
      </div>
    </>
  )
}

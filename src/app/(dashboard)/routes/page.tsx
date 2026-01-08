import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { RouteList } from './route-list'

async function getRoutes() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('routes')
    .select(`
      *,
      depot:depots(name),
      stops:route_stops(count)
    `)
    .order('route_number', { ascending: true })

  if (error) throw error
  return data || []
}

async function getDepots() {
  const supabase = createClient()
  const { data } = await supabase.from('depots').select('id, name').order('name')
  return data || []
}

export default async function RoutesPage() {
  const [routes, depots] = await Promise.all([getRoutes(), getDepots()])

  return (
    <>
      <Header title="Routes" />
      <div className="p-6">
        <RouteList initialRoutes={routes} depots={depots} />
      </div>
    </>
  )
}

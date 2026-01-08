import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { BusDetail } from './bus-detail'

async function getBus(id: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('buses')
    .select(`
      *,
      depot:depots(id, name, address)
    `)
    .eq('id', id)
    .single()

  if (error || !data) return null
  return data
}

async function getMaintenanceHistory(busId: string) {
  const supabase = createClient()

  const { data } = await supabase
    .from('maintenance_records')
    .select('*')
    .eq('bus_id', busId)
    .order('scheduled_date', { ascending: false })
    .limit(10)

  return data || []
}

async function getFuelHistory(busId: string) {
  const supabase = createClient()

  const { data } = await supabase
    .from('fuel_records')
    .select('*')
    .eq('bus_id', busId)
    .order('fueled_at', { ascending: false })
    .limit(10)

  return data || []
}

async function getDepots() {
  const supabase = createClient()
  const { data } = await supabase.from('depots').select('id, name').order('name')
  return data || []
}

export default async function BusDetailPage({ params }: { params: { id: string } }) {
  const [bus, maintenanceHistory, fuelHistory, depots] = await Promise.all([
    getBus(params.id),
    getMaintenanceHistory(params.id),
    getFuelHistory(params.id),
    getDepots(),
  ])

  if (!bus) {
    notFound()
  }

  return (
    <>
      <Header title={`Bus ${bus.bus_number}`} />
      <div className="p-6">
        <BusDetail
          bus={bus}
          maintenanceHistory={maintenanceHistory}
          fuelHistory={fuelHistory}
          depots={depots}
        />
      </div>
    </>
  )
}

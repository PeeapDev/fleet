import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { BusList } from './bus-list'

async function getBuses() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('buses')
    .select(`
      *,
      depot:depots(name)
    `)
    .order('bus_number', { ascending: true })

  if (error) throw error
  return data || []
}

async function getDepots() {
  const supabase = createClient()
  const { data } = await supabase.from('depots').select('id, name').order('name')
  return data || []
}

export default async function BusesPage() {
  const [buses, depots] = await Promise.all([getBuses(), getDepots()])

  return (
    <>
      <Header title="Buses" />
      <div className="p-6">
        <BusList initialBuses={buses} depots={depots} />
      </div>
    </>
  )
}

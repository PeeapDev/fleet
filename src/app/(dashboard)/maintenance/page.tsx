import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { MaintenanceList } from './maintenance-list'

async function getMaintenanceRecords() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('maintenance_records')
    .select(`
      *,
      bus:buses(id, bus_number)
    `)
    .order('scheduled_date', { ascending: false })

  if (error) throw error
  return data || []
}

async function getBuses() {
  const supabase = createClient()
  const { data } = await supabase
    .from('buses')
    .select('id, bus_number')
    .order('bus_number')
  return data || []
}

export default async function MaintenancePage() {
  const [records, buses] = await Promise.all([
    getMaintenanceRecords(),
    getBuses(),
  ])

  return (
    <>
      <Header title="Maintenance" />
      <div className="p-6">
        <MaintenanceList initialRecords={records} buses={buses} />
      </div>
    </>
  )
}

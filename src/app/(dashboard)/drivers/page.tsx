import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { DriverList } from './driver-list'

async function getDrivers() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('drivers')
    .select(`
      *,
      profile:profiles(id, first_name, last_name, email, phone)
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export default async function DriversPage() {
  const drivers = await getDrivers()

  return (
    <>
      <Header title="Drivers" />
      <div className="p-6">
        <DriverList initialDrivers={drivers} />
      </div>
    </>
  )
}

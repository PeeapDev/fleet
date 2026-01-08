import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { AnalyticsDashboard } from './analytics-dashboard'

async function getAnalyticsData() {
  const supabase = createClient()

  const [
    { count: totalBuses },
    { count: activeBuses },
    { count: totalDrivers },
    { count: totalRoutes },
    { data: assignments },
    { data: fuelRecords },
    { data: maintenanceRecords },
  ] = await Promise.all([
    supabase.from('buses').select('*', { count: 'exact', head: true }),
    supabase.from('buses').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('drivers').select('*', { count: 'exact', head: true }),
    supabase.from('routes').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('assignments').select('status, created_at'),
    supabase.from('fuel_records').select('total_cost, liters, fueled_at'),
    supabase.from('maintenance_records').select('cost, type, status, scheduled_date'),
  ])

  // Calculate metrics
  const completedAssignments = assignments?.filter(a => a.status === 'completed').length || 0
  const totalAssignments = assignments?.length || 0
  const completionRate = totalAssignments > 0 ? (completedAssignments / totalAssignments * 100).toFixed(1) : '0'

  const totalFuelCost = fuelRecords?.reduce((sum, r) => sum + Number(r.total_cost), 0) || 0
  const totalFuelLiters = fuelRecords?.reduce((sum, r) => sum + Number(r.liters), 0) || 0

  const totalMaintenanceCost = maintenanceRecords?.reduce((sum, r) => sum + Number(r.cost), 0) || 0
  const pendingMaintenance = maintenanceRecords?.filter(r => r.status === 'scheduled').length || 0

  // Get monthly data for charts (last 6 months)
  const monthlyFuel = getMonthlyData(fuelRecords || [], 'fueled_at', 'total_cost')
  const monthlyMaintenance = getMonthlyData(maintenanceRecords || [], 'scheduled_date', 'cost')

  // Maintenance by type
  const maintenanceByType = (maintenanceRecords || []).reduce((acc: Record<string, number>, r) => {
    acc[r.type] = (acc[r.type] || 0) + 1
    return acc
  }, {})

  return {
    summary: {
      totalBuses: totalBuses || 0,
      activeBuses: activeBuses || 0,
      totalDrivers: totalDrivers || 0,
      totalRoutes: totalRoutes || 0,
      completedAssignments,
      completionRate: Number(completionRate),
      totalFuelCost,
      totalFuelLiters,
      totalMaintenanceCost,
      pendingMaintenance,
    },
    charts: {
      monthlyFuel,
      monthlyMaintenance,
      maintenanceByType,
    },
  }
}

function getMonthlyData(records: any[], dateField: string, valueField: string) {
  const months: Record<string, number> = {}
  const now = new Date()

  // Initialize last 6 months
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    months[key] = 0
  }

  // Aggregate data
  for (const record of records) {
    const date = new Date(record[dateField])
    const key = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    if (key in months) {
      months[key] += Number(record[valueField])
    }
  }

  return Object.entries(months).map(([month, value]) => ({ month, value }))
}

export default async function AnalyticsPage() {
  const data = await getAnalyticsData()

  return (
    <>
      <Header title="Analytics" />
      <div className="p-6">
        <AnalyticsDashboard data={data} />
      </div>
    </>
  )
}

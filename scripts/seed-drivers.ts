import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vpqmkcbtkaljocgzrrod.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwcW1rY2J0a2Fsam9jZ3pycm9kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NzY2MTY0MCwiZXhwIjoyMDgzMjM3NjQwfQ.g5rW80ZchjofWabTUQ5v9GXE5iklrqjGEy1I1kJuKDk'

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
})

// Driver user ID from profiles
const driverUserId = '38a1058a-23e9-496d-a6de-b9351d5caf6a'

async function seedDriversAndAssignments() {
  console.log('🚗 Seeding drivers and assignments...\n')

  // Create additional driver users first
  const additionalDrivers = [
    { email: 'driver2@fleet.demo', password: 'demo1234', first_name: 'James', last_name: 'Wilson' },
    { email: 'driver3@fleet.demo', password: 'demo1234', first_name: 'Sarah', last_name: 'Johnson' },
    { email: 'driver4@fleet.demo', password: 'demo1234', first_name: 'Michael', last_name: 'Brown' },
  ]

  const driverUserIds: string[] = [driverUserId]

  // Create additional driver users
  console.log('👤 Creating additional driver users...')
  for (const driver of additionalDrivers) {
    const { data: existing } = await supabase.auth.admin.listUsers()
    const existingUser = existing?.users?.find(u => u.email === driver.email)

    if (existingUser) {
      console.log(`  ⏭️  ${driver.email} already exists`)
      driverUserIds.push(existingUser.id)
      continue
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: driver.email,
      password: driver.password,
      email_confirm: true,
      user_metadata: {
        first_name: driver.first_name,
        last_name: driver.last_name,
        role: 'driver'
      }
    })

    if (error) {
      console.log(`  ❌ ${driver.email}: ${error.message}`)
    } else if (data.user) {
      console.log(`  ✅ ${driver.email} created`)
      driverUserIds.push(data.user.id)

      // Create profile
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email: driver.email,
        first_name: driver.first_name,
        last_name: driver.last_name,
        role: 'driver',
        status: 'active'
      }, { onConflict: 'id' })
    }
  }

  // Create driver records
  console.log('\n🚗 Creating driver records...')
  const driverData = [
    { user_id: driverUserIds[0], license_number: 'DL-001-2024', license_expiry: '2026-12-31', hire_date: '2023-01-15', status: 'available' },
    { user_id: driverUserIds[1], license_number: 'DL-002-2024', license_expiry: '2025-08-15', hire_date: '2023-03-20', status: 'available' },
    { user_id: driverUserIds[2], license_number: 'DL-003-2024', license_expiry: '2026-05-22', hire_date: '2022-11-10', status: 'on_duty' },
    { user_id: driverUserIds[3], license_number: 'DL-004-2024', license_expiry: '2025-11-30', hire_date: '2024-02-01', status: 'available' },
  ]

  for (const driver of driverData) {
    if (!driver.user_id) continue

    const { data: existing } = await supabase
      .from('drivers')
      .select('id')
      .eq('user_id', driver.user_id)
      .single()

    if (existing) {
      console.log(`  ⏭️  Driver for user ${driver.user_id.slice(0,8)}... already exists`)
      continue
    }

    const { error } = await supabase.from('drivers').insert(driver)
    if (error) {
      console.log(`  ❌ Driver ${driver.license_number}: ${error.message}`)
    } else {
      console.log(`  ✅ Driver ${driver.license_number} created`)
    }
  }

  // Get IDs for assignments
  console.log('\n📋 Creating assignments...')
  const { data: buses } = await supabase.from('buses').select('id, bus_number').limit(5)
  const { data: drivers } = await supabase.from('drivers').select('id, license_number')
  const { data: routes } = await supabase.from('routes').select('id, name')

  if (!buses?.length || !drivers?.length || !routes?.length) {
    console.log('❌ Missing buses, drivers, or routes')
    return
  }

  // Create assignments for today and upcoming days
  const today = new Date()
  const assignments = [
    {
      bus_id: buses[0].id,
      driver_id: drivers[0]?.id,
      route_id: routes[0].id,
      scheduled_start: new Date(today.setHours(6, 0, 0, 0)).toISOString(),
      scheduled_end: new Date(today.setHours(14, 0, 0, 0)).toISOString(),
      status: 'in_progress'
    },
    {
      bus_id: buses[1].id,
      driver_id: drivers[1]?.id,
      route_id: routes[1].id,
      scheduled_start: new Date(today.setHours(7, 0, 0, 0)).toISOString(),
      scheduled_end: new Date(today.setHours(15, 0, 0, 0)).toISOString(),
      status: 'in_progress'
    },
    {
      bus_id: buses[2].id,
      driver_id: drivers[2]?.id,
      route_id: routes[2].id,
      scheduled_start: new Date(today.setHours(8, 0, 0, 0)).toISOString(),
      scheduled_end: new Date(today.setHours(16, 0, 0, 0)).toISOString(),
      status: 'scheduled'
    },
    {
      bus_id: buses[3].id,
      driver_id: drivers[3]?.id || drivers[0]?.id,
      route_id: routes[0].id,
      scheduled_start: new Date(today.setHours(14, 0, 0, 0)).toISOString(),
      scheduled_end: new Date(today.setHours(22, 0, 0, 0)).toISOString(),
      status: 'scheduled'
    },
  ]

  for (const assignment of assignments) {
    if (!assignment.driver_id) continue

    const { error } = await supabase.from('assignments').insert(assignment)
    if (error) {
      console.log(`  ❌ Assignment: ${error.message}`)
    } else {
      const bus = buses.find(b => b.id === assignment.bus_id)
      const route = routes.find(r => r.id === assignment.route_id)
      console.log(`  ✅ ${bus?.bus_number} → ${route?.name} (${assignment.status})`)
    }
  }

  // Add some bus locations for tracking
  console.log('\n📍 Adding sample bus locations...')
  const locations = [
    { bus_id: buses[0].id, latitude: 40.7128, longitude: -74.0060, speed: 35, heading: 90, status: 'moving' },
    { bus_id: buses[1].id, latitude: 40.7589, longitude: -73.9851, speed: 0, heading: 0, status: 'stopped' },
    { bus_id: buses[2].id, latitude: 40.7484, longitude: -73.9857, speed: 28, heading: 180, status: 'moving' },
  ]

  for (const loc of locations) {
    const { error } = await supabase.from('bus_locations').insert({
      ...loc,
      recorded_at: new Date().toISOString()
    })
    if (error) {
      console.log(`  ❌ Location: ${error.message}`)
    } else {
      const bus = buses.find(b => b.id === loc.bus_id)
      console.log(`  ✅ ${bus?.bus_number} location added`)
    }
  }

  // Add some maintenance records
  console.log('\n🔧 Adding maintenance records...')
  const maintenanceRecords = [
    {
      bus_id: buses[0].id,
      type: 'routine',
      description: 'Oil change and filter replacement',
      mileage_at_service: 25000,
      cost: 150.00,
      scheduled_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'scheduled'
    },
    {
      bus_id: buses[3].id,
      type: 'repair',
      description: 'Brake pad replacement',
      mileage_at_service: 78000,
      cost: 450.00,
      scheduled_date: new Date().toISOString(),
      status: 'in_progress'
    },
    {
      bus_id: buses[1].id,
      type: 'inspection',
      description: 'Annual safety inspection',
      mileage_at_service: 45000,
      cost: 200.00,
      scheduled_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'scheduled'
    },
  ]

  for (const record of maintenanceRecords) {
    const { error } = await supabase.from('maintenance_records').insert(record)
    if (error) {
      console.log(`  ❌ Maintenance: ${error.message}`)
    } else {
      const bus = buses.find(b => b.id === record.bus_id)
      console.log(`  ✅ ${bus?.bus_number} - ${record.description}`)
    }
  }

  console.log('\n✨ Seeding complete!')
  console.log('\nSummary:')
  console.log('  - 4 Drivers created')
  console.log('  - 4 Assignments scheduled')
  console.log('  - 3 Bus locations for tracking')
  console.log('  - 3 Maintenance records')
}

seedDriversAndAssignments().catch(console.error)

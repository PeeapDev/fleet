import { createClient } from '@supabase/supabase-js'

// Direct credentials
const supabaseUrl = 'https://vpqmkcbtkaljocgzrrod.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwcW1rY2J0a2Fsam9jZ3pycm9kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NzY2MTY0MCwiZXhwIjoyMDgzMjM3NjQwfQ.g5rW80ZchjofWabTUQ5v9GXE5iklrqjGEy1I1kJuKDk'

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

const demoUsers = [
  { email: 'admin@fleet.demo', password: 'demo1234', first_name: 'Admin', last_name: 'User', role: 'admin' },
  { email: 'dispatcher@fleet.demo', password: 'demo1234', first_name: 'Dispatcher', last_name: 'User', role: 'dispatcher' },
  { email: 'driver@fleet.demo', password: 'demo1234', first_name: 'Driver', last_name: 'User', role: 'driver' },
  { email: 'mechanic@fleet.demo', password: 'demo1234', first_name: 'Mechanic', last_name: 'User', role: 'mechanic' },
]

const demoDepots = [
  { name: 'Central Depot', address: '123 Main Street, Downtown', latitude: 40.7128, longitude: -74.0060, capacity: 50 },
  { name: 'North Station', address: '456 North Ave, Uptown', latitude: 40.7589, longitude: -73.9851, capacity: 30 },
]

const demoBuses = [
  { bus_number: 'BUS-001', license_plate: 'ABC-1234', make: 'Mercedes', model: 'Sprinter', year: 2022, capacity: 45, fuel_type: 'diesel', status: 'active', current_mileage: 25000 },
  { bus_number: 'BUS-002', license_plate: 'DEF-5678', make: 'Volvo', model: '9700', year: 2021, capacity: 55, fuel_type: 'diesel', status: 'active', current_mileage: 45000 },
  { bus_number: 'BUS-003', license_plate: 'GHI-9012', make: 'BYD', model: 'K9', year: 2023, capacity: 40, fuel_type: 'electric', status: 'active', current_mileage: 12000 },
  { bus_number: 'BUS-004', license_plate: 'JKL-3456', make: 'Mercedes', model: 'Citaro', year: 2020, capacity: 50, fuel_type: 'hybrid', status: 'maintenance', current_mileage: 78000 },
  { bus_number: 'BUS-005', license_plate: 'MNO-7890', make: 'MAN', model: 'Lion City', year: 2022, capacity: 48, fuel_type: 'cng', status: 'active', current_mileage: 32000 },
]

const demoRoutes = [
  { route_number: 'R-101', name: 'Downtown Express', description: 'Express route through downtown area', distance_km: 15.5, estimated_duration: 45 },
  { route_number: 'R-102', name: 'Airport Shuttle', description: 'Direct route to international airport', distance_km: 25.0, estimated_duration: 60 },
  { route_number: 'R-103', name: 'University Loop', description: 'Circular route around university campus', distance_km: 8.2, estimated_duration: 30 },
]

async function seed() {
  console.log('🌱 Starting database seed...\n')

  // Create demo users
  console.log('👤 Creating demo users...')
  for (const user of demoUsers) {
    // First check if user exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers()
    const existingUser = existingUsers?.users.find(u => u.email === user.email)

    if (existingUser) {
      console.log(`  ⏭️  ${user.email} already exists, updating profile...`)
      // Ensure profile exists
      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert({
          id: existingUser.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          status: 'active'
        }, { onConflict: 'id' })

      if (upsertError) {
        console.log(`  ⚠️  Profile update error: ${upsertError.message}`)
      }
      continue
    }

    // Create user with metadata so trigger can use it
    const { data, error } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
      user_metadata: {
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role
      }
    })

    if (error) {
      console.log(`  ❌ ${user.email}: ${error.message}`)
      // Try creating profile manually if user might exist without profile
      console.log(`  🔄 Attempting to create profile manually...`)
    } else if (data.user) {
      console.log(`  ✅ ${user.email} created`)

      // Also create profile manually as backup
      await supabase
        .from('profiles')
        .upsert({
          id: data.user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          status: 'active'
        }, { onConflict: 'id' })
    }
  }

  // Create depots (simple insert, check if exists first)
  console.log('\n🏢 Creating depots...')
  for (const depot of demoDepots) {
    // Check if exists
    const { data: existing } = await supabase
      .from('depots')
      .select('id')
      .eq('name', depot.name)
      .single()

    if (existing) {
      console.log(`  ⏭️  ${depot.name} already exists`)
      continue
    }

    const { error } = await supabase.from('depots').insert(depot)

    if (error) {
      console.log(`  ❌ ${depot.name}: ${error.message}`)
    } else {
      console.log(`  ✅ ${depot.name} created`)
    }
  }

  // Get depot ID
  const { data: allDepots } = await supabase.from('depots').select('id, name')
  const centralDepotId = allDepots?.find(d => d.name === 'Central Depot')?.id

  if (!centralDepotId) {
    console.log('\n❌ Could not find Central Depot ID, cannot create buses and routes')
    return
  }

  // Create buses
  console.log('\n🚌 Creating buses...')
  for (const bus of demoBuses) {
    // Check if exists
    const { data: existing } = await supabase
      .from('buses')
      .select('id')
      .eq('bus_number', bus.bus_number)
      .single()

    if (existing) {
      console.log(`  ⏭️  ${bus.bus_number} already exists`)
      continue
    }

    const { error } = await supabase
      .from('buses')
      .insert({ ...bus, depot_id: centralDepotId })

    if (error) {
      console.log(`  ❌ ${bus.bus_number}: ${error.message}`)
    } else {
      console.log(`  ✅ ${bus.bus_number} - ${bus.make} ${bus.model} created`)
    }
  }

  // Create routes
  console.log('\n🛤️  Creating routes...')
  for (const route of demoRoutes) {
    // Check if exists
    const { data: existing } = await supabase
      .from('routes')
      .select('id')
      .eq('route_number', route.route_number)
      .single()

    if (existing) {
      console.log(`  ⏭️  ${route.route_number} already exists`)
      continue
    }

    const { error } = await supabase
      .from('routes')
      .insert({ ...route, depot_id: centralDepotId })

    if (error) {
      console.log(`  ❌ ${route.route_number}: ${error.message}`)
    } else {
      console.log(`  ✅ ${route.route_number} - ${route.name} created`)
    }
  }

  console.log('\n✨ Seed completed!\n')
  console.log('═══════════════════════════════════════════')
  console.log('  Demo Accounts (password: demo1234)')
  console.log('═══════════════════════════════════════════')
  for (const user of demoUsers) {
    console.log(`  ${user.role.toUpperCase().padEnd(12)} → ${user.email}`)
  }
  console.log('═══════════════════════════════════════════\n')
}

seed().catch(console.error)

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vpqmkcbtkaljocgzrrod.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwcW1rY2J0a2Fsam9jZ3pycm9kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NzY2MTY0MCwiZXhwIjoyMDgzMjM3NjQwfQ.g5rW80ZchjofWabTUQ5v9GXE5iklrqjGEy1I1kJuKDk'

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
})

const demoUsers = [
  { email: 'admin@fleet.demo', password: 'demo1234', first_name: 'Admin', last_name: 'User', role: 'admin' },
  { email: 'dispatcher@fleet.demo', password: 'demo1234', first_name: 'Dispatcher', last_name: 'User', role: 'dispatcher' },
  { email: 'driver@fleet.demo', password: 'demo1234', first_name: 'Driver', last_name: 'User', role: 'driver' },
  { email: 'mechanic@fleet.demo', password: 'demo1234', first_name: 'Mechanic', last_name: 'User', role: 'mechanic' },
]

async function seedUsers() {
  console.log('Step 1: Checking existing users...\n')

  const { data: existingUsers } = await supabase.auth.admin.listUsers()
  console.log('Existing users:', existingUsers?.users?.length || 0)

  // Delete existing demo users first
  for (const user of demoUsers) {
    const existing = existingUsers?.users?.find(u => u.email === user.email)
    if (existing) {
      console.log('Deleting existing user:', user.email)
      await supabase.from('profiles').delete().eq('id', existing.id)
      await supabase.auth.admin.deleteUser(existing.id)
    }
  }

  await new Promise(r => setTimeout(r, 500))

  console.log('\nStep 2: Creating demo users...\n')

  for (const user of demoUsers) {
    console.log('Creating:', user.email)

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
      console.log('  ERROR:', error.message)
      console.log('  Error code:', (error as any).code)
      continue
    }

    if (data.user) {
      console.log('  User ID:', data.user.id)

      // Insert profile manually
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: data.user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          status: 'active'
        }, { onConflict: 'id' })

      if (profileError) {
        console.log('  Profile error:', profileError.message)
      } else {
        console.log('  Profile: OK')
      }
    }
  }

  console.log('\nDone!')
}

seedUsers().catch(console.error)

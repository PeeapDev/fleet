import pg from 'pg'

const client = new pg.Client({
  connectionString: 'postgresql://postgres:User@2023##@db.vpqmkcbtkaljocgzrrod.supabase.co:5432/postgres',
  ssl: { rejectUnauthorized: false }
})

async function run() {
  await client.connect()
  console.log('Connected to database')

  // Drop the trigger
  console.log('Dropping trigger...')
  await client.query('DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users')
  console.log('Trigger dropped')

  await client.end()
  console.log('Done - trigger disabled')
}

run().catch(e => { console.error(e); process.exit(1) })

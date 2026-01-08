import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { SettingsPanel } from './settings-panel'

async function getProfile() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile
}

async function getDepots() {
  const supabase = createClient()
  const { data } = await supabase.from('depots').select('*').order('name')
  return data || []
}

export default async function SettingsPage() {
  const profile = await getProfile()

  if (!profile) {
    redirect('/login')
  }

  // Only admins can access settings
  if (profile.role !== 'admin') {
    redirect('/dashboard')
  }

  const depots = await getDepots()

  return (
    <>
      <Header title="Settings" />
      <div className="p-6">
        <SettingsPanel profile={profile} depots={depots} />
      </div>
    </>
  )
}

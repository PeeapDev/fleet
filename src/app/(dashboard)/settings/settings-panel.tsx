'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, Plus, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import type { Tables } from '@/types/database.types'

interface SettingsPanelProps {
  profile: Tables<'profiles'>
  depots: Tables<'depots'>[]
}

export function SettingsPanel({ profile, depots: initialDepots }: SettingsPanelProps) {
  const router = useRouter()
  const supabase = createClient()
  const [depots, setDepots] = useState(initialDepots)
  const [showDepotForm, setShowDepotForm] = useState(false)
  const [editingDepot, setEditingDepot] = useState<Tables<'depots'> | null>(null)
  const [depotForm, setDepotForm] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    capacity: '',
  })
  const [loading, setLoading] = useState(false)

  const handleDepotSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const data = {
      name: depotForm.name,
      address: depotForm.address,
      latitude: parseFloat(depotForm.latitude),
      longitude: parseFloat(depotForm.longitude),
      capacity: parseInt(depotForm.capacity),
    }

    try {
      if (editingDepot) {
        const { error } = await supabase
          .from('depots')
          .update(data)
          .eq('id', editingDepot.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('depots').insert(data)
        if (error) throw error
      }

      setShowDepotForm(false)
      setEditingDepot(null)
      setDepotForm({ name: '', address: '', latitude: '', longitude: '', capacity: '' })
      router.refresh()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEditDepot = (depot: Tables<'depots'>) => {
    setEditingDepot(depot)
    setDepotForm({
      name: depot.name,
      address: depot.address,
      latitude: depot.latitude.toString(),
      longitude: depot.longitude.toString(),
      capacity: depot.capacity.toString(),
    })
    setShowDepotForm(true)
  }

  const handleDeleteDepot = async (id: string) => {
    if (!confirm('Are you sure you want to delete this depot?')) return

    const { error } = await supabase.from('depots').delete().eq('id', id)
    if (error) {
      alert('Failed to delete: ' + error.message)
    } else {
      router.refresh()
    }
  }

  return (
    <div className="max-w-4xl space-y-8">
      {/* Profile Section */}
      <section className="card p-6">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Profile</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Name</p>
            <p className="font-medium">{profile.first_name} {profile.last_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-medium">{profile.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Role</p>
            <p className="font-medium capitalize">{profile.role}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <p className="font-medium capitalize">{profile.status}</p>
          </div>
        </div>
      </section>

      {/* Depots Section */}
      <section className="card">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Depots</h2>
          <Button size="sm" onClick={() => setShowDepotForm(true)}>
            <Plus className="h-4 w-4" />
            Add Depot
          </Button>
        </div>
        <div className="divide-y divide-gray-200">
          {depots.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              No depots configured
            </div>
          ) : (
            depots.map((depot) => (
              <div key={depot.id} className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                    <Building2 className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium">{depot.name}</p>
                    <p className="text-sm text-gray-500">{depot.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">
                    Capacity: {depot.capacity}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditDepot(depot)}
                      className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteDepot(depot.id)}
                      className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Depot Form Modal */}
      <Modal
        open={showDepotForm}
        onClose={() => {
          setShowDepotForm(false)
          setEditingDepot(null)
          setDepotForm({ name: '', address: '', latitude: '', longitude: '', capacity: '' })
        }}
        title={editingDepot ? 'Edit Depot' : 'Add Depot'}
      >
        <form onSubmit={handleDepotSubmit} className="space-y-4">
          <Input
            label="Name"
            value={depotForm.name}
            onChange={(e) => setDepotForm({ ...depotForm, name: e.target.value })}
            required
          />
          <Input
            label="Address"
            value={depotForm.address}
            onChange={(e) => setDepotForm({ ...depotForm, address: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Latitude"
              type="number"
              step="any"
              value={depotForm.latitude}
              onChange={(e) => setDepotForm({ ...depotForm, latitude: e.target.value })}
              required
            />
            <Input
              label="Longitude"
              type="number"
              step="any"
              value={depotForm.longitude}
              onChange={(e) => setDepotForm({ ...depotForm, longitude: e.target.value })}
              required
            />
          </div>
          <Input
            label="Capacity (buses)"
            type="number"
            value={depotForm.capacity}
            onChange={(e) => setDepotForm({ ...depotForm, capacity: e.target.value })}
            required
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowDepotForm(false)
                setEditingDepot(null)
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {editingDepot ? 'Update' : 'Add'} Depot
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

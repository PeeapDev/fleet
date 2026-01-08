'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

interface FuelFormProps {
  busId: string
  currentMileage: number
  onSuccess: () => void
  onCancel: () => void
}

export function FuelForm({ busId, currentMileage, onSuccess, onCancel }: FuelFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    liters: '',
    cost_per_liter: '',
    mileage: currentMileage.toString(),
  })

  const totalCost = formData.liters && formData.cost_per_liter
    ? (parseFloat(formData.liters) * parseFloat(formData.cost_per_liter)).toFixed(2)
    : '0.00'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.from('fuel_records').insert({
      bus_id: busId,
      liters: parseFloat(formData.liters),
      cost_per_liter: parseFloat(formData.cost_per_liter),
      total_cost: parseFloat(totalCost),
      mileage: parseInt(formData.mileage),
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      // Also update bus mileage if higher
      if (parseInt(formData.mileage) > currentMileage) {
        await supabase
          .from('buses')
          .update({ current_mileage: parseInt(formData.mileage) })
          .eq('id', busId)
      }
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Liters</label>
          <input
            type="number"
            step="0.01"
            className="input mt-1"
            value={formData.liters}
            onChange={(e) => setFormData({ ...formData, liters: e.target.value })}
            required
            placeholder="e.g., 50.5"
          />
        </div>

        <div>
          <label className="label">Cost per Liter</label>
          <input
            type="number"
            step="0.01"
            className="input mt-1"
            value={formData.cost_per_liter}
            onChange={(e) => setFormData({ ...formData, cost_per_liter: e.target.value })}
            required
            placeholder="e.g., 1.85"
          />
        </div>
      </div>

      <div>
        <label className="label">Mileage at Fueling</label>
        <input
          type="number"
          className="input mt-1"
          value={formData.mileage}
          onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
          required
        />
      </div>

      <div className="rounded-lg bg-gray-50 p-4">
        <div className="flex justify-between">
          <span className="text-gray-600">Total Cost:</span>
          <span className="text-xl font-bold text-gray-900">${totalCost}</span>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Add Fuel Record
        </Button>
      </div>
    </form>
  )
}

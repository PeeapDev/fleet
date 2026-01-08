'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { Tables, FuelType, BusStatus } from '@/types/database.types'

const busSchema = z.object({
  bus_number: z.string().min(1, 'Bus number is required'),
  license_plate: z.string().min(1, 'License plate is required'),
  make: z.string().min(1, 'Make is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.coerce.number().min(1990).max(new Date().getFullYear() + 1),
  capacity: z.coerce.number().min(1, 'Capacity must be at least 1'),
  fuel_type: z.enum(['diesel', 'electric', 'hybrid', 'cng']),
  status: z.enum(['active', 'maintenance', 'out_of_service', 'retired']),
  current_mileage: z.coerce.number().min(0),
  depot_id: z.string().min(1, 'Depot is required'),
})

type BusFormData = z.infer<typeof busSchema>

interface BusFormProps {
  bus?: Tables<'buses'>
  depots: { id: string; name: string }[]
  onSuccess: () => void
  onCancel: () => void
}

export function BusForm({ bus, depots, onSuccess, onCancel }: BusFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusFormData>({
    resolver: zodResolver(busSchema),
    defaultValues: bus ? {
      bus_number: bus.bus_number,
      license_plate: bus.license_plate,
      make: bus.make,
      model: bus.model,
      year: bus.year,
      capacity: bus.capacity,
      fuel_type: bus.fuel_type,
      status: bus.status,
      current_mileage: bus.current_mileage,
      depot_id: bus.depot_id,
    } : {
      status: 'active',
      current_mileage: 0,
      fuel_type: 'diesel',
    },
  })

  const onSubmit = async (data: BusFormData) => {
    setLoading(true)
    setError(null)

    try {
      if (bus) {
        const { error } = await supabase
          .from('buses')
          .update(data)
          .eq('id', bus.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('buses').insert(data)
        if (error) throw error
      }
      onSuccess()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Bus Number"
          {...register('bus_number')}
          error={errors.bus_number?.message}
          placeholder="e.g., BUS-001"
        />
        <Input
          label="License Plate"
          {...register('license_plate')}
          error={errors.license_plate?.message}
          placeholder="e.g., ABC-1234"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Input
          label="Make"
          {...register('make')}
          error={errors.make?.message}
          placeholder="e.g., Mercedes"
        />
        <Input
          label="Model"
          {...register('model')}
          error={errors.model?.message}
          placeholder="e.g., Sprinter"
        />
        <Input
          label="Year"
          type="number"
          {...register('year')}
          error={errors.year?.message}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Capacity (seats)"
          type="number"
          {...register('capacity')}
          error={errors.capacity?.message}
        />
        <Input
          label="Current Mileage (km)"
          type="number"
          {...register('current_mileage')}
          error={errors.current_mileage?.message}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Select
          label="Fuel Type"
          {...register('fuel_type')}
          error={errors.fuel_type?.message}
          options={[
            { value: 'diesel', label: 'Diesel' },
            { value: 'electric', label: 'Electric' },
            { value: 'hybrid', label: 'Hybrid' },
            { value: 'cng', label: 'CNG' },
          ]}
        />
        <Select
          label="Status"
          {...register('status')}
          error={errors.status?.message}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'maintenance', label: 'Maintenance' },
            { value: 'out_of_service', label: 'Out of Service' },
            { value: 'retired', label: 'Retired' },
          ]}
        />
        <Select
          label="Depot"
          {...register('depot_id')}
          error={errors.depot_id?.message}
          options={[
            { value: '', label: 'Select depot...' },
            ...depots.map(d => ({ value: d.id, label: d.name })),
          ]}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {bus ? 'Update Bus' : 'Add Bus'}
        </Button>
      </div>
    </form>
  )
}

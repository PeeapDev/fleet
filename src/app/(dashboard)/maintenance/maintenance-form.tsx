'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

const maintenanceSchema = z.object({
  bus_id: z.string().min(1, 'Bus is required'),
  type: z.enum(['routine', 'repair', 'inspection', 'emergency']),
  description: z.string().min(1, 'Description is required'),
  mileage_at_service: z.coerce.number().min(0),
  cost: z.coerce.number().min(0),
  scheduled_date: z.string().min(1, 'Scheduled date is required'),
  status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']),
  notes: z.string().optional(),
})

type MaintenanceFormData = z.infer<typeof maintenanceSchema>

interface MaintenanceFormProps {
  buses: { id: string; bus_number: string }[]
  onSuccess: () => void
  onCancel: () => void
}

export function MaintenanceForm({ buses, onSuccess, onCancel }: MaintenanceFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MaintenanceFormData>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      type: 'routine',
      status: 'scheduled',
      cost: 0,
      mileage_at_service: 0,
    },
  })

  const onSubmit = async (data: MaintenanceFormData) => {
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.from('maintenance_records').insert(data)
      if (error) throw error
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
        <Select
          label="Bus"
          {...register('bus_id')}
          error={errors.bus_id?.message}
          options={[
            { value: '', label: 'Select bus...' },
            ...buses.map(b => ({ value: b.id, label: b.bus_number })),
          ]}
        />
        <Select
          label="Type"
          {...register('type')}
          error={errors.type?.message}
          options={[
            { value: 'routine', label: 'Routine' },
            { value: 'repair', label: 'Repair' },
            { value: 'inspection', label: 'Inspection' },
            { value: 'emergency', label: 'Emergency' },
          ]}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
        <textarea
          {...register('description')}
          className="flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Describe the maintenance work..."
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Input
          label="Scheduled Date"
          type="date"
          {...register('scheduled_date')}
          error={errors.scheduled_date?.message}
        />
        <Input
          label="Mileage"
          type="number"
          {...register('mileage_at_service')}
          error={errors.mileage_at_service?.message}
        />
        <Input
          label="Estimated Cost ($)"
          type="number"
          step="0.01"
          {...register('cost')}
          error={errors.cost?.message}
        />
      </div>

      <Select
        label="Status"
        {...register('status')}
        error={errors.status?.message}
        options={[
          { value: 'scheduled', label: 'Scheduled' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
        ]}
      />

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Notes (optional)</label>
        <textarea
          {...register('notes')}
          className="flex min-h-[60px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Additional notes..."
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Schedule Maintenance
        </Button>
      </div>
    </form>
  )
}

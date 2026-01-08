'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

const assignmentSchema = z.object({
  bus_id: z.string().min(1, 'Bus is required'),
  driver_id: z.string().min(1, 'Driver is required'),
  route_id: z.string().min(1, 'Route is required'),
  scheduled_start: z.string().min(1, 'Start time is required'),
  scheduled_end: z.string().min(1, 'End time is required'),
  status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']),
})

type AssignmentFormData = z.infer<typeof assignmentSchema>

interface AssignmentFormProps {
  buses: { id: string; bus_number: string }[]
  drivers: { id: string; profiles: { first_name: string; last_name: string } | null }[]
  routes: { id: string; name: string; route_number: string }[]
  onSuccess: () => void
  onCancel: () => void
}

export function AssignmentForm({ buses, drivers, routes, onSuccess, onCancel }: AssignmentFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      status: 'scheduled',
    },
  })

  const onSubmit = async (data: AssignmentFormData) => {
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.from('assignments').insert({
        ...data,
        scheduled_start: new Date(data.scheduled_start).toISOString(),
        scheduled_end: new Date(data.scheduled_end).toISOString(),
      })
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

      <Select
        label="Route"
        {...register('route_id')}
        error={errors.route_id?.message}
        options={[
          { value: '', label: 'Select route...' },
          ...routes.map(r => ({ value: r.id, label: `${r.route_number} - ${r.name}` })),
        ]}
      />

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
          label="Driver"
          {...register('driver_id')}
          error={errors.driver_id?.message}
          options={[
            { value: '', label: 'Select driver...' },
            ...drivers.map(d => ({
              value: d.id,
              label: `${d.profiles?.first_name} ${d.profiles?.last_name}`,
            })),
          ]}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Scheduled Start"
          type="datetime-local"
          {...register('scheduled_start')}
          error={errors.scheduled_start?.message}
        />
        <Input
          label="Scheduled End"
          type="datetime-local"
          {...register('scheduled_end')}
          error={errors.scheduled_end?.message}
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

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Create Assignment
        </Button>
      </div>
    </form>
  )
}

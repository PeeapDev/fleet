'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { Tables } from '@/types/database.types'

const routeSchema = z.object({
  route_number: z.string().min(1, 'Route number is required'),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  depot_id: z.string().min(1, 'Depot is required'),
  status: z.enum(['active', 'suspended', 'discontinued']),
  distance_km: z.coerce.number().min(0.1, 'Distance must be greater than 0'),
  estimated_duration: z.coerce.number().min(1, 'Duration must be at least 1 minute'),
})

type RouteFormData = z.infer<typeof routeSchema>

interface RouteFormProps {
  route?: Tables<'routes'>
  depots: { id: string; name: string }[]
  onSuccess: () => void
  onCancel: () => void
}

export function RouteForm({ route, depots, onSuccess, onCancel }: RouteFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RouteFormData>({
    resolver: zodResolver(routeSchema),
    defaultValues: route ? {
      route_number: route.route_number,
      name: route.name,
      description: route.description || '',
      depot_id: route.depot_id,
      status: route.status,
      distance_km: route.distance_km,
      estimated_duration: route.estimated_duration,
    } : {
      status: 'active',
    },
  })

  const onSubmit = async (data: RouteFormData) => {
    setLoading(true)
    setError(null)

    try {
      if (route) {
        const { error } = await supabase
          .from('routes')
          .update(data)
          .eq('id', route.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('routes').insert(data)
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
          label="Route Number"
          {...register('route_number')}
          error={errors.route_number?.message}
          placeholder="e.g., R-001"
        />
        <Input
          label="Name"
          {...register('name')}
          error={errors.name?.message}
          placeholder="e.g., Downtown Express"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
        <textarea
          {...register('description')}
          className="flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Optional description..."
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Input
          label="Distance (km)"
          type="number"
          step="0.1"
          {...register('distance_km')}
          error={errors.distance_km?.message}
        />
        <Input
          label="Duration (minutes)"
          type="number"
          {...register('estimated_duration')}
          error={errors.estimated_duration?.message}
        />
        <Select
          label="Status"
          {...register('status')}
          error={errors.status?.message}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'suspended', label: 'Suspended' },
            { value: 'discontinued', label: 'Discontinued' },
          ]}
        />
      </div>

      <Select
        label="Depot"
        {...register('depot_id')}
        error={errors.depot_id?.message}
        options={[
          { value: '', label: 'Select depot...' },
          ...depots.map(d => ({ value: d.id, label: d.name })),
        ]}
      />

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {route ? 'Update Route' : 'Add Route'}
        </Button>
      </div>
    </form>
  )
}

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ArrowLeft, Route as RouteIcon, MapPin, Clock, Building2 } from 'lucide-react'
import { getStatusColor } from '@/lib/utils'

async function getRoute(id: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('routes')
    .select(`
      *,
      depot:depots(id, name, address),
      stops:route_stops(*)
    `)
    .eq('id', id)
    .single()

  if (error || !data) return null
  return data
}

export default async function RouteDetailPage({ params }: { params: { id: string } }) {
  const route = await getRoute(params.id)

  if (!route) {
    notFound()
  }

  const stops = (route.stops as any[]).sort((a, b) => a.sequence - b.sequence)

  return (
    <>
      <Header title={`Route ${route.route_number}`} />
      <div className="p-6">
        {/* Back button */}
        <Link
          href="/routes"
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Routes
        </Link>

        <div className="grid grid-cols-3 gap-6">
          {/* Main info */}
          <div className="col-span-2 space-y-6">
            {/* Route Card */}
            <div className="card p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-purple-100">
                    <RouteIcon className="h-7 w-7 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{route.name}</h2>
                    <p className="text-gray-500">{route.route_number}</p>
                  </div>
                </div>
                <span className={`badge ${getStatusColor(route.status)}`}>
                  {route.status}
                </span>
              </div>

              {route.description && (
                <p className="mt-4 text-gray-600">{route.description}</p>
              )}

              <div className="mt-6 grid grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <MapPin className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Distance</p>
                    <p className="font-medium">{route.distance_km} km</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                    <Clock className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Duration</p>
                    <p className="font-medium">{route.estimated_duration} min</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                    <Building2 className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Depot</p>
                    <p className="font-medium">{route.depot?.name || '-'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Route Stops */}
            <div className="card">
              <div className="border-b border-gray-200 px-6 py-4">
                <h3 className="font-semibold text-gray-900">Route Stops ({stops.length})</h3>
              </div>
              <div className="p-6">
                {stops.length === 0 ? (
                  <div className="py-8 text-center text-gray-500">
                    No stops defined for this route
                  </div>
                ) : (
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />

                    <div className="space-y-4">
                      {stops.map((stop: any, index: number) => (
                        <div key={stop.id} className="relative flex items-start gap-4 pl-10">
                          {/* Timeline dot */}
                          <div className={`absolute left-2 flex h-5 w-5 items-center justify-center rounded-full ${
                            index === 0 ? 'bg-green-500' :
                            index === stops.length - 1 ? 'bg-red-500' :
                            'bg-primary-500'
                          }`}>
                            <span className="text-[10px] font-bold text-white">{stop.sequence}</span>
                          </div>

                          <div className="flex-1 rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                              <p className="font-medium">{stop.name}</p>
                              <span className="text-xs text-gray-500">
                                {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="card p-6">
              <h3 className="mb-4 font-semibold text-gray-900">Route Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Stops</span>
                  <span className="font-medium">{stops.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Distance</span>
                  <span className="font-medium">{route.distance_km} km</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Est. Duration</span>
                  <span className="font-medium">{route.estimated_duration} min</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Avg Speed</span>
                  <span className="font-medium">
                    {(route.distance_km / (route.estimated_duration / 60)).toFixed(1)} km/h
                  </span>
                </div>
              </div>
            </div>

            {/* Map placeholder */}
            <div className="card overflow-hidden">
              <div className="aspect-video bg-gray-100 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MapPin className="mx-auto h-8 w-8 mb-2" />
                  <p className="text-sm">Map view coming soon</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

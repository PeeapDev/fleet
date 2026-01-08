'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Bus, MapPin, Wifi, WifiOff } from 'lucide-react'

interface BusLocation {
  id: string
  bus_id: string
  latitude: number
  longitude: number
  speed: number | null
  heading: number | null
  recorded_at: string
}

interface ActiveBus {
  id: string
  bus_number: string
  status: string
  assignments: {
    id: string
    status: string
    route: { name: string; route_number: string } | null
  }[]
}

interface TrackingMapProps {
  initialBuses: ActiveBus[]
  initialLocations: BusLocation[]
}

export function TrackingMap({ initialBuses, initialLocations }: TrackingMapProps) {
  const supabase = createClient()
  const [buses] = useState(initialBuses)
  const [locations, setLocations] = useState<Map<string, BusLocation>>(
    new Map(initialLocations.map(loc => [loc.bus_id, loc]))
  )
  const [connected, setConnected] = useState(false)
  const [selectedBus, setSelectedBus] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [MapComponents, setMapComponents] = useState<any>(null)

  // Load map components on client only
  useEffect(() => {
    setMounted(true)

    // Dynamically import Leaflet and its CSS
    Promise.all([
      import('react-leaflet'),
      import('leaflet'),
      import('leaflet/dist/leaflet.css')
    ]).then(([reactLeaflet, L]) => {
      // Fix default marker icons
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      })
      setMapComponents(reactLeaflet)
    })
  }, [])

  // Subscribe to real-time location updates
  useEffect(() => {
    const channel = supabase
      .channel('bus_locations')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bus_locations',
        },
        (payload) => {
          const newLocation = payload.new as BusLocation
          setLocations(prev => {
            const updated = new Map(prev)
            updated.set(newLocation.bus_id, newLocation)
            return updated
          })
        }
      )
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  const getBusLocation = useCallback((busId: string) => {
    return locations.get(busId)
  }, [locations])

  // Default center (can be configured)
  const defaultCenter: [number, number] = [40.7128, -74.0060] // NYC

  return (
    <div className="relative h-full">
      {/* Connection status */}
      <div className="absolute top-4 right-4 z-[1000] flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-lg">
        {connected ? (
          <>
            <Wifi className="h-4 w-4 text-green-500" />
            <span className="text-sm text-green-700">Live</span>
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-500">Connecting...</span>
          </>
        )}
      </div>

      {/* Bus list sidebar */}
      <div className="absolute top-4 left-4 z-[1000] w-72 max-h-[calc(100%-2rem)] overflow-auto rounded-lg bg-white shadow-lg">
        <div className="border-b border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900">Active Buses ({buses.length})</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {buses.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No active buses
            </div>
          ) : (
            buses.map((bus) => {
              const location = getBusLocation(bus.id)
              const assignment = bus.assignments[0]
              return (
                <button
                  key={bus.id}
                  onClick={() => setSelectedBus(bus.id)}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                    selectedBus === bus.id ? 'bg-primary-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      location ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      <Bus className={`h-5 w-5 ${
                        location ? 'text-green-600' : 'text-gray-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{bus.bus_number}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {assignment?.route?.name || 'No route'}
                      </p>
                    </div>
                    {location && (
                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          {location.speed ? `${location.speed.toFixed(0)} km/h` : '-'}
                        </p>
                      </div>
                    )}
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Map */}
      <div className="h-full w-full">
        {mounted && MapComponents ? (
          <MapComponents.MapContainer
            center={defaultCenter}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
          >
            <MapComponents.TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {buses.map((bus) => {
              const location = getBusLocation(bus.id)
              if (!location) return null

              return (
                <MapComponents.Marker
                  key={bus.id}
                  position={[location.latitude, location.longitude]}
                >
                  <MapComponents.Popup>
                    <div className="p-2">
                      <p className="font-bold">{bus.bus_number}</p>
                      <p className="text-sm text-gray-600">
                        {bus.assignments[0]?.route?.name}
                      </p>
                      {location.speed && (
                        <p className="text-sm">Speed: {location.speed.toFixed(0)} km/h</p>
                      )}
                      <p className="text-xs text-gray-400">
                        Updated: {new Date(location.recorded_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </MapComponents.Popup>
                </MapComponents.Marker>
              )
            })}
          </MapComponents.MapContainer>
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Loading map...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

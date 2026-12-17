
import { useEffect, useState } from 'react'

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet'

import { supabase } from './supabase'
import 'leaflet/dist/leaflet.css'

// Automatically fit map to shipment locations
function FitMap({ shipments }) {
  const map = useMap()

  useEffect(() => {
    if (shipments.length > 0) {
      const bounds = shipments.map((s) => [
        Number(s.latitude),
        Number(s.longitude)
      ])

      map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 10
      })
    }
  }, [shipments, map])

  return null
}

function ShipmentMap() {
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch initial shipment data
  useEffect(() => {
    let active = true

    async function fetchShipments() {
      const { data, error } = await supabase
        .from('shipments')
        .select('*')

      if (!active) return

      if (error) {
        console.error('Supabase error:', error.message)
        setError(error.message)
      } else {
        console.log('Loaded shipments:', data)
        setShipments(data || [])
      }

      setLoading(false)
    }

    fetchShipments()

    // Listen for live database changes
    const channel = supabase
      .channel('live-shipment-tracking')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shipments'
        },
        (payload) => {
          console.log('Live shipment update:', payload)

          if (payload.eventType === 'UPDATE') {
            setShipments((previous) =>
              previous.map((shipment) =>
                shipment.id === payload.new.id
                  ? payload.new
                  : shipment
              )
            )
          }

          if (payload.eventType === 'INSERT') {
            setShipments((previous) => [
              ...previous,
              payload.new
            ])
          }

          if (payload.eventType === 'DELETE') {
            setShipments((previous) =>
              previous.filter(
                (shipment) =>
                  shipment.id !== payload.old.id
              )
            )
          }
        }
      )
      .subscribe((status) => {
        console.log('Realtime connection:', status)
      })

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [])

  if (loading) {
    return <p>Loading live shipment locations...</p>
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        Unable to load shipments: {error}
      </div>
    )
  }

  // Keep only shipments with valid coordinates
  const mappedShipments = shipments.filter((s) => {
    const lat = Number(s.latitude)
    const lng = Number(s.longitude)

    return (
      s.latitude !== null &&
      s.longitude !== null &&
      s.latitude !== '' &&
      s.longitude !== '' &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 && lat <= 90 &&
      lng >= -180 && lng <= 180
    )
  })

  return (
    <div className="map-container">

      {mappedShipments.length === 0 ? (
        <div className="alert alert-warning">
          No shipments with valid coordinates.
          Check Supabase data and permissions.
        </div>
      ) : (
        <MapContainer
          center={[12.9716, 77.5946]}
          zoom={7}
          scrollWheelZoom={true}
          style={{
            height: '400px',
            width: '100%'
          }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitMap shipments={mappedShipments} />

          {mappedShipments.map((shipment) => {
            const markerColor =
              shipment.status === 'Delayed'
                ? 'red'
                : shipment.status === 'Delivered'
                ? 'green'
                : shipment.status === 'Pending'
                ? 'orange'
                : 'blue'

            return (
              <CircleMarker
                key={shipment.id}
                center={[
                  Number(shipment.latitude),
                  Number(shipment.longitude)
                ]}
                radius={9}
                pathOptions={{
                  color: markerColor,
                  fillColor: markerColor,
                  fillOpacity: 0.85
                }}
              >
                <Popup>
                  <strong>
                    {shipment.tracking_code}
                  </strong>
                  <br />

                  {shipment.origin} → {shipment.destination}
                  <br />

                  Location: {shipment.current_location}
                  <br />

                  Status: {shipment.status}
                  <br />

                  Coordinates:
                  {Number(shipment.latitude).toFixed(4)},
                  {' '}
                  {Number(shipment.longitude).toFixed(4)}
                </Popup>
              </CircleMarker>
            )
          })}
        </MapContainer>
      )}

      <p className="mt-2">
        <strong>Live shipment locations:</strong>{' '}
        {mappedShipments.length} / {shipments.length}
      </p>

      <div className="d-flex flex-wrap gap-3 mt-2">
        <span>🔵 In Transit</span>
        <span>🟠 Pending</span>
        <span>🔴 Delayed</span>
        <span>🟢 Delivered</span>
      </div>

    </div>
  )
}

export default ShipmentMap

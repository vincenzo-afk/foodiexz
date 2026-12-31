"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"
import { createMap, DELHI, pinIcon } from "./mapBase"

type Point = { lat: number; lng: number }

interface OrderMapProps {
  restaurant: Point | null
  delivery: Point | null
  route: Point[] | null
  rider: Point | null
}

const riderIcon = () =>
  L.divIcon({
    className: "rider-marker",
    html: '<div class="relative size-10"><span class="absolute inset-0 animate-ping rounded-full bg-primary/30"></span><span class="absolute inset-1.5 flex items-center justify-center rounded-full bg-white text-base shadow-lg">🛵</span></div>',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  })

/** Delivery map. Endpoints and route are drawn once; only the rider marker moves between polls. */
export default function OrderMap({ restaurant, delivery, route, rider }: OrderMapProps) {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const riderMarker = useRef<L.Marker | null>(null)

  useEffect(() => {
    const instance = createMap(container.current!, DELHI, 13)
    map.current = instance
    return () => {
      instance.remove()
      map.current = null
      riderMarker.current = null
    }
  }, [])

  // A serialized key keeps polling (new but equal objects) from redrawing or resetting the user's zoom.
  const shapeKey = JSON.stringify([restaurant, delivery, route])
  useEffect(() => {
    const [from, to, path] = JSON.parse(shapeKey) as [Point | null, Point | null, Point[] | null]
    const layer = L.featureGroup()
    if (from) L.marker(from, { icon: pinIcon("🏪") }).addTo(layer)
    if (to) L.marker(to, { icon: pinIcon("🏠", "var(--accent)") }).addTo(layer)
    const line = path?.length ? path : from && to ? [from, to] : []
    if (line.length > 1) L.polyline(line, { className: "stroke-primary", weight: 5, opacity: 0.85, lineCap: "round" }).addTo(layer)
    if (!map.current || layer.getLayers().length === 0) return
    layer.addTo(map.current)
    map.current.fitBounds(layer.getBounds(), { padding: [40, 40], maxZoom: 16 })
    return () => {
      layer.remove()
    }
  }, [shapeKey])

  const lat = rider?.lat
  const lng = rider?.lng
  useEffect(() => {
    if (lat === undefined || lng === undefined) {
      riderMarker.current?.remove()
      riderMarker.current = null
    } else if (riderMarker.current) {
      riderMarker.current.setLatLng([lat, lng])
    } else if (map.current) {
      riderMarker.current = L.marker([lat, lng], { icon: riderIcon(), zIndexOffset: 100 }).addTo(map.current)
    }
  }, [lat, lng])

  return <div ref={container} className="isolate h-80 w-full rounded-xl border border-border sm:h-96" />
}

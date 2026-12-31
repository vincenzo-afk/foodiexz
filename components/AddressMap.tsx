"use client"

import { useEffect, useRef, useState } from "react"
import type L from "leaflet"
import { marker as createMarker } from "leaflet"
import { createMap, DELHI, pinIcon } from "./mapBase"

type Point = { lat: number; lng: number }

async function lookUpArea({ lat, lng }: Point): Promise<string> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`)
    const a = (await res.json())?.address ?? {}
    return [a.suburb || a.neighbourhood || a.quarter, a.city || a.town || a.village || a.state].filter(Boolean).join(", ")
  } catch {
    return "" // The picker works without a label.
  }
}

/** Tap or drag to choose a delivery pin. */
export default function AddressMap({ position, onSelect }: { position: Point | null; onSelect: (pos: Point) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const marker = useRef<L.Marker | null>(null)
  const select = useRef<(pos: Point) => void>(() => undefined)
  const [area, setArea] = useState("")

  useEffect(() => {
    select.current = ({ lat, lng }) => {
      onSelect({ lat, lng })
      void lookUpArea({ lat, lng }).then(setArea)
    }
  }, [onSelect])

  useEffect(() => {
    const instance = createMap(container.current!, DELHI, 14)
    instance.on("click", (e) => select.current(e.latlng))
    map.current = instance
    return () => {
      instance.remove()
      map.current = null
      marker.current = null
    }
  }, [])

  useEffect(() => {
    if (!map.current) return
    if (!position) {
      marker.current?.remove()
      marker.current = null
      return
    }
    if (!marker.current) {
      const pin = createMarker(position, { icon: pinIcon("📍"), draggable: true }).addTo(map.current)
      pin.on("dragend", () => select.current(pin.getLatLng()))
      marker.current = pin
    }
    marker.current.setLatLng(position)
    map.current.panTo(position)
  }, [position])

  return (
    <div className="relative isolate overflow-hidden rounded-xl border border-border">
      <div ref={container} className="h-64 w-full" />
      <p className="pointer-events-none absolute bottom-2 left-2 z-1000 rounded-lg border border-border bg-card px-3 py-1.5 text-xs shadow-sm">
        {position ? area || "Pin set" : "Tap the map to set your location"}
      </p>
    </div>
  )
}

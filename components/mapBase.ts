import L from "leaflet"
import "leaflet/dist/leaflet.css"

export const DELHI: L.LatLngTuple = [28.6139, 77.209]

export function createMap(container: HTMLElement, center: L.LatLngExpression, zoom: number) {
  const map = L.map(container, { zoomControl: false }).setView(center, zoom)
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map)
  L.control.zoom({ position: "bottomright" }).addTo(map)
  return map
}

export function pinIcon(emoji: string, color = "var(--primary)") {
  return L.divIcon({
    className: "",
    html: `<div style="width:36px;height:36px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgb(0 0 0/.35);border:2px solid #fff"><span style="transform:rotate(45deg);font-size:16px;line-height:1">${emoji}</span></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
  })
}

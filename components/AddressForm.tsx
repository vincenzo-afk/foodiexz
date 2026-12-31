"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import { useStore, type Address } from "@/store/useStore"
import { Button } from "./ui/button"
import { Input } from "./ui/input"

// Leaflet needs the browser and is only worth downloading once this form is open.
const AddressMap = dynamic(() => import("./AddressMap"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-muted" />,
})

/** Creates or edits an address and refreshes the saved list. */
export function AddressForm({ address, onDone }: { address?: Address; onDone: () => void }) {
  const refreshAddresses = useStore((s) => s.refreshAddresses)
  const [pin, setPin] = useState(address?.lat != null && address.lng != null ? { lat: address.lat, lng: address.lng } : null)
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = { ...Object.fromEntries(new FormData(e.currentTarget)), ...pin }
    setSaving(true)
    try {
      if (address) await api.updateAddress(address.id, data)
      else await api.createAddress(data)
      await refreshAddresses()
      toast.success(address ? "Address updated" : "Address added")
      onDone()
    } catch (error) {
      toast.error(errorMessage(error, "Could not save the address"))
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="animate-rise space-y-3 rounded-xl border border-border bg-card p-4">
      <h2 className="font-medium">{address ? "Edit address" : "New address"}</h2>
      <select
        name="type"
        aria-label="Address type"
        defaultValue={address?.type ?? "Home"}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
      >
        <option>Home</option>
        <option>Work</option>
        <option>Other</option>
      </select>
      <Input name="address" aria-label="Address" placeholder="House no., street, area, locality" defaultValue={address?.address} required />
      <Input name="landmark" aria-label="Landmark" placeholder="Landmark (optional)" defaultValue={address?.landmark} />
      <AddressMap position={pin} onSelect={setPin} />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={saving}>
          {saving ? "Saving..." : "Save address"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

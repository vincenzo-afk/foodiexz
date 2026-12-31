"use client"

import { useEffect, useState } from "react"
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import { useStore, type Address } from "@/store/useStore"
import { AddressForm } from "../AddressForm"
import { PageTitle } from "../InfoPage"
import { RequireAuth } from "../States"
import { Button } from "../ui/button"

function AddressList() {
  const addresses = useStore((s) => s.user!.addresses)
  const refreshAddresses = useStore((s) => s.refreshAddresses)
  const [editing, setEditing] = useState<Address | "new" | null>(null)

  useEffect(() => {
    void refreshAddresses().catch(() => undefined)
  }, [refreshAddresses])

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action()
      await refreshAddresses()
      toast.success(success)
    } catch (error) {
      toast.error(errorMessage(error, "Could not update the address"))
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-8">
      <div className="flex items-center justify-between">
        <PageTitle back="/profile">Saved addresses</PageTitle>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus /> Add address
        </Button>
      </div>

      {editing && (
        <AddressForm
          key={editing === "new" ? "new" : editing.id}
          address={editing === "new" ? undefined : editing}
          onDone={() => setEditing(null)}
        />
      )}
      {addresses.length === 0 && !editing && <p className="py-10 text-center text-muted-foreground">No saved addresses yet.</p>}

      <ul className="stagger space-y-3">
        {addresses.map((a) => (
          <li key={a.id} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {a.type}
                {a.isDefault && <span className="ml-2 rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">Default</span>}
              </p>
              <p className="text-muted-foreground">{a.address}</p>
              {a.landmark && <p className="text-xs text-muted-foreground">Near {a.landmark}</p>}
              {!a.isDefault && (
                <button
                  type="button"
                  onClick={() => void run(() => api.setDefaultAddress(a.id), "Default address updated")}
                  className="mt-1 text-xs text-primary hover:underline"
                >
                  Set as default
                </button>
              )}
            </div>
            <button type="button" aria-label={`Edit ${a.type} address`} onClick={() => setEditing(a)} className="press p-1.5 text-muted-foreground hover:text-foreground">
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${a.type} address`}
              onClick={() => void run(() => api.deleteAddress(a.id), "Address deleted")}
              className="press p-1.5 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Addresses() {
  return (
    <RequireAuth icon={MapPin} text="Manage your addresses by signing in.">
      <AddressList />
    </RequireAuth>
  )
}

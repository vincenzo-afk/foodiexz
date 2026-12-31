"use client"

import { useEffect, useState } from "react"
import { CalendarClock, Clock3, MapPin, XCircle } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import type { DbScheduledOrder } from "@/lib/db"
import { selectCartCount, useBill, useStore } from "@/store/useStore"
import { PageTitle } from "../InfoPage"
import { RequireAuth, Skeleton } from "../States"
import { Button } from "../ui/button"
import { Input } from "../ui/input"

/** Value for a datetime-local input, in the customer's own timezone. */
const localDateTime = (minutesFromNow: number) => {
  const date = new Date(Date.now() + minutesFromNow * 60_000)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

function ScheduleContent() {
  const cart = useStore((s) => s.cart)
  const count = useStore(selectCartCount)
  const clearCart = useStore((s) => s.clearCart)
  const addresses = useStore((s) => s.user!.addresses)
  const bill = useBill()
  const [orders, setOrders] = useState<DbScheduledOrder[] | null>(null)
  const [scheduledFor, setScheduledFor] = useState(() => localDateTime(60))
  const [earliest] = useState(() => localDateTime(16))
  const [saving, setSaving] = useState(false)

  const address = addresses.find((a) => a.isDefault) ?? addresses[0]
  const blocker =
    cart.length === 0
      ? "Add something to your cart first."
      : new Set(cart.map((i) => i.restaurantId)).size > 1
        ? "Scheduled orders can only come from one restaurant."
        : !address
          ? "Add a delivery address first."
          : null

  useEffect(() => {
    api
      .getScheduledOrders()
      .then(setOrders)
      .catch((error) => {
        toast.error(errorMessage(error, "Could not load scheduled orders"))
        setOrders([])
      })
  }, [])

  const schedule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!address) return
    setSaving(true)
    try {
      const created = await api.createScheduledOrder({
        restaurantId: cart[0].restaurantId,
        items: cart.map(({ dishId, name, price, quantity }) => ({ dishId, name, price, quantity })),
        total: bill.total,
        paymentMethod: "cod",
        deliveryAddress: { type: address.type, address: address.address, landmark: address.landmark, lat: address.lat, lng: address.lng },
        scheduledFor: new Date(scheduledFor).toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      })
      setOrders((all) => [created, ...(all ?? [])])
      clearCart()
      toast.success("Order scheduled")
    } catch (error) {
      toast.error(errorMessage(error, "Could not schedule this order"))
    } finally {
      setSaving(false)
    }
  }

  const cancel = async (id: string) => {
    try {
      await api.cancelScheduledOrder(id)
      setOrders((all) => all?.map((o) => (o.id === id ? { ...o, status: "cancelled" } : o)) ?? null)
      toast.success("Scheduled order cancelled")
    } catch (error) {
      toast.error(errorMessage(error, "Could not cancel this order"))
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <div>
        <PageTitle back="/profile">Scheduled orders</PageTitle>
        <p className="mt-2 text-muted-foreground">Plan a delivery ahead of time, paid in cash on delivery.</p>
      </div>

      <form onSubmit={schedule} className="space-y-4 rounded-xl border border-border bg-card p-5">
        <h2 className="font-bold">Schedule your current cart</h2>
        <p className="text-sm text-muted-foreground">{blocker ?? `${count} item(s) · ₹${bill.total}`}</p>
        <label className="block space-y-2 text-sm font-medium">
          <span>Delivery date and time</span>
          <Input type="datetime-local" required min={earliest} value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} />
        </label>
        {address && (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 size-4 text-primary" aria-hidden /> {address.address}
          </p>
        )}
        <Button type="submit" disabled={blocker !== null || saving}>
          {saving ? "Scheduling..." : "Schedule order"}
        </Button>
      </form>

      <section className="space-y-3">
        <h2 className="font-bold">Your scheduled deliveries</h2>
        {!orders ? (
          <Skeleton rows={2} />
        ) : orders.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">No scheduled orders yet.</p>
        ) : (
          <ul className="stagger space-y-3">
            {orders.map((order) => (
              <li key={order.id} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-5">
                <div>
                  <p className="font-semibold">{order.restaurantName}</p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock3 className="size-4" aria-hidden />
                    {new Date(order.scheduledFor).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    ₹{order.total} · {order.status === "ready" ? "placed" : order.status}
                    {order.failureReason && ` · ${order.failureReason}`}
                  </p>
                </div>
                {order.status === "scheduled" && (
                  <Button variant="outline" size="sm" onClick={() => void cancel(order.id)}>
                    <XCircle /> Cancel
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export function ScheduledOrders() {
  return (
    <RequireAuth icon={CalendarClock} text="Schedule future deliveries after signing in.">
      <ScheduleContent />
    </RequireAuth>
  )
}

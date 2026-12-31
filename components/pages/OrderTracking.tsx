"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { Bike, Check, Copy, Home, MapPin, Timer } from "lucide-react"
import { toast } from "sonner"
import { api, ApiError } from "@/lib/api"
import { Confetti } from "../Confetti"
import { PageTitle } from "../InfoPage"
import { EmptyState, RequireAuth, Skeleton } from "../States"
import { Button } from "../ui/button"

const OrderMap = dynamic(() => import("../OrderMap"), {
  ssr: false,
  loading: () => <div className="h-80 animate-pulse rounded-xl bg-muted sm:h-96" />,
})

const POLL_MS = 5000

type Point = { lat: number; lng: number }
interface Tracking {
  orderId: string
  status: "preparing" | "on-the-way" | "delivered" | "cancelled"
  restaurant: Partial<Point> & { name: string }
  delivery: Partial<Point> & { address: string }
  rider: Point | null
  route: Point[] | null
  progress: number
  distanceKm: number
  etaMinutes: number
}

const steps = [
  { key: "preparing", label: "Preparing your order", icon: Timer, sub: "The restaurant is cooking your food" },
  { key: "on-the-way", label: "On the way", icon: Bike, sub: "Your rider has picked up the order" },
  { key: "delivered", label: "Delivered", icon: Home, sub: "Enjoy your meal!" },
]

const toPoint = ({ lat, lng }: Partial<Point>): Point | null => (lat != null && lng != null ? { lat, lng } : null)

function EtaRing({ progress, eta }: { progress: number; eta: number }) {
  return (
    <div className="relative size-20 shrink-0">
      <svg viewBox="0 0 64 64" className="size-full -rotate-90" fill="none" strokeWidth="5" aria-hidden>
        <circle cx="32" cy="32" r="26" className="stroke-muted" />
        <circle
          cx="32"
          cy="32"
          r="26"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - progress}
          strokeLinecap="round"
          className="stroke-primary transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold">{eta} min</span>
        <span className="text-[10px] text-muted-foreground">ETA</span>
      </div>
    </div>
  )
}

function Tracker({ id }: { id: string }) {
  const [tracking, setTracking] = useState<Tracking | null>(null)
  const [error, setError] = useState<"missing" | "offline" | null>(null)
  const [celebrate, setCelebrate] = useState(false)
  const lastStatus = useRef<string | null>(null)

  useEffect(() => {
    if (new URLSearchParams(location.search).has("placed")) {
      setCelebrate(true)
      // So a refresh or shared link doesn't replay the celebration.
      window.history.replaceState(null, "", location.pathname)
    }
  }, [])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let active = true

    const poll = async () => {
      clearTimeout(timer)
      let done = false
      try {
        const data: Tracking = await api.getOrderTracking(id)
        if (!active) return
        // Celebrate a delivery only when it happens in front of the customer.
        if (data.status === "delivered" && lastStatus.current && lastStatus.current !== "delivered") setCelebrate(true)
        lastStatus.current = data.status
        setTracking(data)
        setError(null)
        done = data.status === "delivered" || data.status === "cancelled"
      } catch (err) {
        if (!active) return
        done = err instanceof ApiError && err.status === 404
        setError(done ? "missing" : "offline")
      }
      // Scheduled after each response, so slow requests never pile up; paused in background tabs.
      if (!done && !document.hidden) timer = setTimeout(poll, POLL_MS)
    }
    const onVisible = () => {
      if (!document.hidden && lastStatus.current !== "delivered" && lastStatus.current !== "cancelled") void poll()
    }

    void poll()
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      active = false
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [id])

  if (error === "missing") {
    return <EmptyState icon={MapPin} title="Order not found" text="We couldn't find this order." action={{ href: "/orders", label: "View all orders" }} />
  }

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(id)
      toast.success("Order ID copied")
    } catch {
      toast.error("Could not copy the order ID")
    }
  }

  const current = steps.findIndex((s) => s.key === tracking?.status)
  const delivered = tracking?.status === "delivered"

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      {celebrate && <Confetti />}
      <div>
        <PageTitle back="/orders">Order tracking</PageTitle>
        <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
          #{id}
          <button type="button" onClick={() => void copyId()} aria-label="Copy order ID" className="press rounded p-1 hover:text-primary">
            <Copy className="size-3.5" />
          </button>
        </p>
      </div>
      {error === "offline" && (
        <p role="status" className="rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900">
          Connection lost. Retrying...
        </p>
      )}

      {!tracking ? (
        <Skeleton className="h-40" />
      ) : tracking.status === "cancelled" ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-8 text-center">
          <h2 className="mb-2 text-xl font-bold">Order cancelled</h2>
          <p className="mb-6 text-muted-foreground">This order was cancelled.</p>
          <Button asChild>
            <Link href="/">Order something else</Link>
          </Button>
        </div>
      ) : (
        <>
          <OrderMap
            restaurant={toPoint(tracking.restaurant)}
            delivery={toPoint(tracking.delivery)}
            route={tracking.route}
            rider={delivered ? null : tracking.rider}
          />

          <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5">
            <EtaRing progress={delivered ? 1 : tracking.progress} eta={tracking.etaMinutes} />
            <div aria-live="polite">
              <p className="font-semibold">{delivered ? "Order delivered" : steps[current].label}</p>
              <p className="text-sm text-muted-foreground">
                {tracking.restaurant.name} to {tracking.delivery.address}
              </p>
              <p className="text-sm text-muted-foreground">{tracking.distanceKm} km trip</p>
            </div>
          </div>

          <ol className="rounded-xl border border-border bg-card p-6">
            {steps.map(({ key, label, icon: Icon, sub }, i) => {
              const done = i < current || delivered
              const reached = i <= current
              return (
                <li key={key} aria-current={i === current ? "step" : undefined} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={`rounded-full border-2 p-2 transition-colors duration-500 ${
                        done
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : reached
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground"
                      }`}
                    >
                      {done ? <Check className="size-5 animate-pop" aria-hidden /> : <Icon className="size-5" aria-hidden />}
                    </span>
                    {i < steps.length - 1 && (
                      <span className="relative h-10 w-0.5 bg-border">
                        <span
                          className={`absolute inset-0 origin-top bg-emerald-600 transition-transform duration-700 ease-out-soft ${i < current ? "" : "scale-y-0"}`}
                        />
                      </span>
                    )}
                  </div>
                  <div className={`pt-1 ${reached ? "" : "text-muted-foreground"}`}>
                    <p className="font-semibold">{label}</p>
                    <p className="text-sm text-muted-foreground">{sub}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </div>
  )
}

export function OrderTracking({ id }: { id: string }) {
  return (
    <RequireAuth icon={MapPin} text="Sign in to track this order.">
      <Tracker key={id} id={id} />
    </RequireAuth>
  )
}
